"use server";

import { verifyUploadedAsset } from "@/lib/cloudinary";
import { SUBMISSIONS_OPEN, segmentFromNumber } from "@/lib/config";
import { DuplicateSubmissionError, createSubmission } from "@/lib/db/submissions";
import { ConfigError } from "@/lib/env";
import {
  createSubmissionSchema,
  flattenIssues,
  type SubmitResult,
} from "@/lib/validation";

/**
 * Accepts a finished submission. Everything arrives from the browser, so it is
 * re-validated here in full and every image is cryptographically verified.
 */
export async function submitEntry(
  segmentInput: number,
  input: unknown,
): Promise<SubmitResult> {
  if (!SUBMISSIONS_OPEN) {
    return {
      ok: false,
      message: "Submissions for AI Marathon are closed.",
    };
  }

  const segment = segmentFromNumber(segmentInput);
  if (!segment) return { ok: false, message: "Unknown competition segment." };

  const parsed = createSubmissionSchema(segment.id).safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: flattenIssues(parsed.error.issues),
    };
  }
  const data = parsed.data;

  try {
    const verified = data.items.map((item) => ({
      item,
      url: verifyUploadedAsset(segment.id, item.image),
    }));

    const rejected = verified.flatMap(({ url }, index) =>
      url ? [] : [`items.${index}.image`],
    );
    if (rejected.length > 0) {
      return {
        ok: false,
        message:
          "Some images couldn't be verified. Please upload them again and resubmit.",
        fieldErrors: Object.fromEntries(
          rejected.map((path) => [path, "Please upload this image again"]),
        ),
      };
    }

    const created = await createSubmission({
      segment: segment.id,
      studentName: data.studentName,
      email: data.email,
      studentId: data.studentId,
      scenario: data.scenario,
      items: verified.map(({ item, url }) => ({
        prompt: item.prompt,
        imageUrl: url!,
        imagePublicId: item.image.publicId,
        imageFormat: item.image.format,
        imageWidth: item.image.width,
        imageHeight: item.image.height,
        imageBytes: item.image.bytes,
      })),
    });

    return { ok: true, referenceId: created.referenceId, submittedAt: created.createdAt };
  } catch (error) {
    if (error instanceof DuplicateSubmissionError) {
      const email = `This email has already submitted for ${segment.name}. Each email can submit only once per segment.`;
      return {
        ok: false,
        code: "duplicate",
        message: `${email} You can still submit once to the other segment.`,
        fieldErrors: { email },
      };
    }
    console.error("[submitEntry] failed:", error);
    return {
      ok: false,
      message:
        error instanceof ConfigError
          ? "Submissions aren't available right now. Please contact the organisers."
          : "Something went wrong while saving your submission. Please try again.",
    };
  }
}
