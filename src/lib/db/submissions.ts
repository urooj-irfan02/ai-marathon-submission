import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { COMPETITION, type SegmentId } from "@/lib/config";
import { ensureSchema, getSql } from "@/lib/db/client";
import { isUniqueViolation } from "@/lib/db/errors";

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export interface SubmissionSummary {
  id: string;
  referenceId: string;
  segment: SegmentId;
  studentName: string;
  email: string;
  studentId: string;
  createdAt: string;
  itemCount: number;
  thumbnail: { url: string; width: number; height: number } | null;
}

export interface SubmissionItem {
  position: number;
  prompt: string;
  imageUrl: string;
  imagePublicId: string;
  imageFormat: string;
  imageWidth: number;
  imageHeight: number;
  imageBytes: number;
}

export interface SubmissionDetail {
  id: string;
  referenceId: string;
  segment: SegmentId;
  studentName: string;
  email: string;
  studentId: string;
  scenario: string;
  createdAt: string;
  items: SubmissionItem[];
}

export interface DashboardStats {
  total: number;
  segment2: number;
  segment3: number;
  images: number;
  participants: number;
  last24Hours: number;
}

export interface SubmissionFilters {
  segment: SegmentId | null;
  query: string | null;
}

export interface NewSubmission {
  segment: SegmentId;
  studentName: string;
  email: string;
  studentId: string;
  scenario: string;
  items: {
    prompt: string;
    imageUrl: string;
    imagePublicId: string;
    imageFormat: string;
    imageWidth: number;
    imageHeight: number;
    imageBytes: number;
  }[];
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

// No 0/O/1/I/L because reference IDs get read aloud and typed by hand.
const REFERENCE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateReferenceId(segment: SegmentId) {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  }
  return `${COMPETITION.referencePrefix}-S${segment}-${suffix}`;
}

