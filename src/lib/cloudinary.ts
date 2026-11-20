import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";
import { IMAGE_RULES, SEGMENTS, type SegmentId } from "@/lib/config";
import type { ImageAsset } from "@/lib/validation";

/**
 * Server half of the Cloudinary integration. The API secret only ever lives
 * here: the browser receives a short-lived signature and uploads directly to
 * Cloudinary, so image bytes never pass through our serverless functions.
 */

export interface UploadTicket {
  uploadUrl: string;
  /** Every field the browser must send alongside `file`, verbatim. */
  fields: Record<string, string>;
}

export function createUploadTicket(segment: SegmentId): UploadTicket {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  const folder = SEGMENTS[segment].cloudinaryFolder;

  // We pick the public ID ourselves and sign it, so the client cannot choose
  // where (or under what name) its file lands.
  const paramsToSign = {
    allowed_formats: IMAGE_RULES.formats.join(","),
    asset_folder: folder,
    public_id: `${folder}/${randomBytes(10).toString("hex")}`,
    timestamp: Math.round(Date.now() / 1000),
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    fields: {
      ...Object.fromEntries(
        Object.entries(paramsToSign).map(([key, value]) => [key, String(value)]),
      ),
      api_key: apiKey,
      signature,
    },
  };
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Confirms that an asset reported by the browser really was uploaded through
 * one of our signed tickets. Cloudinary signs `public_id` + `version` in every
 * upload response with our API secret, so a forged asset cannot pass.
 *
 * Returns the canonical delivery URL, which we build ourselves rather than
 * trusting a client-supplied one. Returns `null` for anything that doesn't verify.
 */
export function verifyUploadedAsset(
  segment: SegmentId,
  asset: ImageAsset,
): string | null {
  const { cloudName, apiSecret } = env.cloudinary;

  if (!asset.publicId.startsWith(`${SEGMENTS[segment].cloudinaryFolder}/`)) {
    return null;
  }

  // Cloudinary's response signature is hash("public_id=…&version=…" + secret).
  // Accounts may be configured for either hash, so accept whichever matches.
  const payload = `public_id=${asset.publicId}&version=${asset.version}${apiSecret}`;
  const valid = (["sha1", "sha256"] as const).some((algorithm) =>
    safeEqual(asset.signature, createHash(algorithm).update(payload).digest("hex")),
  );
  if (!valid) return null;

  return `https://res.cloudinary.com/${cloudName}/image/upload/v${asset.version}/${asset.publicId}.${asset.format}`;
}

/**
 * Removes uploaded images from Cloudinary (used when an admin deletes a
 * submission). Only IDs inside our own competition folders are ever touched.
 *
 * Throws on API failure; callers decide how loudly to report it.
 */
export async function deleteAssets(publicIds: string[]) {
  const ours = publicIds.filter((id) => id.startsWith("competition/segment-"));
  if (ours.length === 0) return { removed: 0, failed: 0 };

  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const result = await Promise.race([
    cloudinary.api.delete_resources(ours, {
      resource_type: "image",
      type: "upload",
      invalidate: true,
    }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Cloudinary delete timed out")), 20_000),
    ),
  ]);

  // "deleted" = removed now; "not_found" = already gone. Both are fine.
  const statuses = Object.values((result.deleted ?? {}) as Record<string, string>);
  const removed = statuses.filter((s) => s === "deleted" || s === "not_found").length;
  return { removed, failed: ours.length - removed };
}
