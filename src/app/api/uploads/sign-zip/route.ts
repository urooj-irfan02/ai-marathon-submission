import { NextResponse } from "next/server";
import { createRawZipUploadTicket } from "@/lib/cloudinary";
import { getEventSettings } from "@/lib/db/hackverse";
import { ConfigError } from "@/lib/env";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Issues a short-lived signed Cloudinary ticket for raw ZIP uploads during
 * Hackverse AI Hackathon Phase 2. The API secret never leaves the server.
 */
export async function POST() {
  const settings = await getEventSettings().catch(() => null);
  if (!settings || settings.hackathonPhase !== "phase2") {
    return NextResponse.json(
      { error: "Source ZIP uploads are only open during Phase 2." },
      { status: 403, headers: NO_STORE },
    );
  }

  try {
    return NextResponse.json(createRawZipUploadTicket(), {
      headers: NO_STORE,
    });
  } catch (error) {
    console.error("[uploads/sign-zip] failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof ConfigError
            ? "File uploads are not configured right now."
            : "Could not prepare ZIP upload.",
      },
      { status: error instanceof ConfigError ? 503 : 500, headers: NO_STORE },
    );
  }
}
