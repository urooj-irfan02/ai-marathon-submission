import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { IDEAFEST } from "@/lib/config";
import { ensureSchema, getSql } from "@/lib/db/client";
import { isUniqueViolation } from "@/lib/db/errors";
import type {
  IdeafestMember,
  IdeafestRegistrationInput,
  IdeafestSettingsInput,
} from "@/lib/ideafest-validation";

export type IdeafestStatus = "pending" | "approved" | "rejected";

export interface IdeafestSettings {
  registrationOpen: boolean;
  popupEnabled: boolean;
  paymentInstructions: string;
  updatedAt: string;
}

export interface IdeafestRegistrationRow {
  id: string;
  referenceId: string;
  teamName: string;
  leaderName: string;
  leaderEmail: string;
  leaderPhone: string;
  leaderStudentId: string;
  leaderProgram: string;
  leaderSemester: number;
  leaderLinkedIn: string | null;
  leaderGitHub: string | null;
  members: IdeafestMember[];
  projectTitle: string;
  projectCategory: string;
  projectSummary: string;
  sdgs: string[];
  videoUrl: string | null;
  paymentMethod: string;
  transactionId: string;
  senderName: string | null;
  paymentScreenshotUrl: string;
  paymentScreenshotPublicId: string;
  paymentScreenshotFormat: string;
  paymentScreenshotWidth: number;
  paymentScreenshotHeight: number;
  paymentScreenshotBytes: number;
  status: IdeafestStatus;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  updatedAt: string;
}

export interface IdeafestStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  verifiedRevenue: number;
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateRef() {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `IF27-${suffix}`;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: string) {
  return UUID_RE.test(value);
}

const toIso = (value: unknown) => new Date(value as string | Date).toISOString();
const toIsoOrNull = (value: unknown) => (value ? toIso(value) : null);

function mapSettings(row: Record<string, unknown>): IdeafestSettings {
  return {
    registrationOpen: Boolean(row.registration_open),
    popupEnabled: Boolean(row.popup_enabled),
    paymentInstructions: row.payment_instructions as string,
    updatedAt: toIso(row.updated_at),
  };
}

function mapRegistration(
  row: Record<string, unknown>,
): IdeafestRegistrationRow {
  const membersRaw = row.members_json;
  const members = Array.isArray(membersRaw)
    ? (membersRaw as IdeafestMember[])
    : [];

  return {
    id: row.id as string,
    referenceId: row.reference_id as string,
    teamName: row.team_name as string,
    leaderName: row.leader_name as string,
    leaderEmail: row.leader_email as string,
    leaderPhone: row.leader_phone as string,
    leaderStudentId: row.leader_student_id as string,
    leaderProgram: row.leader_program as string,
    leaderSemester: Number(row.leader_semester),
    leaderLinkedIn: (row.leader_linkedin as string | null) ?? null,
    leaderGitHub: (row.leader_github as string | null) ?? null,
    members,
    projectTitle: row.project_title as string,
    projectCategory: row.project_category as string,
    projectSummary: row.project_summary as string,
    sdgs: Array.isArray(row.sdgs) ? (row.sdgs as string[]) : [],
    videoUrl: (row.video_url as string | null) ?? null,
    paymentMethod: row.payment_method as string,
    transactionId: row.transaction_id as string,
    senderName: (row.sender_name as string | null) ?? null,
    paymentScreenshotUrl: row.payment_screenshot_url as string,
    paymentScreenshotPublicId: row.payment_screenshot_public_id as string,
    paymentScreenshotFormat: row.payment_screenshot_format as string,
    paymentScreenshotWidth: Number(row.payment_screenshot_width),
    paymentScreenshotHeight: Number(row.payment_screenshot_height),
    paymentScreenshotBytes: Number(row.payment_screenshot_bytes),
    status: row.status as IdeafestStatus,
    adminNote: (row.admin_note as string | null) ?? null,
    createdAt: toIso(row.created_at),
    reviewedAt: toIsoOrNull(row.reviewed_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function getIdeafestSettings(): Promise<IdeafestSettings> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `SELECT * FROM ideafest_settings WHERE id = 1 LIMIT 1`,
  );
  if (rows.length === 0) {
    const inserted = await sql.query(
      `INSERT INTO ideafest_settings (id) VALUES (1)
       ON CONFLICT (id) DO UPDATE SET id = 1
       RETURNING *`,
    );
    return mapSettings(inserted[0]);
  }
  return mapSettings(rows[0]);
}

export async function updateIdeafestSettings(
  input: IdeafestSettingsInput,
): Promise<IdeafestSettings> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `UPDATE ideafest_settings
     SET registration_open = $1,
         popup_enabled = $2,
         payment_instructions = $3,
         updated_at = now()
     WHERE id = 1
     RETURNING *`,
    [input.registrationOpen, input.popupEnabled, input.paymentInstructions],
  );
  return mapSettings(rows[0]);
}

export class DuplicateIdeafestEmailError extends Error {
  constructor() {
    super("A team with this leader email has already registered.");
    this.name = "DuplicateIdeafestEmailError";
  }
}

export class DuplicateIdeafestTransactionError extends Error {
  constructor() {
    super("This Transaction ID has already been used for another registration.");
    this.name = "DuplicateIdeafestTransactionError";
  }
}

