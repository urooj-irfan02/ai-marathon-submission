import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { parseFilters } from "@/lib/admin-filters";
import { toCsv } from "@/lib/csv";
import { listSubmissionsForExport } from "@/lib/db/submissions";

export async function GET(request: Request) {
  // proxy.ts already gates this path; re-check because proxy is not the boundary.
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filters = parseFilters({
    segment: searchParams.get("segment") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });

  try {
    const submissions = await listSubmissionsForExport(filters);
    const maxItems = Math.max(0, ...submissions.map((s) => s.items.length));

    const header = [
      "Reference ID",
      "Segment",
      "Student Name",
      "Email",
      "Student ID",
      "Scenario",
      "Submitted At (UTC)",
      "Prompts",
      ...Array.from({ length: maxItems }, (_, i) => [
        `Prompt ${i + 1}`,
        `Image ${i + 1} URL`,
      ]).flat(),
    ];

    const rows = submissions.map((s) => [
      s.referenceId,
      s.segment,
      s.studentName,
      s.email,
      s.studentId,
      s.scenario,
      s.createdAt,
      s.items.length,
      ...Array.from({ length: maxItems }, (_, i) => [
        s.items[i]?.prompt,
        s.items[i]?.imageUrl,
      ]).flat(),
    ]);

    const stamp = new Date().toISOString().slice(0, 10);
    return new Response(toCsv([header, ...rows]), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="submissions-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/export] failed:", error);
    return NextResponse.json(
      { error: "Could not generate the export." },
      { status: 500 },
    );
  }
}