/** Escape LIKE wildcards so user input is matched literally. */
function likePattern(query: string) {
  return `%${query.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string) {
  return UUID_RE.test(value);
}

const toIso = (value: unknown) => new Date(value as string | Date).toISOString();
const toSegment = (value: unknown) => Number(value) as SegmentId;

/* -------------------------------------------------------------------------- */
/*  Writes                                                                     */
/* -------------------------------------------------------------------------- */

/** The email has already submitted for this segment. */
export class DuplicateSubmissionError extends Error {
  constructor(readonly segment: SegmentId) {
    super(`Email already submitted for segment ${segment}`);
    this.name = "DuplicateSubmissionError";
  }
}

async function emailHasSubmitted(segment: SegmentId, email: string) {
  const rows = await getSql().query(
    `SELECT 1 FROM submissions WHERE segment = $1 AND lower(email) = lower($2) LIMIT 1`,
    [segment, email],
  );
  return rows.length > 0;
}

export async function createSubmission(input: NewSubmission) {
  await ensureSchema();
  const sql = getSql();
  const id = randomUUID();

  const itemParams: unknown[] = [];
  const itemTuples = input.items.map((item, index) => {
    const base = itemParams.length;
    itemParams.push(
      id,
      index + 1,
      item.prompt,
      item.imageUrl,
      item.imagePublicId,
      item.imageFormat,
      item.imageWidth,
      item.imageHeight,
      item.imageBytes,
    );
    const placeholders = Array.from({ length: 9 }, (_, i) => `$${base + i + 1}`);
    return `(${placeholders.join(", ")})`;
  });

  // Friendly early exit; the unique index below remains the race-proof backstop.
  if (await emailHasSubmitted(input.segment, input.email)) {
    throw new DuplicateSubmissionError(input.segment);
  }

  // A collision on a 31^6 reference space is vanishingly rare, but handle it.
  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceId = generateReferenceId(input.segment);
    try {
      const [inserted] = await sql.transaction([
        sql.query(
          `INSERT INTO submissions
             (id, reference_id, segment, student_name, email, student_id, scenario)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING created_at`,
          [
            id,
            referenceId,
            input.segment,
            input.studentName,
            input.email,
            input.studentId,
            input.scenario,
          ],
        ),
        sql.query(
          `INSERT INTO submission_items
             (submission_id, position, prompt, image_url, image_public_id,
              image_format, image_width, image_height, image_bytes)
           VALUES ${itemTuples.join(", ")}`,
          itemParams,
        ),
      ]);
      return { id, referenceId, createdAt: toIso(inserted[0].created_at) };
    } catch (error) {
      if (isUniqueViolation(error)) {
        // Two possible causes: someone beat us to this email (concurrent
        // submit), or the random reference collided. Tell them apart.
        if (await emailHasSubmitted(input.segment, input.email)) {
          throw new DuplicateSubmissionError(input.segment);
        }
        continue;
      }
      throw error;
    }
  }
  throw new Error("Could not allocate a unique submission reference ID");
}

/**
 * Permanently removes a submission (its items go with it via ON DELETE
 * CASCADE). Returns what was deleted, or null if it no longer exists.
 */
export async function deleteSubmission(id: string) {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();

  const [items, deleted] = await sql.transaction([
    sql.query(
      `SELECT image_public_id FROM submission_items WHERE submission_id = $1::uuid`,
      [id],
    ),
    sql.query(
      `DELETE FROM submissions WHERE id = $1::uuid
       RETURNING reference_id, student_name, segment`,
      [id],
    ),
  ]);

  const row = deleted[0];
  if (!row) return null;
  return {
    referenceId: row.reference_id as string,
    studentName: row.student_name as string,
    segment: toSegment(row.segment),
    imagePublicIds: items.map((item) => item.image_public_id as string),
  };
}

/* -------------------------------------------------------------------------- */
/*  Reads (admin)                                                              */
/* -------------------------------------------------------------------------- */

export async function getDashboardStats(): Promise<DashboardStats> {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql.query(
    `SELECT
       count(*)::int                                                   AS total,
       count(*) FILTER (WHERE segment = 2)::int                        AS segment2,
       count(*) FILTER (WHERE segment = 3)::int                        AS segment3,
       count(DISTINCT lower(email))::int                               AS participants,
       count(*) FILTER (WHERE created_at > now() - interval '24 hours')::int AS last24,
       (SELECT count(*)::int FROM submission_items)                    AS images
     FROM submissions`,
  );
  return {
    total: row.total,
    segment2: row.segment2,
    segment3: row.segment3,
    participants: row.participants,
    last24Hours: row.last24,
    images: row.images,
  };
}

const FILTER_SQL = `
  ($1::int IS NULL OR s.segment = $1::int)
  AND ($2::text IS NULL OR s.student_name ILIKE $2 OR s.email ILIKE $2
       OR s.student_id ILIKE $2 OR s.reference_id ILIKE $2)`;

function filterParams({ segment, query }: SubmissionFilters) {
  return [segment, query ? likePattern(query) : null];
}

export async function listSubmissions(
  filters: SubmissionFilters,
  page: number,
  pageSize: number,
): Promise<{ rows: SubmissionSummary[]; total: number }> {
  await ensureSchema();
  const sql = getSql();
  const params = filterParams(filters);

  const [countRows, rows] = await Promise.all([
    sql.query(`SELECT count(*)::int AS total FROM submissions s WHERE ${FILTER_SQL}`, params),
    sql.query(
      `SELECT
         s.id, s.reference_id, s.segment, s.student_name, s.email, s.student_id,
         s.created_at,
         (SELECT count(*)::int FROM submission_items i WHERE i.submission_id = s.id) AS item_count,
         t.image_url AS thumb_url, t.image_width AS thumb_width, t.image_height AS thumb_height
       FROM submissions s
       LEFT JOIN LATERAL (
         SELECT image_url, image_width, image_height
         FROM submission_items i
         WHERE i.submission_id = s.id
         ORDER BY i.position
         LIMIT 1
       ) t ON true
       WHERE ${FILTER_SQL}
       ORDER BY s.created_at DESC
       LIMIT $3 OFFSET $4`,
      [...params, pageSize, (page - 1) * pageSize],
    ),
  ]);

  return {
    total: countRows[0].total,
    rows: rows.map((row) => ({
      id: row.id,
      referenceId: row.reference_id,
      segment: toSegment(row.segment),
      studentName: row.student_name,
      email: row.email,
      studentId: row.student_id,
      createdAt: toIso(row.created_at),
      itemCount: row.item_count,
      thumbnail: row.thumb_url
        ? { url: row.thumb_url, width: row.thumb_width, height: row.thumb_height }
        : null,
    })),
  };
}

export async function getSubmission(id: string): Promise<SubmissionDetail | null> {
  if (!isUuid(id)) return null;
  await ensureSchema();
  const sql = getSql();

  const [submissions, items] = await Promise.all([
    sql.query(
      `SELECT id, reference_id, segment, student_name, email, student_id, scenario, created_at
       FROM submissions WHERE id = $1::uuid`,
      [id],
    ),
    sql.query(
      `SELECT position, prompt, image_url, image_public_id, image_format,
              image_width, image_height, image_bytes
       FROM submission_items WHERE submission_id = $1::uuid ORDER BY position`,
      [id],
    ),
  ]);

  const row = submissions[0];
  if (!row) return null;

  return {
    id: row.id,
    referenceId: row.reference_id,
    segment: toSegment(row.segment),
    studentName: row.student_name,
    email: row.email,
    studentId: row.student_id,
    scenario: row.scenario,
    createdAt: toIso(row.created_at),
    items: items.map((item) => ({
      position: item.position,
      prompt: item.prompt,
      imageUrl: item.image_url,
      imagePublicId: item.image_public_id,
      imageFormat: item.image_format,
      imageWidth: item.image_width,
      imageHeight: item.image_height,
      imageBytes: item.image_bytes,
    })),
  };
}

/** Everything matching the filters, with items attached, for CSV export. */
export async function listSubmissionsForExport(
  filters: SubmissionFilters,
): Promise<SubmissionDetail[]> {
  await ensureSchema();
  const sql = getSql();

  const rows = await sql.query(
    `SELECT s.id, s.reference_id, s.segment, s.student_name, s.email, s.student_id,
            s.scenario, s.created_at,
            i.position, i.prompt, i.image_url, i.image_public_id, i.image_format,
            i.image_width, i.image_height, i.image_bytes
     FROM submissions s
     JOIN submission_items i ON i.submission_id = s.id
     WHERE ${FILTER_SQL}
     ORDER BY s.created_at DESC, s.id, i.position
     LIMIT 20000`,
    filterParams(filters),
  );

  const byId = new Map<string, SubmissionDetail>();
  for (const row of rows) {
    let submission = byId.get(row.id);
    if (!submission) {
      submission = {
        id: row.id,
        referenceId: row.reference_id,
        segment: toSegment(row.segment),
        studentName: row.student_name,
        email: row.email,
        studentId: row.student_id,
        scenario: row.scenario,
        createdAt: toIso(row.created_at),
        items: [],
      };
      byId.set(row.id, submission);
    }
    submission.items.push({
      position: row.position,
      prompt: row.prompt,
      imageUrl: row.image_url,
      imagePublicId: row.image_public_id,
      imageFormat: row.image_format,
      imageWidth: row.image_width,
      imageHeight: row.image_height,
      imageBytes: row.image_bytes,
    });
  }
  return [...byId.values()];
}