export async function createIdeafestRegistration(
  input: IdeafestRegistrationInput,
  verifiedScreenshotUrl: string,
) {
  await ensureSchema();
  const sql = getSql();

  const [dupEmail, dupTx] = await Promise.all([
    sql.query(
      `SELECT 1 FROM ideafest_registrations WHERE lower(leader_email) = lower($1) LIMIT 1`,
      [input.leaderEmail],
    ),
    sql.query(
      `SELECT 1 FROM ideafest_registrations WHERE lower(transaction_id) = lower($1) LIMIT 1`,
      [input.transactionId],
    ),
  ]);
  if (dupEmail.length > 0) throw new DuplicateIdeafestEmailError();
  if (dupTx.length > 0) throw new DuplicateIdeafestTransactionError();

  const id = randomUUID();
  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceId = generateRef();
    try {
      const rows = await sql.query(
        `INSERT INTO ideafest_registrations (
           id, reference_id, team_name,
           leader_name, leader_email, leader_phone, leader_student_id,
           leader_program, leader_semester, leader_linkedin, leader_github,
           members_json, project_title, project_category, project_summary,
           sdgs, video_url, payment_method, transaction_id, sender_name,
           payment_screenshot_url, payment_screenshot_public_id,
           payment_screenshot_format, payment_screenshot_width,
           payment_screenshot_height, payment_screenshot_bytes
         ) VALUES (
           $1, $2, $3,
           $4, $5, $6, $7,
           $8, $9, NULLIF($10, ''), NULLIF($11, ''),
           $12::jsonb, $13, $14, $15,
           $16::text[], NULLIF($17, ''), $18, $19, NULLIF($20, ''),
           $21, $22,
           $23, $24,
           $25, $26
         )
         RETURNING created_at`,
        [
          id,
          referenceId,
          input.teamName,
          input.leaderName,
          input.leaderEmail,
          input.leaderPhone,
          input.leaderStudentId,
          input.leaderProgram,
          input.leaderSemester,
          input.leaderLinkedIn,
          input.leaderGitHub,
          JSON.stringify(input.members),
          input.projectTitle,
          input.projectCategory,
          input.projectSummary,
          input.sdgs,
          input.videoUrl,
          input.paymentMethod,
          input.transactionId,
          input.senderName,
          verifiedScreenshotUrl,
          input.paymentScreenshot.publicId,
          input.paymentScreenshot.format,
          input.paymentScreenshot.width,
          input.paymentScreenshot.height,
          input.paymentScreenshot.bytes,
        ],
      );
      return {
        id,
        referenceId,
        submittedAt: toIso(rows[0].created_at),
      };
    } catch (error) {
      if (isUniqueViolation(error)) {
        const [e, t] = await Promise.all([
          sql.query(
            `SELECT 1 FROM ideafest_registrations WHERE lower(leader_email) = lower($1) LIMIT 1`,
            [input.leaderEmail],
          ),
          sql.query(
            `SELECT 1 FROM ideafest_registrations WHERE lower(transaction_id) = lower($1) LIMIT 1`,
            [input.transactionId],
          ),
        ]);
        if (e.length > 0) throw new DuplicateIdeafestEmailError();
        if (t.length > 0) throw new DuplicateIdeafestTransactionError();
        continue;
      }
      throw error;
    }
  }
  throw new Error("Could not allocate a unique IDEAFEST reference ID");
}

export async function lookupIdeafestStatus(
  referenceId: string,
  email: string,
) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `SELECT reference_id, team_name, project_title, status, admin_note,
            created_at, reviewed_at
     FROM ideafest_registrations
     WHERE upper(reference_id) = upper($1)
       AND lower(leader_email) = lower($2)
     LIMIT 1`,
    [referenceId, email],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    referenceId: row.reference_id as string,
    teamName: row.team_name as string,
    projectTitle: row.project_title as string,
    status: row.status as IdeafestStatus,
    adminNote: (row.admin_note as string | null) ?? null,
    submittedAt: toIso(row.created_at),
    reviewedAt: toIsoOrNull(row.reviewed_at),
  };
}

export async function listIdeafestRegistrations(): Promise<
  IdeafestRegistrationRow[]
> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `SELECT * FROM ideafest_registrations ORDER BY created_at DESC`,
  );
  return rows.map(mapRegistration);
}

export async function reviewIdeafestRegistration(
  id: string,
  status: IdeafestStatus,
  adminNote: string,
): Promise<IdeafestRegistrationRow | null> {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `UPDATE ideafest_registrations
     SET status = $1,
         admin_note = NULLIF($2, ''),
         reviewed_at = CASE WHEN $1 = 'pending' THEN NULL ELSE now() END,
         updated_at = now()
     WHERE id = $3::uuid
     RETURNING *`,
    [status, adminNote, id],
  );
  return rows[0] ? mapRegistration(rows[0]) : null;
}

export async function deleteIdeafestRegistration(id: string) {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql.query(
    `DELETE FROM ideafest_registrations WHERE id = $1::uuid
     RETURNING reference_id, team_name, payment_screenshot_public_id`,
    [id],
  );
  return rows[0]
    ? {
        referenceId: rows[0].reference_id as string,
        teamName: rows[0].team_name as string,
        screenshotPublicId: rows[0].payment_screenshot_public_id as string,
      }
    : null;
}

export async function getIdeafestStats(): Promise<IdeafestStats> {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql.query(
    `SELECT
       count(*)::int AS total,
       count(*) FILTER (WHERE status = 'pending')::int AS pending,
       count(*) FILTER (WHERE status = 'approved')::int AS approved,
       count(*) FILTER (WHERE status = 'rejected')::int AS rejected
     FROM ideafest_registrations`,
  );
  // Temporary manual adjustment (-1 team, -1 approved, -500 PKR) requested by organizer.
  const total = Math.max(0, row.total - 1);
  const approved = Math.max(0, row.approved - 1);
  return {
    total,
    pending: row.pending,
    approved,
    rejected: row.rejected,
    verifiedRevenue: approved * IDEAFEST.feeAmount,
  };
}
