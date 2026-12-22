import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import type { HackathonPhase, PromptSlot } from "@/lib/config";
import { ensureSchema, getSql } from "@/lib/db/client";
import { isUniqueViolation } from "@/lib/db/errors";
import type {
  EventSettingsInput,
  HackathonPhase1Input,
  HackathonPhase2Input,
  PromptForgeInput,
} from "@/lib/hackverse-validation";
import { computeScenarioOverlap, countWords } from "@/lib/hackverse-validation";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface EventSettings {
  hackathonPhase: HackathonPhase;
  promptForgeOpen: boolean;
  activePromptSlot: PromptSlot;
  slot1Title: string;
  slot1Scenario: string;
  slot2Title: string;
  slot2Scenario: string;
  slot3Title: string;
  slot3Scenario: string;
  updatedAt: string;
}

export interface HackathonSubmissionRow {
  id: string;
  referenceId: string;
  studentName: string;
  email: string;
  studentId: string;
  domain: string;
  problemTitle: string;
  problemStatement: string;
  aiUsagePlan: string;
  phase1SubmittedAt: string;
  projectTitle: string | null;
  solutionSummary: string | null;
  aiImplementationDetails: string | null;
  repoUrl: string | null;
  sourceZipUrl: string | null;
  sourceZipPublicId: string | null;
  sourceZipName: string | null;
  sourceZipBytes: number | null;
  demoUrl: string | null;
  presentationUrl: string | null;
  phase2SubmittedAt: string | null;
  updatedAt: string;
}

export interface PromptForgeSubmissionRow {
  id: string;
  referenceId: string;
  slot: PromptSlot;
  scenarioTitleSnapshot: string;
  scenarioTextSnapshot: string;
  studentName: string;
  email: string;
  studentId: string;
  semester: 6 | 7 | 8;
  program: string;
  promptText: string;
  wordCount: number;
  similarityPercent: number;
  similarityFlag: boolean;
  createdAt: string;
}

