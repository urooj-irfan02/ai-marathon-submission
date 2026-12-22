"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import { deleteRawZipAsset, verifyUploadedRawZip } from "@/lib/cloudinary";
import {
  DuplicateHackathonEmailError,
  DuplicatePromptForgeEmailError,
  createHackathonPhase1,
  createPromptForgeSubmission,
  deleteHackathonSubmission,
  deletePromptForgeSubmission,
  getActiveSlotScenario,
  getEventSettings,
  lookupHackathonForPhase2,
  updateEventSettings,
  updateHackathonPhase2,
  type EventSettings,
  type HackathonSubmissionRow,
} from "@/lib/db/hackverse";
import { ConfigError } from "@/lib/env";
import {
  eventSettingsSchema,
  hackathonLookupSchema,
  hackathonPhase1Schema,
  hackathonPhase2Schema,
  promptForgeSchema,
} from "@/lib/hackverse-validation";
import { flattenIssues } from "@/lib/validation";

export type ActionResult<T = void> =
  | ({ ok: true } & (T extends void ? object : { data: T }))
  | {
      ok: false;
      message: string;
      code?: "closed" | "duplicate" | "not_found" | "unauthorized";
      fieldErrors?: Record<string, string>;
    };

function revalidateHackversePaths() {
  revalidatePath("/events");
  revalidatePath("/events/hackverse/ai-hackathon");
  revalidatePath("/events/hackverse/prompt-forge");
  revalidatePath("/admin/hackverse");
  revalidatePath("/");
}

/* -------------------------------------------------------------------------- */
/*  AI Hackathon (Solo, Phase 1 INSERT + Phase 2 UPDATE/PATCH)                */
/* -------------------------------------------------------------------------- */

export async function submitHackathonPhase1Action(
  input: unknown,
): Promise<ActionResult<{ referenceId: string; submittedAt: string }>> {
  const settings = await getEventSettings().catch(() => null);
  if (!settings) {
    return {
      ok: false,
      message: "Submissions are temporarily unavailable. Please try again shortly.",
    };
  }
  if (settings.hackathonPhase !== "phase1") {
    return {
      ok: false,
      code: "closed",
      message:
        settings.hackathonPhase === "phase2"
          ? "Phase 1 is locked. New problem statements are no longer accepted."
          : "AI Hackathon Phase 1 is currently closed.",
    };
  }

  const parsed = hackathonPhase1Schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  try {
    const created = await createHackathonPhase1(parsed.data);
    revalidateHackversePaths();
    return {
      ok: true,
      data: {
        referenceId: created.referenceId,
        submittedAt: created.submittedAt,
      },
    };
  } catch (error) {
    if (error instanceof DuplicateHackathonEmailError) {
      return {
        ok: false,
        code: "duplicate",
        message: "This email has already locked a Phase 1 problem statement.",
        fieldErrors: {
          email: "This email has already submitted in Phase 1.",
        },
      };
    }
    console.error("[submitHackathonPhase1Action] failed:", error);
    return {
      ok: false,
      message:
        error instanceof ConfigError
          ? "Database is not configured. Contact the organizers."
          : "Could not save your problem statement. Please try again.",
    };
  }
}

const PREVIEW_REF_ID = "ADMIN";
const PREVIEW_EMAIL = "umarofficial0121@gmail.com";

export async function lookupHackathonPhase2Action(
  input: unknown,
): Promise<ActionResult<HackathonSubmissionRow>> {
  const parsed = hackathonLookupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Enter your valid Reference ID and registered Email.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  if (
    parsed.data.referenceId === PREVIEW_REF_ID &&
    parsed.data.email.toLowerCase() === PREVIEW_EMAIL
  ) {
    const now = new Date().toISOString();
    return {
      ok: true,
      data: {
        id: "preview-admin",
        referenceId: PREVIEW_REF_ID,
        studentName: "Admin Preview",
        email: PREVIEW_EMAIL,
        studentId: "PREVIEW-ONLY",
        domain: "Education & EdTech",
        problemTitle: "Sample Locked Problem Statement (Preview Only)",
        problemStatement:
          "This is a sample locked Phase 1 problem statement shown only so organizers can inspect the Phase 2 project submission form. Submitting is disabled in preview mode and nothing is written to the database.",
        aiUsagePlan:
          "Example: Uses an LLM grading assistant with structured rubric extraction to give students instant formative feedback while highlighting citations from course notes.",
        phase1SubmittedAt: now,
        projectTitle: null,
        solutionSummary: null,
        aiImplementationDetails: null,
        repoUrl: null,
        sourceZipUrl: null,
        sourceZipPublicId: null,
        sourceZipName: null,
        sourceZipBytes: null,
        demoUrl: null,
        presentationUrl: null,
        phase2SubmittedAt: null,
        updatedAt: now,
      },
    };
  }

  try {
    const record = await lookupHackathonForPhase2(
      parsed.data.referenceId,
      parsed.data.email,
    );
    if (!record) {
      return {
        ok: false,
        code: "not_found",
        message:
          "No Phase 1 problem statement matched that Reference ID and email.",
      };
    }
    return { ok: true, data: record };
  } catch (error) {
    console.error("[lookupHackathonPhase2Action] failed:", error);
    return {
      ok: false,
      message: "Could not look up your submission. Please try again.",
    };
  }
}

