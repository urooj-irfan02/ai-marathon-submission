import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { toCsv } from "@/lib/csv";
import {
  listHackathonSubmissions,
  listPromptForgeSubmissions,
} from "@/lib/db/hackverse";

export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") === "prompt-forge" ? "prompt-forge" : "hackathon";
  const stamp = new Date().toISOString().slice(0, 10);

  try {
    const origin = new URL(request.url).origin;
    if (type === "hackathon") {
      const rows = await listHackathonSubmissions({
        status:
          searchParams.get("status") === "phase1" ||
          searchParams.get("status") === "complete"
            ? (searchParams.get("status") as "phase1" | "complete")
            : "all",
        domain: searchParams.get("domain") ?? undefined,
        query: searchParams.get("q") ?? undefined,
      });

      const header = [
        "Reference ID",
        "Status",
        "Student Name",
        "Email",
        "Student ID",
        "Domain",
        "Problem Title (Locked)",
        "Problem Statement (Locked)",
        "AI Usage Plan (Locked)",
        "Phase 1 Submitted At (UTC)",
        "Project Title",
        "Solution Summary",
        "AI Implementation Details",
        "Repository / Source Link",
        "Source ZIP Name",
        "Source ZIP URL",
        "Demo URL",
        "Presentation URL",
        "Phase 2 Submitted At (UTC)",
      ];

      const body = rows.map((r) => [
        r.referenceId,
        r.phase2SubmittedAt ? "Complete" : "Phase 1 Only",
        r.studentName,
        r.email,
        r.studentId,
        r.domain,
        r.problemTitle,
        r.problemStatement,
        r.aiUsagePlan,
        r.phase1SubmittedAt,
        r.projectTitle ?? "",
        r.solutionSummary ?? "",
        r.aiImplementationDetails ?? "",
        r.repoUrl ?? "",
        r.sourceZipName ?? "",
        r.sourceZipUrl ? `${origin}/api/admin/hackverse/download-zip/${r.id}` : "",
        r.demoUrl ?? "",
        r.presentationUrl ?? "",
        r.phase2SubmittedAt ?? "",
      ]);

      return new Response(toCsv([header, ...body]), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="hackverse-ai-hackathon-${stamp}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const slotParam = searchParams.get("slot");
    const semesterParam = searchParams.get("semester");
    const rows = await listPromptForgeSubmissions({
      slot: slotParam ? Number(slotParam) : null,
      semester: semesterParam ? Number(semesterParam) : null,
      flaggedOnly: searchParams.get("flagged") === "1",
      query: searchParams.get("q") ?? undefined,
    });

    const header = [
      "Reference ID",
      "Slot",
      "Student Name",
      "Email",
      "Student ID",
      "Semester",
      "Program",
      "Scenario Title",
      "Word Count",
      "Copy Overlap %",
      "Flagged (>50%)",
      "Prompt Text",
      "Submitted At (UTC)",
    ];

    const body = rows.map((r) => [
      r.referenceId,
      r.slot,
      r.studentName,
      r.email,
      r.studentId,
      r.semester,
      r.program,
      r.scenarioTitleSnapshot,
      r.wordCount,
      r.similarityPercent,
      r.similarityFlag ? "YES" : "NO",
      r.promptText,
      r.createdAt,
    ]);

    return new Response(toCsv([header, ...body]), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="hackverse-prompt-forge-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/hackverse/export] failed:", error);
    return NextResponse.json(
      { error: "Could not generate export." },
      { status: 500 },
    );
  }
}
