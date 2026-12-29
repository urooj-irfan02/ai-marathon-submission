import { NextResponse } from "next/server";
import { createIdeafestPaymentTicket } from "@/lib/cloudinary";
import { getIdeafestSettings } from "@/lib/db/ideafest";
import { ConfigError } from "@/lib/env";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Issues a short-lived signed Cloudinary ticket for IDEAFEST 2027 payment
 * screenshot uploads.
 */
export async function POST() {
  const settings = await getIdeafestSettings().catch(() => null);
  if (!settings || !settings.registrationOpen) {
    return NextResponse.json(
      { error: "IDEAFEST 2027 registration is currently closed." },
      { status: 403, headers: NO_STORE },
    );
  }

  try {
    return NextResponse.json(createIdeafestPaymentTicket(), {
      headers: NO_STORE,
    });
  } catch (error) {
    console.error("[uploads/sign-ideafest] failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof ConfigError
            ? "Image uploads are not configured right now."
            : "Could not prepare payment screenshot upload.",
      },
      { status: error instanceof ConfigError ? 503 : 500, headers: NO_STORE },
    );
  }
}
