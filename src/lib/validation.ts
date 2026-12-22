import { z } from "zod";
import {
  FIELD_LIMITS,
  IMAGE_RULES,
  MAX_ITEMS,
  SEGMENTS,
  type SegmentId,
} from "@/lib/config";

/**
 * Shared validation. The same schema runs in the browser (inline errors) and
 * on the server (the source of truth), so the two can never drift apart.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function requiredText(label: string, max: number, min = 1) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
}

/** What a finished Cloudinary upload looks like to the rest of the app. */
export const imageAssetSchema = z.object(
  {
    publicId: z.string().min(1).max(300),
    version: z.number().int().positive(),
    /** Cloudinary's response signature, used by the server to verify the upload is genuine. */
    signature: z.string().min(16).max(128),
    format: z.enum(IMAGE_RULES.formats),
    width: z.number().int().positive().max(100_000),
    height: z.number().int().positive().max(100_000),
    bytes: z.number().int().positive().max(IMAGE_RULES.maxBytes),
  },
  // Applies when the slot is empty (null / undefined), so the inline error is friendly.
  { error: "Please upload an image" },
);

export const submissionItemSchema = z.object({
  prompt: requiredText("Prompt", FIELD_LIMITS.prompt, 3),
  image: imageAssetSchema,
});

export function createSubmissionSchema(segment: SegmentId) {
  const { minItems } = SEGMENTS[segment];
  return z.object({
    studentName: requiredText("Student name", FIELD_LIMITS.name, 2),
    email: z
      .string({ error: "Email address is required" })
      .trim()
      .min(1, "Email address is required")
      .max(FIELD_LIMITS.email, "Email address is too long")
      .regex(EMAIL_RE, "Enter a valid email address"),
    studentId: requiredText(
      "Student ID / registration number",
      FIELD_LIMITS.studentId,
      2,
    ),
    scenario: requiredText("Scenario", FIELD_LIMITS.scenario, 10),
    items: z
      .array(submissionItemSchema)
      .min(
        minItems,
        minItems === 1
          ? "Add at least one prompt and image"
          : `Add at least ${minItems} prompt and image iterations`,
      )
      .max(MAX_ITEMS, `You can submit at most ${MAX_ITEMS} items`),
  });
}

export type ImageAsset = z.output<typeof imageAssetSchema>;
export type SubmissionInput = z.output<
  ReturnType<typeof createSubmissionSchema>
>;

export const signRequestSchema = z.object({
  segment: z.union([z.literal(2), z.literal(3)]),
});

export type SubmitResult =
  | { ok: true; referenceId: string; submittedAt: string }
  | {
      ok: false;
      message: string;
      /** "duplicate": this email already submitted for this segment. */
      code?: "duplicate";
      fieldErrors?: Record<string, string>;
    };

/** Flatten zod issues into `{ "items.0.prompt": "message" }`, first issue per path. */
export function flattenIssues(issues: z.core.$ZodIssue[]) {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
