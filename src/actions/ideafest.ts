"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import {
  deleteIdeafestPaymentAsset,
  verifyIdeafestPaymentAsset,
} from "@/lib/cloudinary";
import {
  sendIdeafestApprovedEmail,
  sendIdeafestReceivedEmail,
  sendIdeafestRejectedEmail,
  type EmailSendResult,
} from "@/lib/email";
import {
  DuplicateIdeafestEmailError,
  DuplicateIdeafestTransactionError,
  createIdeafestRegistration,
  deleteIdeafestRegistration,
  getIdeafestSettings,
  lookupIdeafestStatus,
  reviewIdeafestRegistration,
  updateIdeafestSettings,
  type IdeafestRegistrationRow,
  type IdeafestSettings,
  type IdeafestStatus,
} from "@/lib/db/ideafest";
import { ConfigError } from "@/lib/env";
import {
  ideafestRegistrationSchema,
  ideafestReviewSchema,
  ideafestSettingsSchema,
  ideafestStatusLookupSchema,
} from "@/lib/ideafest-validation";
import { flattenIssues } from "@/lib/validation";

export type IdeafestActionResult<T = void> =
  | ({ ok: true } & (T extends void ? object : { data: T }))
  | {
      ok: false;
      message: string;
      code?: "closed" | "duplicate" | "not_found" | "unauthorized";
      fieldErrors?: Record<string, string>;
    };

function revalidateIdeafestPaths() {
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/events/ideafest-2027");
  revalidatePath("/admin/ideafest");
}

export async function submitIdeafestRegistrationAction(
  input: unknown,
): Promise<
  IdeafestActionResult<{
    referenceId: string;
    submittedAt: string;
    emailResult: EmailSendResult;
  }>
> {
  const settings = await getIdeafestSettings().catch(() => null);
  if (!settings || !settings.registrationOpen) {
    return {
      ok: false,
      code: "closed",
      message: "IDEAFEST 2027 registrations are currently closed.",
    };
  }

  const parsed = ideafestRegistrationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  const screenshotUrl = verifyIdeafestPaymentAsset(parsed.data.paymentScreenshot);
  if (!screenshotUrl) {
    return {
      ok: false,
      message: "Payment screenshot could not be verified. Please upload again.",
      fieldErrors: {
        paymentScreenshot: "Screenshot verification failed. Please upload again.",
      },
    };
  }

  try {
    const created = await createIdeafestRegistration(parsed.data, screenshotUrl);
    const emailResult = await sendIdeafestReceivedEmail({
      to: parsed.data.leaderEmail,
      leaderName: parsed.data.leaderName,
      teamName: parsed.data.teamName,
      projectTitle: parsed.data.projectTitle,
      referenceId: created.referenceId,
      transactionId: parsed.data.transactionId,
    });
    revalidateIdeafestPaths();
    return {
      ok: true,
      data: { ...created, emailResult },
    };
  } catch (error) {
    if (error instanceof DuplicateIdeafestEmailError) {
      return {
        ok: false,
        code: "duplicate",
        message: "A team with this leader email has already registered.",
        fieldErrors: { leaderEmail: "This email is already registered." },
      };
    }
    if (error instanceof DuplicateIdeafestTransactionError) {
      return {
        ok: false,
        code: "duplicate",
        message: "This Transaction ID has already been submitted.",
        fieldErrors: {
          transactionId: "This Transaction ID is already used by another team.",
        },
      };
    }
    console.error("[submitIdeafestRegistrationAction] failed:", error);
    return {
      ok: false,
      message:
        error instanceof ConfigError
          ? "Database is not configured right now."
          : "Could not save your registration. Please try again.",
    };
  }
}

export async function lookupIdeafestStatusAction(input: unknown): Promise<
  IdeafestActionResult<{
    referenceId: string;
    teamName: string;
    projectTitle: string;
    status: IdeafestStatus;
    adminNote: string | null;
    submittedAt: string;
    reviewedAt: string | null;
  }>
> {
  const parsed = ideafestStatusLookupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Enter your valid Reference ID and Leader Email.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  try {
    const record = await lookupIdeafestStatus(
      parsed.data.referenceId,
      parsed.data.email,
    );
    if (!record) {
      return {
        ok: false,
        code: "not_found",
        message: "No registration matched that Reference ID and email.",
      };
    }
    return { ok: true, data: record };
  } catch (error) {
    console.error("[lookupIdeafestStatusAction] failed:", error);
    return { ok: false, message: "Could not check registration status." };
  }
}

export async function saveIdeafestSettingsAction(
  input: unknown,
): Promise<IdeafestActionResult<IdeafestSettings>> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }

  const parsed = ideafestSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  try {
    const updated = await updateIdeafestSettings(parsed.data);
    revalidateIdeafestPaths();
    return { ok: true, data: updated };
  } catch (error) {
    console.error("[saveIdeafestSettingsAction] failed:", error);
    return { ok: false, message: "Could not save IDEAFEST settings." };
  }
}

export async function reviewIdeafestRegistrationAction(
  input: unknown,
): Promise<
  IdeafestActionResult<{
    row: IdeafestRegistrationRow;
    emailResult?: EmailSendResult;
  }>
> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }

  const parsed = ideafestReviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Please review the fields and retry.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }

  try {
    const updated = await reviewIdeafestRegistration(
      parsed.data.id,
      parsed.data.status,
      parsed.data.adminNote,
    );
    if (!updated) {
      return {
        ok: false,
        code: "not_found",
        message: "Registration not found or already deleted.",
      };
    }
    let emailResult: EmailSendResult | undefined;
    if (parsed.data.status === "approved") {
      emailResult = await sendIdeafestApprovedEmail({
        to: updated.leaderEmail,
        leaderName: updated.leaderName,
        teamName: updated.teamName,
        projectTitle: updated.projectTitle,
        referenceId: updated.referenceId,
        adminNote: parsed.data.adminNote || null,
      });
    } else if (parsed.data.status === "rejected") {
      emailResult = await sendIdeafestRejectedEmail({
        to: updated.leaderEmail,
        leaderName: updated.leaderName,
        teamName: updated.teamName,
        projectTitle: updated.projectTitle,
        referenceId: updated.referenceId,
        reason: parsed.data.adminNote,
      });
    }

    revalidateIdeafestPaths();
    return { ok: true, data: { row: updated, emailResult } };
  } catch (error) {
    console.error("[reviewIdeafestRegistrationAction] failed:", error);
    return { ok: false, message: "Could not update registration status." };
  }
}

export async function deleteIdeafestRegistrationAction(
  id: string,
): Promise<IdeafestActionResult<{ message: string }>> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }

  try {
    const deleted = await deleteIdeafestRegistration(id);
    if (!deleted) {
      return {
        ok: false,
        code: "not_found",
        message: "Registration not found or already deleted.",
      };
    }
    await deleteIdeafestPaymentAsset(deleted.screenshotPublicId).catch((err) => {
      console.error("[deleteIdeafestRegistrationAction] cleanup failed:", err);
    });
    revalidateIdeafestPaths();
    return {
      ok: true,
      data: {
        message: `Deleted ${deleted.referenceId} (${deleted.teamName}).`,
      },
    };
  } catch (error) {
    console.error("[deleteIdeafestRegistrationAction] failed:", error);
    return { ok: false, message: "Could not delete registration." };
  }
}
