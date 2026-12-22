/**
 * Stateless admin sessions: a signed, expiring token in an httpOnly cookie.
 *
 * Uses only Web Crypto and `process.env` so the very same code can run in
 * `proxy.ts` and in Server Components / Actions. (Deliberately does not import
 * `server-only` or `@/lib/env`, which proxy cannot rely on.)
 *
 * Credentials come from env vars (there is no user table):
 *   ADMIN_EMAIL, ADMIN_PASSWORD            (required to enable admin login)
 *   ADMIN_SESSION_SECRET                   (optional; defaults to a key derived
 *                                           from the credentials)
 */

export const ADMIN_COOKIE = "ai_computing_admin";
export const SESSION_SECONDS = 60 * 60 * 8; // 8 hours

const encoder = new TextEncoder();

interface AdminConfig {
  email: string;
  password: string;
  secret: string;
}

function readConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  // Never allow an empty/unset pair to match an empty login attempt.
  if (!email || !password) return null;
  return {
    email,
    password,
    secret:
      process.env.ADMIN_SESSION_SECRET ||
      `ai-computing-admin-session\n${email}\n${password}`,
  };
}

export function isAdminConfigured() {
  return readConfig() !== null;
}

function toBase64Url(buffer: ArrayBuffer) {
  let binary = "";
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

function hmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** Returns a signed session token, or null if admin login is not configured. */
export async function createSessionToken(): Promise<string | null> {
  const config = readConfig();
  if (!config) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `v1.${expiresAt}`;
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(config.secret),
    encoder.encode(payload),
  );
  return `${payload}.${toBase64Url(signature)}`;
}

export async function verifySessionToken(
  token: string | null | undefined,
): Promise<boolean> {
  const config = readConfig();
  if (!config || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const [version, expires, signature] = parts;

  const expiresAt = Number(expires);
  if (!Number.isInteger(expiresAt) || expiresAt <= Date.now() / 1000) return false;

  const signatureBytes = fromBase64Url(signature);
  if (!signatureBytes) return false;

  // crypto.subtle.verify compares in constant time.
  return crypto.subtle.verify(
    "HMAC",
    await hmacKey(config.secret),
    signatureBytes,
    encoder.encode(`${version}.${expires}`),
  );
}

async function sha256(value: string) {
  return new Uint8Array(
    await crypto.subtle.digest("SHA-256", encoder.encode(value)),
  );
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

/** Compares against the env credentials without leaking length or position. */
export async function checkCredentials(email: string, password: string) {
  const config = readConfig();
  if (!config) return false;

  const [givenEmail, expectedEmail, givenPassword, expectedPassword] =
    await Promise.all([
      sha256(email.trim().toLowerCase()),
      sha256(config.email.toLowerCase()),
      sha256(password),
      sha256(config.password),
    ]);

  // Evaluate both before combining, so a wrong email doesn't skip the password check.
  const emailMatches = constantTimeEqual(givenEmail, expectedEmail);
  const passwordMatches = constantTimeEqual(givenPassword, expectedPassword);
  return emailMatches && passwordMatches;
}
