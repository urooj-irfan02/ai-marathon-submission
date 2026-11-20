/** Postgres unique_violation (SQLSTATE 23505), as surfaced by Neon's driver. */
export function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: unknown }).code === "23505"
  );
}
