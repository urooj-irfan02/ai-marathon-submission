import "server-only";
import net from "node:net";
import {
  neon,
  neonConfig,
  type NeonQueryFunction,
} from "@neondatabase/serverless";
import { env } from "@/lib/env";
import { SCHEMA_STATEMENTS, UNIQUE_EMAIL_INDEX } from "@/lib/db/schema";
import { isUniqueViolation } from "@/lib/db/errors";
import { withConnectRetry } from "@/lib/db/fetch-retry";

type Sql = NeonQueryFunction<false, false>;

// Node's dual-stack connect gives each resolved address only 250 ms. Far from
// the database region (e.g. South Asia -> us-east-2 takes 300-650 ms to
// connect) every attempt "times out" and queries die with `fetch failed /
// ETIMEDOUT` even though the database is fine. Give slow links a real window.
net.setDefaultAutoSelectFamilyAttemptTimeout(3000);

let client: Sql | undefined;

/**
 * Neon's HTTP driver: every query is a stateless fetch, so there is no
 * connection pool to leak or exhaust on serverless platforms.
 */
export function getSql(): Sql {
  if (!client) {
    const url = env.databaseUrl;
    const { hostname } = new URL(url);
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      // Local development against Neon's HTTP proxy (plain http, custom port).
      neonConfig.fetchEndpoint = (host, port) => `http://${host}:${port}/sql`;
    }
    // Retry transient connect failures (never anything that may have been sent).
    neonConfig.fetchFunction = withConnectRetry((input, init) => fetch(input, init));
    client = neon(url);
  }
  return client;
}

let schemaReady: Promise<void> | undefined;

/**
 * Creates the tables on first use. Every statement is idempotent, and an
 * advisory lock serialises concurrent cold starts racing to create them.
 */
export function ensureSchema(): Promise<void> {
  schemaReady ??= (async () => {
    const sql = getSql();
    await sql.transaction([
      sql.query("SELECT pg_advisory_xact_lock(727274)"),
      ...SCHEMA_STATEMENTS.map((statement) => sql.query(statement)),
    ]);

    try {
      await sql.query(UNIQUE_EMAIL_INDEX);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const reason = error instanceof Error ? error.message : String(error);
      // Two instances creating the same index at the same instant: the loser
      // gets a catalog unique-violation, and the winner has made the index.
      if (reason.includes("pg_class_relname_nsp_index")) return;
      // Otherwise the existing rows contain duplicate emails. Keep the app up;
      // createSubmission() still rejects new duplicates. (Only the message is
      // logged: Postgres puts the offending email in the error *detail*.)
      console.warn(
        `[db] Unique (segment, email) index not created (${reason}). ` +
          "Remove duplicate submissions and restart to enforce it in the database.",
      );
    }
  })().catch((error) => {
    schemaReady = undefined; // allow a retry on the next request
    throw error;
  });
  return schemaReady;
}
