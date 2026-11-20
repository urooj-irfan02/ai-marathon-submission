import { IMAGE_RULES, type SegmentId } from "@/lib/config";
import { imageAssetSchema, type ImageAsset } from "@/lib/validation";

/** Browser-side helpers for validating and uploading images to Cloudinary. */

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Identify the real format from the file's first bytes, not its name. */
async function sniffFormat(file: File): Promise<"jpeg" | "png" | "webp" | null> {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
  ) {
    return "png";
  }
  // RIFF....WEBP
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

/** Returns a user-facing error message, or null if the file is acceptable. */
export async function validateImageFile(file: File): Promise<string | null> {
  if (file.size === 0) return "This file is empty.";

  if (file.size > IMAGE_RULES.maxBytes) {
    return `This file is ${formatBytes(file.size)}. The maximum size is ${IMAGE_RULES.maxLabel}.`;
  }

  const extensionOk = /\.(jpe?g|png|webp)$/i.test(file.name);
  const mimeOk =
    file.type === "" || (IMAGE_RULES.mimeTypes as readonly string[]).includes(file.type);
  if (!extensionOk || !mimeOk) {
    return `Unsupported file type. Please upload a ${IMAGE_RULES.label} image.`;
  }

  if (!(await sniffFormat(file))) {
    return `This doesn't look like a valid ${IMAGE_RULES.label} image.`;
  }
  return null;
}

interface UploadOptions {
  signal: AbortSignal;
  onProgress: (percent: number) => void;
}

interface UploadTicket {
  uploadUrl: string;
  fields: Record<string, string>;
}

async function requestTicket(segment: SegmentId, signal: AbortSignal) {
  let response: Response;
  try {
    response = await fetch("/api/uploads/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ segment }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new UploadError("Couldn't reach the server. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new UploadError(
      response.status === 503
        ? "Image uploads aren't available right now. Please try again shortly."
        : "Couldn't prepare the upload. Please try again.",
    );
  }
  return (await response.json()) as UploadTicket;
}

/**
 * Uploads straight to Cloudinary with a server-issued signature. Uses XHR
 * (not fetch) because only XHR reports upload progress.
 */
export async function uploadImage(
  file: File,
  segment: SegmentId,
  { signal, onProgress }: UploadOptions,
): Promise<ImageAsset> {
  const ticket = await requestTicket(segment, signal);

  return new Promise<ImageAsset>((resolve, reject) => {
    // Cancelled while the ticket was being fetched.
    if (signal.aborted) {
      reject(new DOMException("Upload cancelled", "AbortError"));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", ticket.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* handled below */
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        const message = (body.error as { message?: string } | undefined)?.message ?? "";
        reject(
          new UploadError(
            /size|large/i.test(message)
              ? `This file is too large. The maximum size is ${IMAGE_RULES.maxLabel}.`
              : /format|invalid|corrupt/i.test(message)
                ? `This doesn't look like a valid ${IMAGE_RULES.label} image.`
                : "The image service rejected this upload. Please try again.",
          ),
        );
        return;
      }

      const parsed = imageAssetSchema.safeParse({
        publicId: body.public_id,
        version: body.version,
        signature: body.signature,
        format: body.format,
        width: body.width,
        height: body.height,
        bytes: body.bytes,
      });
      if (!parsed.success) {
        reject(new UploadError("Unexpected response from the image service. Please try again."));
        return;
      }
      onProgress(100);
      resolve(parsed.data);
    };

    xhr.onerror = () =>
      reject(new UploadError("Network error while uploading. Check your connection and retry."));
    xhr.ontimeout = () =>
      reject(new UploadError("The upload timed out. Please try again."));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    signal.addEventListener("abort", () => xhr.abort(), { once: true });

    const form = new FormData();
    for (const [key, value] of Object.entries(ticket.fields)) form.append(key, value);
    form.append("file", file);
    xhr.timeout = 5 * 60 * 1000;
    xhr.send(form);
  });
}
