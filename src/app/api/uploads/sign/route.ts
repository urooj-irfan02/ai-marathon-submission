import { NextResponse } from "next/server";
import { createUploadTicket } from "@/lib/cloudinary";
import { SUBMISSIONS_OPEN } from "@/lib/config";
import { ConfigError } from "@/lib/env";
import { signRequestSchema } from "@/lib/validation";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Issues a one-off signed upload ticket. The browser then uploads the file
 * straight to Cloudinary; the API secret never leaves the server.
 */
export async function POST(request: Request) {
  if (!SUBMISSIONS_OPEN) {
    return NextResponse.json(
      { error: "Submissions are closed." },
      { status: 403, headers: NO_STORE },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = signRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Unknown competition segment." },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    return NextResponse.json(createUploadTicket(parsed.data.segment), {
      headers: NO_STORE,
    });
  } catch (error) {
    console.error("[uploads/sign] failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof ConfigError
            ? "Image uploads aren't available right now."
            : "Could not prepare the upload.",
      },
      { status: error instanceof ConfigError ? 503 : 500, headers: NO_STORE },
    );
  }
}
