import "server-only";

/**
 * Typed, lazily-read environment access. Nothing is read at import time, so the
 * app builds and the static pages render without any credentials configured;
 * a missing variable only fails the request that actually needs it.
 */

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new ConfigError(
      `Missing environment variable ${name}. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}

export const env = {
  get databaseUrl() {
    return required("DATABASE_URL");
  },
  get cloudinary() {
    return {
      cloudName: required("CLOUDINARY_CLOUD_NAME"),
      apiKey: required("CLOUDINARY_API_KEY"),
      apiSecret: required("CLOUDINARY_API_SECRET"),
    };
  },
  /** Both are optional at the type level: an unset pair simply disables admin login. */
  get admin() {
    return {
      email: process.env.ADMIN_EMAIL?.trim() || null,
      password: process.env.ADMIN_PASSWORD || null,
      sessionSecret: process.env.ADMIN_SESSION_SECRET || null,
    };
  },
  /** Optional SMTP settings for auto-emails (defaults to Gmail SSL 465). */
  get smtp() {
    const user = process.env.SMTP_USER?.trim() || null;
    const pass = process.env.SMTP_PASS?.trim() || null;
    if (!user || !pass) return null;
    const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT?.trim() || "465");
    const from =
      process.env.SMTP_FROM?.trim() || `Computing AI Society <${user}>`;
    return {
      host,
      port: Number.isFinite(port) && port > 0 ? port : 465,
      user,
      pass,
      from,
    };
  },
};
