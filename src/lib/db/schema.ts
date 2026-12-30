/**
 * Database schema. Every statement is idempotent (`IF NOT EXISTS`) so it is
 * safe to run repeatedly. See `ensureSchema()` in ./client.ts.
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

  /* Hackverse live control settings (single row, id = 1) */
  `CREATE TABLE IF NOT EXISTS event_settings (
    id                  smallint    PRIMARY KEY CHECK (id = 1),
    hackathon_phase     text        NOT NULL DEFAULT 'closed'
                        CHECK (hackathon_phase IN ('closed', 'phase1', 'phase2')),
    prompt_forge_open   boolean     NOT NULL DEFAULT false,
    active_prompt_slot  smallint    NOT NULL DEFAULT 1
                        CHECK (active_prompt_slot IN (1, 2, 3)),
    slot_1_title        text        NOT NULL DEFAULT 'Slot 1 Scenario',
    slot_1_scenario     text        NOT NULL DEFAULT 'The organizer has not published the Slot 1 scenario yet. Please wait for the announcement.',
    slot_2_title        text        NOT NULL DEFAULT 'Slot 2 Scenario',
    slot_2_scenario     text        NOT NULL DEFAULT 'The organizer has not published the Slot 2 scenario yet. Please wait for the announcement.',
    slot_3_title        text        NOT NULL DEFAULT 'Slot 3 Scenario',
    slot_3_scenario     text        NOT NULL DEFAULT 'The organizer has not published the Slot 3 scenario yet. Please wait for the announcement.',
    updated_at          timestamptz NOT NULL DEFAULT now()
  )`,
  `INSERT INTO event_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`,

  /* Hackverse Segment 1: Solo AI Hackathon (Phase 1 INSERT, Phase 2 UPDATE/PATCH) */
  `CREATE TABLE IF NOT EXISTS hackathon_submissions (
    id                         uuid PRIMARY KEY,
    reference_id               text        NOT NULL UNIQUE,
    student_name               text        NOT NULL,
    email                      text        NOT NULL,
    student_id                 text        NOT NULL,
    domain                     text        NOT NULL,
    problem_title              text        NOT NULL,
    problem_statement          text        NOT NULL,
    ai_usage_plan              text        NOT NULL,
    phase1_submitted_at        timestamptz NOT NULL DEFAULT now(),
    project_title              text,
    solution_summary           text,
    ai_implementation_details  text,
    repo_url                   text,
    source_zip_url             text,
    source_zip_public_id       text,
    source_zip_name            text,
    source_zip_bytes           integer,
    demo_url                   text,
    presentation_url           text,
    phase2_submitted_at        timestamptz,
    updated_at                 timestamptz NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE hackathon_submissions ADD COLUMN IF NOT EXISTS source_zip_url text`,
  `ALTER TABLE hackathon_submissions ADD COLUMN IF NOT EXISTS source_zip_public_id text`,
  `ALTER TABLE hackathon_submissions ADD COLUMN IF NOT EXISTS source_zip_name text`,
  `ALTER TABLE hackathon_submissions ADD COLUMN IF NOT EXISTS source_zip_bytes integer`,
  `CREATE UNIQUE INDEX IF NOT EXISTS hackathon_submissions_email_key
     ON hackathon_submissions (lower(email))`,
  `CREATE INDEX IF NOT EXISTS hackathon_submissions_created_at_idx
     ON hackathon_submissions (phase1_submitted_at DESC)`,

  /* Hackverse Segment 2: Prompt Forge (NSCT-aligned, 3 slots) */
  `CREATE TABLE IF NOT EXISTS prompt_forge_submissions (
    id                       uuid PRIMARY KEY,
    reference_id             text        NOT NULL UNIQUE,
    slot                     smallint    NOT NULL CHECK (slot IN (1, 2, 3)),
    scenario_title_snapshot  text        NOT NULL,
    scenario_text_snapshot   text        NOT NULL,
    student_name             text        NOT NULL,
    email                    text        NOT NULL,
    student_id               text        NOT NULL,
    semester                 smallint    NOT NULL CHECK (semester BETWEEN 1 AND 8),
    program                  text        NOT NULL,
    prompt_text              text        NOT NULL,
    word_count               integer     NOT NULL,
    similarity_percent       smallint    NOT NULL DEFAULT 0,
    similarity_flag          boolean     NOT NULL DEFAULT false,
    created_at               timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS prompt_forge_slot_email_key
     ON prompt_forge_submissions (slot, lower(email))`,
  `CREATE INDEX IF NOT EXISTS prompt_forge_created_at_idx
     ON prompt_forge_submissions (created_at DESC)`,
  `ALTER TABLE prompt_forge_submissions DROP CONSTRAINT IF EXISTS prompt_forge_submissions_semester_check`,
  `ALTER TABLE prompt_forge_submissions ADD CONSTRAINT prompt_forge_submissions_semester_check CHECK (semester BETWEEN 1 AND 8)`,

  /* IDEAFEST 2027 live settings (single row, id = 1) */
  `CREATE TABLE IF NOT EXISTS ideafest_settings (
    id                    smallint    PRIMARY KEY CHECK (id = 1),
    registration_open     boolean     NOT NULL DEFAULT true,
    popup_enabled         boolean     NOT NULL DEFAULT true,
    payment_instructions  text        NOT NULL DEFAULT 'Send PKR 500 per group to SadaPay account 03060049380 (Account Title: Emaan). Enter the Transaction ID below and upload a clear payment screenshot.',
    updated_at            timestamptz NOT NULL DEFAULT now()
  )`,
  `INSERT INTO ideafest_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`,
  `UPDATE ideafest_settings
     SET payment_instructions = 'Send PKR 500 per group to SadaPay account 03060049380 (Account Title: Emaan). Enter the Transaction ID below and upload a clear payment screenshot.'
     WHERE id = 1 AND (payment_instructions LIKE '%Update these account details%' OR payment_instructions LIKE '%Easypaisa account 03060049380%')`,

  /* IDEAFEST 2027 team registrations (manual payment proof + admin review) */
  `CREATE TABLE IF NOT EXISTS ideafest_registrations (
    id                            uuid PRIMARY KEY,
    reference_id                  text        NOT NULL UNIQUE,
    team_name                     text        NOT NULL,
    leader_name                   text        NOT NULL,
    leader_email                  text        NOT NULL,
    leader_phone                  text        NOT NULL,
    leader_student_id             text        NOT NULL,
    leader_program                text        NOT NULL,
    leader_semester               smallint    NOT NULL CHECK (leader_semester BETWEEN 1 AND 8),
    leader_linkedin               text,
    leader_github                 text,
    members_json                  jsonb       NOT NULL DEFAULT '[]'::jsonb,
    project_title                 text        NOT NULL,
    project_category              text        NOT NULL,
    project_summary               text        NOT NULL,
    sdgs                          text[]      NOT NULL DEFAULT '{}',
    video_url                     text,
    payment_method                text        NOT NULL,
    transaction_id                text        NOT NULL,
    sender_name                   text,
    payment_screenshot_url        text        NOT NULL,
    payment_screenshot_public_id  text        NOT NULL,
    payment_screenshot_format     text        NOT NULL,
    payment_screenshot_width      integer     NOT NULL,
    payment_screenshot_height     integer     NOT NULL,
    payment_screenshot_bytes      integer     NOT NULL,
    status                        text        NOT NULL DEFAULT 'pending'
                                  CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_note                    text,
    created_at                    timestamptz NOT NULL DEFAULT now(),
    reviewed_at                   timestamptz,
    updated_at                    timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ideafest_registrations_email_key
     ON ideafest_registrations (lower(leader_email))`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ideafest_registrations_tx_key
     ON ideafest_registrations (lower(transaction_id))`,
  `CREATE INDEX IF NOT EXISTS ideafest_registrations_created_at_idx
     ON ideafest_registrations (created_at DESC)`,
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
