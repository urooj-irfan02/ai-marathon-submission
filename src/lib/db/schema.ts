/**
 * Database schema. Every statement is idempotent (`IF NOT EXISTS`) so it is
 * safe to run repeatedly — see `ensureSchema()` in ./client.ts.
 */
export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS submissions (
    id            uuid PRIMARY KEY,
    reference_id  text        NOT NULL,
    segment       smallint    NOT NULL CHECK (segment IN (2, 3)),
    student_name  text        NOT NULL,
    email         text        NOT NULL,
    student_id    text        NOT NULL,
    scenario      text        NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT submissions_reference_id_key UNIQUE (reference_id)
  )`,
  `CREATE INDEX IF NOT EXISTS submissions_created_at_idx
     ON submissions (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS submissions_segment_created_at_idx
     ON submissions (segment, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS submission_items (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id    uuid     NOT NULL REFERENCES submissions (id) ON DELETE CASCADE,
    position         smallint NOT NULL CHECK (position > 0),
    prompt           text     NOT NULL,
    image_url        text     NOT NULL,
    image_public_id  text     NOT NULL,
    image_format     text     NOT NULL,
    image_width      integer  NOT NULL,
    image_height     integer  NOT NULL,
    image_bytes      integer  NOT NULL,
    CONSTRAINT submission_items_position_key UNIQUE (submission_id, position)
  )`,
];

/**
 * One submission per email per segment (case-insensitive). The same email may
 * still submit once to each segment.
 *
 * Kept out of SCHEMA_STATEMENTS on purpose: if a database already holds
 * duplicates this fails, and that must not take the whole app down with it
 * (the application-level check still enforces the rule).
 */
export const UNIQUE_EMAIL_INDEX = `CREATE UNIQUE INDEX IF NOT EXISTS submissions_segment_email_key
  ON submissions (segment, lower(email))`;
