import { NextResponse } from "next/server";
import { verifyUploadedRawZip } from "@/lib/cloudinary";
import {
  getEventSettings,
  lookupHackathonForPhase2,
  updateHackathonPhase2,
  type VerifiedZipData,
} from "@/lib/db/hackverse";
import { hackathonPhase2Schema } from "@/lib/hackverse-validation";
import { flattenIssues } from "@/lib/validation";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Phase 2 UPDATE/PATCH endpoint for AI Hackathon submissions.
 * Matches an existing Phase 1 row by Reference ID + Email and updates ONLY
 * the Phase 2 project columns, leaving the Phase 1 problem statement locked.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ referenceId: string }> },
) {
  const { referenceId } = await context.params;
  if (referenceId.trim().toUpperCase() === "ADMIN") {
    return NextResponse.json(
      { error: "Preview mode is read-only and cannot submit to the database." },
      { status: 403, headers: NO_STORE },
    );
  }

  const settings = await getEventSettings().catch(() => null);
  if (!settings || settings.hackathonPhase !== "phase2") {
    return NextResponse.json(
      { error: "Phase 2 project submissions are currently closed." },
      { status: 403, headers: NO_STORE },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE },
    );
  }

  const merged =
    typeof body === "object" && body !== null
      ? { ...(body as Record<string, unknown>), referenceId }
      : { referenceId };

  const parsed = hackathonPhase2Schema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted fields.",
        fieldErrors: flattenIssues(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE },
    );
  }

  let verifiedZip: VerifiedZipData | null = null;
  if (parsed.data.sourceZip) {
    const url = verifyUploadedRawZip(parsed.data.sourceZip);
    if (!url) {
      return NextResponse.json(
        {
          error: "Uploaded ZIP could not be verified. Please upload it again.",
          fieldErrors: {
            sourceZip: "ZIP verification failed. Please upload again.",
          },
        },
        { status: 400, headers: NO_STORE },
      );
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
      return NextResponse.json(
        { error: "No Phase 1 submission matched that Reference ID and email." },
        { status: 404, headers: NO_STORE },
      );
    }

    const hasSource =
      Boolean(parsed.data.repoUrl?.trim()) ||
      Boolean(verifiedZip) ||
      Boolean(existing.sourceZipUrl);
    if (!hasSource) {
      return NextResponse.json(
        {
          error:
            "Upload a clean project ZIP or provide a source code link.",
          fieldErrors: {
            repoUrl:
              "Upload a clean project ZIP or provide a source code link (GitHub, Google Drive, Colab, etc.).",
          },
        },
        { status: 400, headers: NO_STORE },
      );
    }

    const updated = await updateHackathonPhase2(parsed.data, verifiedZip);
    if (!updated) {
      return NextResponse.json(
        { error: "No Phase 1 submission matched that Reference ID and email." },
        { status: 404, headers: NO_STORE },
      );
    }
    return NextResponse.json({ ok: true, submission: updated }, { headers: NO_STORE });
  } catch (error) {
    console.error("[PATCH /api/hackverse/hackathon] failed:", error);
    return NextResponse.json(
      { error: "Could not update submission." },
      { status: 500, headers: NO_STORE },
    );
  }
}