export interface HackverseStats {
  hackathonTotal: number;
  hackathonComplete: number;
  hackathonPhase1Only: number;
  promptForgeTotal: number;
  promptForgeFlagged: number;
  slotCounts: Record<PromptSlot, number>;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateRef(prefix: string) {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `${prefix}-${suffix}`;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: string) {
  return UUID_RE.test(value);
}

const toIso = (value: unknown) => new Date(value as string | Date).toISOString();
const toIsoOrNull = (value: unknown) => (value ? toIso(value) : null);

function likePattern(query: string) {
  return `%${query.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export function getActiveSlotScenario(settings: EventSettings): {
  slot: PromptSlot;
  title: string;
  scenario: string;
} {
  if (settings.activePromptSlot === 1) {
    return {
      slot: 1,
      title: settings.slot1Title,
      scenario: settings.slot1Scenario,
    };
  }
  if (settings.activePromptSlot === 2) {
    return {
      slot: 2,
      title: settings.slot2Title,
      scenario: settings.slot2Scenario,
    };
  }
  return {
    slot: 3,
    title: settings.slot3Title,
    scenario: settings.slot3Scenario,
  };
}

function mapSettings(row: Record<string, unknown>): EventSettings {
  return {
    hackathonPhase: row.hackathon_phase as HackathonPhase,
    promptForgeOpen: Boolean(row.prompt_forge_open),
    activePromptSlot: Number(row.active_prompt_slot) as PromptSlot,
    slot1Title: row.slot_1_title as string,
    slot1Scenario: row.slot_1_scenario as string,
    slot2Title: row.slot_2_title as string,
    slot2Scenario: row.slot_2_scenario as string,
    slot3Title: row.slot_3_title as string,
    slot3Scenario: row.slot_3_scenario as string,
    updatedAt: toIso(row.updated_at),
  };
}

function mapHackathonRow(row: Record<string, unknown>): HackathonSubmissionRow {
  return {
    id: row.id as string,
    referenceId: row.reference_id as string,
    studentName: row.student_name as string,
    email: row.email as string,
    studentId: row.student_id as string,
    domain: row.domain as string,
    problemTitle: row.problem_title as string,
    problemStatement: row.problem_statement as string,
    aiUsagePlan: row.ai_usage_plan as string,
    phase1SubmittedAt: toIso(row.phase1_submitted_at),
    projectTitle: (row.project_title as string | null) ?? null,
    solutionSummary: (row.solution_summary as string | null) ?? null,
    aiImplementationDetails:
      (row.ai_implementation_details as string | null) ?? null,
    repoUrl: (row.repo_url as string | null) ?? null,
    sourceZipUrl: (row.source_zip_url as string | null) ?? null,
    sourceZipPublicId: (row.source_zip_public_id as string | null) ?? null,
    sourceZipName: (row.source_zip_name as string | null) ?? null,
    sourceZipBytes:
      row.source_zip_bytes != null ? Number(row.source_zip_bytes) : null,
    demoUrl: (row.demo_url as string | null) ?? null,
    presentationUrl: (row.presentation_url as string | null) ?? null,
    phase2SubmittedAt: toIsoOrNull(row.phase2_submitted_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapPromptForgeRow(
  row: Record<string, unknown>,
): PromptForgeSubmissionRow {
  return {
    id: row.id as string,
    referenceId: row.reference_id as string,
    slot: Number(row.slot) as PromptSlot,
    scenarioTitleSnapshot: row.scenario_title_snapshot as string,
    scenarioTextSnapshot: row.scenario_text_snapshot as string,
    studentName: row.student_name as string,
    email: row.email as string,
    studentId: row.student_id as string,
    semester: Number(row.semester) as 6 | 7 | 8,
    program: row.program as string,
    promptText: row.prompt_text as string,
    wordCount: Number(row.word_count),
    similarityPercent: Number(row.similarity_percent),
    similarityFlag: Boolean(row.similarity_flag),
    createdAt: toIso(row.created_at),
  };
}

/* -------------------------------------------------------------------------- */
/*  Event Settings                                                            */
/* -------------------------------------------------------------------------- */

export async function getEventSettings(): Promise<EventSettings> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `SELECT * FROM event_settings WHERE id = 1 LIMIT 1`,
  );
  if (rows.length === 0) {
    const inserted = await sql.query(
      `INSERT INTO event_settings (id) VALUES (1)
       ON CONFLICT (id) DO UPDATE SET id = 1
       RETURNING *`,
    );
    return mapSettings(inserted[0]);
  }
  return mapSettings(rows[0]);
}

export async function updateEventSettings(
  input: EventSettingsInput,
): Promise<EventSettings> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `UPDATE event_settings
     SET hackathon_phase = $1,
         prompt_forge_open = $2,
         active_prompt_slot = $3,
         slot_1_title = $4,
         slot_1_scenario = $5,
         slot_2_title = $6,
         slot_2_scenario = $7,
         slot_3_title = $8,
         slot_3_scenario = $9,
         updated_at = now()
     WHERE id = 1
     RETURNING *`,
    [
      input.hackathonPhase,
      input.promptForgeOpen,
      input.activePromptSlot,
      input.slot1Title,
      input.slot1Scenario,
      input.slot2Title,
      input.slot2Scenario,
      input.slot3Title,
      input.slot3Scenario,
    ],
  );
  return mapSettings(rows[0]);
}

/* -------------------------------------------------------------------------- */
/*  AI Hackathon (Solo, Phase 1 INSERT -> Phase 2 UPDATE/PATCH)               */
/* -------------------------------------------------------------------------- */

export class DuplicateHackathonEmailError extends Error {
  constructor() {
    super("This email has already registered a Phase 1 problem statement.");
    this.name = "DuplicateHackathonEmailError";
  }
}

export async function createHackathonPhase1(input: HackathonPhase1Input) {
  await ensureSchema();
  const sql = getSql();

  const existing = await sql.query(
    `SELECT 1 FROM hackathon_submissions WHERE lower(email) = lower($1) LIMIT 1`,
    [input.email],
  );
  if (existing.length > 0) throw new DuplicateHackathonEmailError();

  const id = randomUUID();
  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceId = generateRef("HV-HK");
    try {
      const rows = await sql.query(
        `INSERT INTO hackathon_submissions
           (id, reference_id, student_name, email, student_id, domain,
            problem_title, problem_statement, ai_usage_plan)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING phase1_submitted_at`,
        [
          id,
          referenceId,
          input.studentName,
          input.email,
          input.studentId,
          input.domain,
          input.problemTitle,
          input.problemStatement,
          input.aiUsagePlan,
        ],
      );
      return {
        id,
        referenceId,
        submittedAt: toIso(rows[0].phase1_submitted_at),
      };
    } catch (error) {
      if (isUniqueViolation(error)) {
        const dup = await sql.query(
          `SELECT 1 FROM hackathon_submissions WHERE lower(email) = lower($1) LIMIT 1`,
          [input.email],
        );
        if (dup.length > 0) throw new DuplicateHackathonEmailError();
        continue;
      }
      throw error;
    }
  }
  throw new Error("Could not allocate a unique Hackathon reference ID");
}

export async function lookupHackathonForPhase2(
  referenceId: string,
  email: string,
): Promise<HackathonSubmissionRow | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `SELECT * FROM hackathon_submissions
     WHERE upper(reference_id) = upper($1)
       AND lower(email) = lower($2)
     LIMIT 1`,
    [referenceId, email],
  );
  return rows[0] ? mapHackathonRow(rows[0]) : null;
}

export interface VerifiedZipData {
  url: string;
  publicId: string;
  name: string;
  bytes: number;
}

/**
 * Updates ONLY the Phase 2 project columns on the existing Phase 1 row.
 * Phase 1 columns (domain, problem_title, problem_statement, ai_usage_plan)
 * remain strictly locked and immutable.
 */
export async function updateHackathonPhase2(
  input: HackathonPhase2Input,
  verifiedZip?: VerifiedZipData | null,
): Promise<HackathonSubmissionRow | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `UPDATE hackathon_submissions
     SET project_title = $1,
         solution_summary = $2,
         ai_implementation_details = $3,
         repo_url = NULLIF($4, ''),
         source_zip_url = COALESCE($5, source_zip_url),
         source_zip_public_id = COALESCE($6, source_zip_public_id),
         source_zip_name = COALESCE($7, source_zip_name),
         source_zip_bytes = COALESCE($8, source_zip_bytes),
         demo_url = $9,
         presentation_url = NULLIF($10, ''),
         phase2_submitted_at = COALESCE(phase2_submitted_at, now()),
         updated_at = now()
     WHERE upper(reference_id) = upper($11)
       AND lower(email) = lower($12)
     RETURNING *`,
    [
      input.projectTitle,
      input.solutionSummary,
      input.aiImplementationDetails,
      input.repoUrl,
      verifiedZip?.url ?? null,
      verifiedZip?.publicId ?? null,
      verifiedZip?.name ?? null,
      verifiedZip?.bytes ?? null,
      input.demoUrl,
      input.presentationUrl,
      input.referenceId,
      input.email,
    ],
  );
  return rows[0] ? mapHackathonRow(rows[0]) : null;
}

export async function listHackathonSubmissions(filters?: {
  status?: "all" | "phase1" | "complete";
  domain?: string;
  query?: string;
}): Promise<HackathonSubmissionRow[]> {
  await ensureSchema();
  const sql = getSql();
  const status = filters?.status ?? "all";
  const domain = filters?.domain?.trim() || null;
  const query = filters?.query?.trim() ? likePattern(filters.query.trim()) : null;

  const rows = await sql.query(
    `SELECT * FROM hackathon_submissions
     WHERE ($1::text = 'all'
            OR ($1::text = 'phase1' AND phase2_submitted_at IS NULL)
            OR ($1::text = 'complete' AND phase2_submitted_at IS NOT NULL))
       AND ($2::text IS NULL OR domain = $2::text)
       AND ($3::text IS NULL OR student_name ILIKE $3 OR email ILIKE $3
            OR student_id ILIKE $3 OR reference_id ILIKE $3 OR problem_title ILIKE $3)
     ORDER BY COALESCE(phase2_submitted_at, phase1_submitted_at) DESC`,
    [status, domain, query],
  );
  return rows.map(mapHackathonRow);
}

export async function getHackathonSubmissionById(
  id: string,
): Promise<HackathonSubmissionRow | null> {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `SELECT * FROM hackathon_submissions WHERE id = $1::uuid LIMIT 1`,
    [id],
  );
  return rows[0] ? mapHackathonRow(rows[0]) : null;
}

export async function deleteHackathonSubmission(id: string) {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `DELETE FROM hackathon_submissions WHERE id = $1::uuid
     RETURNING reference_id, student_name, source_zip_public_id`,
    [id],
  );
  return rows[0]
    ? {
        referenceId: rows[0].reference_id as string,
        studentName: rows[0].student_name as string,
        sourceZipPublicId: (rows[0].source_zip_public_id as string | null) ?? null,
      }
    : null;
}

/* -------------------------------------------------------------------------- */
/*  Prompt Forge (NSCT Guidelines, 3 Slots)                                   */
/* -------------------------------------------------------------------------- */

export class DuplicatePromptForgeEmailError extends Error {
  constructor(readonly slot: PromptSlot) {
    super(`This email has already submitted for Slot ${slot}.`);
    this.name = "DuplicatePromptForgeEmailError";
  }
}

export async function createPromptForgeSubmission(
  input: PromptForgeInput,
  activeSlot: { slot: PromptSlot; title: string; scenario: string },
) {
  await ensureSchema();
  const sql = getSql();

  const existing = await sql.query(
    `SELECT 1 FROM prompt_forge_submissions
     WHERE slot = $1 AND lower(email) = lower($2) LIMIT 1`,
    [activeSlot.slot, input.email],
  );
  if (existing.length > 0) throw new DuplicatePromptForgeEmailError(activeSlot.slot);

  const wordCount = countWords(input.promptText);
  const overlap = computeScenarioOverlap(activeSlot.scenario, input.promptText);
  const id = randomUUID();

  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceId = generateRef(`HV-PF-S${activeSlot.slot}`);
    try {
      const rows = await sql.query(
        `INSERT INTO prompt_forge_submissions
           (id, reference_id, slot, scenario_title_snapshot, scenario_text_snapshot,
            student_name, email, student_id, semester, program, prompt_text,
            word_count, similarity_percent, similarity_flag)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         RETURNING created_at`,
        [
          id,
          referenceId,
          activeSlot.slot,
          activeSlot.title,
          activeSlot.scenario,
          input.studentName,
          input.email,
          input.studentId,
          input.semester,
          input.program,
          input.promptText,
          wordCount,
          overlap.percent,
          overlap.flagged,
        ],
      );
      return {
        id,
        referenceId,
        slot: activeSlot.slot,
        wordCount,
        similarityPercent: overlap.percent,
        similarityFlag: overlap.flagged,
        submittedAt: toIso(rows[0].created_at),
      };
    } catch (error) {
      if (isUniqueViolation(error)) {
        const dup = await sql.query(
          `SELECT 1 FROM prompt_forge_submissions
           WHERE slot = $1 AND lower(email) = lower($2) LIMIT 1`,
          [activeSlot.slot, input.email],
        );
        if (dup.length > 0) {
          throw new DuplicatePromptForgeEmailError(activeSlot.slot);
        }
        continue;
      }
      throw error;
    }
  }
  throw new Error("Could not allocate a unique Prompt Forge reference ID");
}

export async function listPromptForgeSubmissions(filters?: {
  slot?: number | null;
  semester?: number | null;
  flaggedOnly?: boolean;
  query?: string;
}): Promise<PromptForgeSubmissionRow[]> {
  await ensureSchema();
  const sql = getSql();
  const slot = filters?.slot ?? null;
  const semester = filters?.semester ?? null;
  const flaggedOnly = Boolean(filters?.flaggedOnly);
  const query = filters?.query?.trim() ? likePattern(filters.query.trim()) : null;

  const rows = await sql.query(
    `SELECT * FROM prompt_forge_submissions
     WHERE ($1::int IS NULL OR slot = $1::int)
       AND ($2::int IS NULL OR semester = $2::int)
       AND ($3::boolean = false OR similarity_flag = true)
       AND ($4::text IS NULL OR student_name ILIKE $4 OR email ILIKE $4
            OR student_id ILIKE $4 OR reference_id ILIKE $4)
     ORDER BY created_at DESC`,
    [slot, semester, flaggedOnly, query],
  );
  return rows.map(mapPromptForgeRow);
}

export async function deletePromptForgeSubmission(id: string) {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `DELETE FROM prompt_forge_submissions WHERE id = $1::uuid
     RETURNING reference_id, student_name`,
    [id],
  );
  return rows[0]
    ? {
        referenceId: rows[0].reference_id as string,
        studentName: rows[0].student_name as string,
      }
    : null;
}

/* -------------------------------------------------------------------------- */
/*  Stats                                                                     */
/* -------------------------------------------------------------------------- */

export async function getHackverseStats(): Promise<HackverseStats> {
  await ensureSchema();
  const sql = getSql();
  const [[hk], [pf]] = await Promise.all([
    sql.query(
      `SELECT
         count(*)::int AS total,
         count(*) FILTER (WHERE phase2_submitted_at IS NOT NULL)::int AS complete,
         count(*) FILTER (WHERE phase2_submitted_at IS NULL)::int AS phase1_only
       FROM hackathon_submissions`,
    ),
    sql.query(
      `SELECT
         count(*)::int AS total,
         count(*) FILTER (WHERE similarity_flag = true)::int AS flagged,
         count(*) FILTER (WHERE slot = 1)::int AS slot1,
         count(*) FILTER (WHERE slot = 2)::int AS slot2,
         count(*) FILTER (WHERE slot = 3)::int AS slot3
       FROM prompt_forge_submissions`,
    ),
  ]);

  return {
    hackathonTotal: hk.total,
    hackathonComplete: hk.complete,
    hackathonPhase1Only: hk.phase1_only,
    promptForgeTotal: pf.total,
    promptForgeFlagged: pf.flagged,
    slotCounts: { 1: pf.slot1, 2: pf.slot2, 3: pf.slot3 },
  };
}
