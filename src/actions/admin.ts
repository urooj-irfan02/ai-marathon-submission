"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { deleteAssets } from "@/lib/cloudinary";
import { deleteSubmission } from "@/lib/db/submissions";
import {
  ADMIN_COOKIE,
  SESSION_SECONDS,
  checkCredentials,
  createSessionToken,
  isAdminConfigured,
} from "@/lib/admin-session";

export interface LoginState {
  error?: string;
  /** Echoed back so the field survives React's post-action form reset. */
  email?: string;
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!isAdminConfigured()) {
    return {
      email,
      error:
        "Admin login isn't configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in the server environment.",
    };
  }

  if (!(await checkCredentials(email, password))) {
    // A small delay makes online password guessing impractical.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return { email, error: "Incorrect email or password." };
  }

  const token = await createSessionToken();
  if (!token) return { email, error: "Could not start a session. Please try again." };

  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });

  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export type DeleteResult =
  | { ok: true; message: string; warning?: string }
  | { ok: false; code?: "unauthorized" | "not_found"; message: string };

/**
 * Permanently deletes a submission and, best-effort, its images from
 * Cloudinary. Server actions are public POST endpoints, so the admin session
 * is verified here and not just by the page that rendered the button.
 */
export async function deleteSubmissionAction(id: string): Promise<DeleteResult> {
  if (!(await isAdmin())) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Your admin session has expired. Please sign in again.",
    };
  }

  let deleted;
  try {
    deleted = await deleteSubmission(id);
  } catch (error) {
    console.error("[deleteSubmission] failed:", error);
    return { ok: false, message: "Couldn't delete the submission. Please try again." };
  }
  if (!deleted) {
    return {
      ok: false,
      code: "not_found",
      message: "That submission no longer exists. It may already have been deleted.",
    };
  }

  const message = `Deleted ${deleted.referenceId} (${deleted.studentName}).`;
  const count = deleted.imagePublicIds.length;
  try {
    const { failed } = await deleteAssets(deleted.imagePublicIds);
    if (failed > 0) {
      return {
        ok: true,
        message,
        warning: `${failed} of ${count} image${count === 1 ? "" : "s"} couldn't be removed from Cloudinary and may need deleting there manually.`,
      };
    }
    return { ok: true, message: `${message} ${count} image${count === 1 ? "" : "s"} removed from Cloudinary.` };
  } catch (error) {
    // The database row is already gone; the images are merely orphaned.
    console.error("[deleteSubmission] Cloudinary cleanup failed:", error);
    return {
      ok: true,
      message,
      warning: `The submission is deleted, but its ${count} image${count === 1 ? "" : "s"} couldn't be removed from Cloudinary and may need deleting there manually.`,
    };
  }
}
