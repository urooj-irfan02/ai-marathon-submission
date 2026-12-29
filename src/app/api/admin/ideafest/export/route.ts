import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { toCsv } from "@/lib/csv";
import { listIdeafestRegistrations } from "@/lib/db/ideafest";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await listIdeafestRegistrations();
    const header = [
      "Reference ID",
      "Status",
      "Team Name",
      "Leader Name",
      "Leader Email",
      "Leader Phone",
      "Leader Student ID",
      "Leader Program",
      "Leader Semester",
      "Leader LinkedIn",
      "Leader GitHub",
      "Other Members",
      "Project Title",
      "Category",
      "SDGs",
      "Video URL",
      "Project Summary",
      "Payment Method",
      "Transaction ID",
      "Sender Name",
      "Payment Screenshot URL",
      "Admin Note",
      "Registered At (UTC)",
      "Reviewed At (UTC)",
    ];

    const body = rows.map((r) => [
      r.referenceId,
      r.status.toUpperCase(),
      r.teamName,
      r.leaderName,
      r.leaderEmail,
      r.leaderPhone,
      r.leaderStudentId,
      r.leaderProgram,
      r.leaderSemester,
      r.leaderLinkedIn ?? "",
      r.leaderGitHub ?? "",
      r.members
        .map(
          (m) => `${m.name} (${m.studentId}, ${m.program}, Sem ${m.semester})`,
        )
        .join(" | "),
      r.projectTitle,
      r.projectCategory,
      r.sdgs.join(" | "),
      r.videoUrl ?? "",
      r.projectSummary,
      r.paymentMethod,
      r.transactionId,
      r.senderName ?? "",
      r.paymentScreenshotUrl,
      r.adminNote ?? "",
      r.createdAt,
      r.reviewedAt ?? "",
    ]);

    const stamp = new Date().toISOString().slice(0, 10);
    return new Response(toCsv([header, ...body]), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="ideafest-2027-registrations-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/ideafest/export] failed:", error);
    return NextResponse.json(
      { error: "Could not generate export." },
      { status: 500 },
    );
  }
}
