/**
 * Retry helper for Neon's HTTP driver.
 *
 * A request is retried ONLY when it failed while *connecting* (TCP/DNS), i.e.
 * before a single byte of the request was sent. Retrying those can never
 * duplicate a write. Anything that might have reached the server (resets,
 * timeouts after sending, HTTP error responses) is left alone.
 */

const CONNECT_CODES = new Set([
  "UND_ERR_CONNECT_TIMEOUT",
  "ETIMEDOUT",
  "ECONNREFUSED",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "EAI_AGAIN",
]);

interface NetError {
  code?: string;
  syscall?: string;
  errors?: NetError[];
}

export function isConnectPhaseFailure(error: unknown): boolean {
  // undici reports every network failure as TypeError("fetch failed") + cause.
  if (!(error instanceof TypeError)) return false;
  const cause = (error as { cause?: NetError }).cause;
  if (!cause) return false;
  if (cause.code === "UND_ERR_CONNECT_TIMEOUT") return true;

  // Node's dual-stack connect gathers one error per address into an AggregateError.
  const attempts = cause.errors?.length ? cause.errors : [cause];
  return attempts.every(
    (attempt) =>
      attempt.code !== undefined &&
      CONNECT_CODES.has(attempt.code) &&
      (attempt.syscall === "connect" || attempt.syscall === "getaddrinfo"),
  );
}

export function withConnectRetry(
  fetchImpl: typeof fetch,
  { retries = 2, baseDelayMs = 300 } = {},
): typeof fetch {
  return async (input, init) => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await fetchImpl(input, init);
      } catch (error) {
        if (
          attempt >= retries ||
          init?.signal?.aborted ||
          !isConnectPhaseFailure(error)
        ) {
          throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1)));
      }
    }
  };
}