export async function submitHackathonPhase2Action(
  input: unknown,
): Promise<ActionResult<HackathonSubmissionRow>> {
  const settings = await getEventSettings().catch(() => null);
  if (!settings || settings.hackathonPhase !== "phase2") {
    return {
      ok: false,
      code: "closed",
      message: "Phase 2 project submissions are not open right now.",
    };
  }

  const parsed = hackathonPhase2Schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  if (parsed.data.referenceId === PREVIEW_REF_ID) {
    return {
      ok: false,
      code: "closed",
      message: "Preview mode is read-only and cannot submit to the database.",
    };
  }

  let verifiedZip = null;
  if (parsed.data.sourceZip) {
    const url = verifyUploadedRawZip(parsed.data.sourceZip);
    if (!url) {
      return {
        ok: false,
        message: "Uploaded ZIP could not be verified. Please upload again.",
        fieldErrors: { sourceZip: "ZIP verification failed. Upload again." },
      };
    }
    verifiedZip = {
      url,
      publicId: parsed.data.sourceZip.publicId,
      name: parsed.data.sourceZip.originalName,
      bytes: parsed.data.sourceZip.bytes,
    };
  }

  try {
    const existing = await lookupHackathonForPhase2(
      parsed.data.referenceId,
      parsed.data.email,
    );
    if (!existing) {
      return {
        ok: false,
        code: "not_found",
        message:
          "No Phase 1 record matched that Reference ID and email. Check your receipt.",
      };
    }

    const hasSource =
      Boolean(parsed.data.repoUrl?.trim()) ||
      Boolean(verifiedZip) ||
      Boolean(existing.sourceZipUrl);
    if (!hasSource) {
      return {
        ok: false,
        message:
          "Upload a clean project ZIP or provide a source code link.",
        fieldErrors: {
          repoUrl:
            "Upload a clean project ZIP or provide a source code link (GitHub, Google Drive, Colab, etc.).",
        },
      };
    }

    const updated = await updateHackathonPhase2(parsed.data, verifiedZip);
    if (!updated) {
      return {
        ok: false,
        code: "not_found",
        message:
          "No Phase 1 record matched that Reference ID and email. Check your receipt.",
      };
    }
    revalidateHackversePaths();
    return { ok: true, data: updated };
  } catch (error) {
    console.error("[submitHackathonPhase2Action] failed:", error);
    return {
      ok: false,
      message: "Could not update your project submission. Please try again.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Prompt Forge (NSCT Guidelines, 3 Slots)                                   */
/* -------------------------------------------------------------------------- */

export async function submitPromptForgeAction(
  input: unknown,
): Promise<
  ActionResult<{
    referenceId: string;
    slot: number;
    wordCount: number;
    similarityPercent: number;
    similarityFlag: boolean;
    submittedAt: string;
  }>
> {
  const settings = await getEventSettings().catch(() => null);
  if (!settings || !settings.promptForgeOpen) {
    return {
      ok: false,
      code: "closed",
      message: "Prompt Forge submissions are currently closed.",
    };
  }

  const parsed = promptForgeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  const activeSlot = getActiveSlotScenario(settings);
  try {
    const created = await createPromptForgeSubmission(parsed.data, activeSlot);
    revalidateHackversePaths();
    return { ok: true, data: created };
  } catch (error) {
    if (error instanceof DuplicatePromptForgeEmailError) {
      return {
        ok: false,
        code: "duplicate",
        message: `This email has already submitted for Slot ${error.slot}.`,
        fieldErrors: {
          email: `Already submitted for Slot ${error.slot}.`,
        },
      };
    }
    console.error("[submitPromptForgeAction] failed:", error);
    return {
      ok: false,
      message: "Could not save your prompt. Please try again.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Admin Live Event Controls & Moderation                                    */
/* -------------------------------------------------------------------------- */

export async function saveEventSettingsAction(
  input: unknown,
): Promise<ActionResult<EventSettings>> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }

  const parsed = eventSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted settings fields.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  try {
    const updated = await updateEventSettings(parsed.data);
    revalidateHackversePaths();
    return { ok: true, data: updated };
  } catch (error) {
    console.error("[saveEventSettingsAction] failed:", error);
    return {
      ok: false,
      message: "Could not save Hackverse settings. Please try again.",
    };
  }
}

export async function deleteHackathonAction(
  id: string,
): Promise<ActionResult<{ message: string }>> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }
  try {
    const deleted = await deleteHackathonSubmission(id);
    if (!deleted) {
      return {
        ok: false,
        code: "not_found",
        message: "Submission not found or already deleted.",
      };
    }
    if (deleted.sourceZipPublicId) {
      await deleteRawZipAsset(deleted.sourceZipPublicId).catch((err) => {
        console.error("[deleteHackathonAction] raw zip cleanup failed:", err);
      });
    }
    revalidateHackversePaths();
    return {
      ok: true,
      data: { message: `Deleted ${deleted.referenceId} (${deleted.studentName}).` },
    };
  } catch (error) {
    console.error("[deleteHackathonAction] failed:", error);
    return { ok: false, message: "Could not delete submission." };
  }
}

export async function deletePromptForgeAction(
  id: string,
): Promise<ActionResult<{ message: string }>> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }
  try {
    const deleted = await deletePromptForgeSubmission(id);
    if (!deleted) {
      return {
        ok: false,
        code: "not_found",
        message: "Submission not found or already deleted.",
      };
    }
    revalidateHackversePaths();
    return {
      ok: true,
      data: { message: `Deleted ${deleted.referenceId} (${deleted.studentName}).` },
    };
  } catch (error) {
    console.error("[deletePromptForgeAction] failed:", error);
    return { ok: false, message: "Could not delete submission." };
  }
}
