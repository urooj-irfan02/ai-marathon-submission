import { z } from "zod";
import {
  HACKATHON_DOMAINS,
  PROMPT_FORGE_PROGRAMS,
  PROMPT_FORGE_WORD_TARGET,
} from "@/lib/config";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function requiredText(label: string, max: number, min = 1) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
}

function optionalUrl(label: string) {
  return z
    .string()
    .trim()
    .max(500, `${label} is too long`)
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, `${label} must be a valid http or https URL`);
}

function requiredUrl(label: string) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(500, `${label} is too long`)
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, `${label} must be a valid http or https URL`);
}

/* -------------------------------------------------------------------------- */
/*  AI Hackathon (Solo, 2 Phases)                                             */
/* -------------------------------------------------------------------------- */

export const hackathonPhase1Schema = z.object({
  studentName: requiredText("Student name", 100, 2),
  email: z
    .string({ error: "Email address is required" })
    .trim()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .regex(EMAIL_RE, "Enter a valid email address"),
  studentId: requiredText("Student ID / registration number", 50, 2),
  domain: z.enum(HACKATHON_DOMAINS, {
    error: "Please select a real-world domain",
  }),
  problemTitle: requiredText("Problem title", 160, 5),
  problemStatement: requiredText("Problem statement", 4000, 30),
  aiUsagePlan: requiredText("How AI will solve this problem", 3000, 25),
});

export type HackathonPhase1Input = z.output<typeof hackathonPhase1Schema>;

export const hackathonLookupSchema = z.object({
  referenceId: z
    .string({ error: "Reference ID is required" })
    .trim()
    .min(4, "Enter your Phase 1 Reference ID")
    .max(40, "Reference ID is invalid")
    .transform((v) => v.toUpperCase()),
  email: z
    .string({ error: "Email address is required" })
    .trim()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .regex(EMAIL_RE, "Enter a valid email address"),
});

export type HackathonLookupInput = z.output<typeof hackathonLookupSchema>;

export const ZIP_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const zipAssetSchema = z.object({
  publicId: z.string().min(1).max(300),
  version: z.number().int().positive(),
  signature: z.string().min(16).max(128),
  bytes: z.number().int().positive().max(ZIP_MAX_BYTES),
  originalName: z.string().trim().min(1).max(160),
});

export type ZipAssetInput = z.output<typeof zipAssetSchema>;

export const hackathonPhase2Schema = z.object({
  referenceId: z
    .string({ error: "Reference ID is required" })
    .trim()
    .min(4, "Reference ID is required")
    .max(40, "Reference ID is invalid")
    .transform((v) => v.toUpperCase()),
  email: z
    .string({ error: "Email address is required" })
    .trim()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .regex(EMAIL_RE, "Enter a valid email address"),
  projectTitle: requiredText("Project title", 160, 3),
  solutionSummary: requiredText("Solution summary", 4000, 30),
  aiImplementationDetails: requiredText(
    "AI implementation details",
    3500,
    25,
  ),
  repoUrl: optionalUrl("Project source / repository URL"),
  sourceZip: zipAssetSchema.nullable().optional(),
  demoUrl: requiredUrl("Live demo or video URL"),
  presentationUrl: optionalUrl("Presentation / slides URL"),
});

export type HackathonPhase2Input = z.output<typeof hackathonPhase2Schema>;

/* -------------------------------------------------------------------------- */
/*  Prompt Forge (NSCT Guidelines, 3 Slots)                                   */
/* -------------------------------------------------------------------------- */

export const promptForgeSchema = z.object({
  studentName: requiredText("Student name", 100, 2),
  email: z
    .string({ error: "Email address is required" })
    .trim()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .regex(EMAIL_RE, "Enter a valid email address"),
  studentId: requiredText("Student ID / registration number", 50, 2),
  semester: z
    .number({ error: "Select a valid semester (1 to 8)" })
    .int("Select a valid semester (1 to 8)")
    .min(1, "Semester must be between 1 and 8")
    .max(8, "Semester must be between 1 and 8"),
  program: z.enum(PROMPT_FORGE_PROGRAMS, {
    error: "Please select your degree program",
  }),
  promptText: requiredText("Written prompt", 12000, 40),
});

export type PromptForgeInput = z.output<typeof promptForgeSchema>;

/* -------------------------------------------------------------------------- */
/*  Admin Event Settings                                                      */
/* -------------------------------------------------------------------------- */

export const eventSettingsSchema = z.object({
  hackathonPhase: z.enum(["closed", "phase1", "phase2"]),
  promptForgeOpen: z.boolean(),
  activePromptSlot: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  slot1Title: requiredText("Slot 1 title", 160, 2),
  slot1Scenario: requiredText("Slot 1 scenario", 6000, 10),
  slot2Title: requiredText("Slot 2 title", 160, 2),
  slot2Scenario: requiredText("Slot 2 scenario", 6000, 10),
  slot3Title: requiredText("Slot 3 title", 160, 2),
  slot3Scenario: requiredText("Slot 3 scenario", 6000, 10),
});

export type EventSettingsInput = z.output<typeof eventSettingsSchema>;

/* -------------------------------------------------------------------------- */
/*  Prompt Analysis Helpers (NSCT Word Count + Verbatim Copy Detection)       */
/* -------------------------------------------------------------------------- */

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

/**
 * Estimates what percentage of the student's prompt is copied verbatim from
 * the scenario using 4-word shingle overlap (aligned with NSCT >50% flag).
 */
export function computeScenarioOverlap(
  scenarioText: string,
  promptText: string,
): { percent: number; flagged: boolean } {
  const scenarioWords = normalizeWords(scenarioText);
  const promptWords = normalizeWords(promptText);
  const N = 4;

  if (promptWords.length < 16 || scenarioWords.length < N) {
    return { percent: 0, flagged: false };
  }

  const scenarioShingles = new Set<string>();
  for (let i = 0; i <= scenarioWords.length - N; i++) {
    scenarioShingles.add(scenarioWords.slice(i, i + N).join(" "));
  }

  const totalPromptShingles = promptWords.length - N + 1;
  let matched = 0;
  for (let i = 0; i < totalPromptShingles; i++) {
    const shingle = promptWords.slice(i, i + N).join(" ");
    if (scenarioShingles.has(shingle)) matched++;
  }

  const percent = Math.min(100, Math.round((matched / totalPromptShingles) * 100));
  return {
    percent,
    flagged: percent > PROMPT_FORGE_WORD_TARGET.copyWarningPercent,
  };
}
