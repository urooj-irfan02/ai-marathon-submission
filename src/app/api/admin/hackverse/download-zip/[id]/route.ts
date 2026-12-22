import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import {
  HACKATHON_ZIP_FOLDER,
  getSignedZipDownloadUrl,
} from "@/lib/cloudinary";
import { getHackathonSubmissionById } from "@/lib/db/hackverse";

function safeFilename(name: string | null | undefined) {
  const cleaned = (name ?? "project.zip")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 120);
  return cleaned.toLowerCase().endsWith(".zip") ? cleaned : `${cleaned}.zip`;
}

/**
 * Authenticated admin proxy that fetches a student's source ZIP using a
 * short-lived signed Cloudinary `raw/download` URL. This avoids HTTP 401 when
 * public PDF/ZIP delivery is restricted on free Cloudinary accounts and keeps
 * student source code accessible only to admins.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const row = await getHackathonSubmissionById(id);
  if (!row || !row.sourceZipPublicId) {
    return NextResponse.json(
      { error: "Source ZIP not found for this submission." },
      { status: 404 },
    );
  }
  if (!row.sourceZipPublicId.startsWith(`${HACKATHON_ZIP_FOLDER}/`)) {
    return NextResponse.json({ error: "Invalid archive path." }, { status: 400 });
  }

  try {
    const signedUrl = getSignedZipDownloadUrl(row.sourceZipPublicId);
    const upstream = await fetch(signedUrl, { cache: "no-store" });
    if (!upstream.ok) {
      console.error(
        `[download-zip] Cloudinary returned ${upstream.status} for ${row.referenceId}`,
      );
      return NextResponse.json(
        {
          error: `Cloudinary rejected download (HTTP ${upstream.status}). Check Settings -> Security -> Allow delivery of PDF and ZIP files.`,
        },
        { status: 502 },
      );
    }

    const bytes = new Uint8Array(await upstream.arrayBuffer());
    const filename = safeFilename(row.sourceZipName);
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `attachment; filename="${filename}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[download-zip] failed:", error);
    return NextResponse.json(
      { error: "Could not download source ZIP." },
      { status: 500 },
    );
  }
}
