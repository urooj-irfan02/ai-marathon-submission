import { Suspense } from "react";
import type { Metadata } from "next";
import { HackverseAdminClient } from "@/components/admin/hackverse-admin-client";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getEventSettings,
  getHackverseStats,
  listHackathonSubmissions,
  listPromptForgeSubmissions,
} from "@/lib/db/hackverse";

export const metadata: Metadata = {
  title: "Hackverse Controls",
};

async function HackverseAdminBody() {
  await requireAdmin();
  const [settings, hackathonRows, promptForgeRows, stats] = await Promise.all([
    getEventSettings(),
    listHackathonSubmissions(),
    listPromptForgeSubmissions(),
    getHackverseStats(),
  ]);

  return (
    <HackverseAdminClient
      initialSettings={settings}
      initialHackathonRows={hackathonRows}
      initialPromptForgeRows={promptForgeRows}
      stats={stats}
    />
  );
}

export default function AdminHackversePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-16 rounded-[4px]" />
          <Skeleton className="h-44 rounded-[4px]" />
          <Skeleton className="h-96 rounded-[4px]" />
        </div>
      }
    >
      <HackverseAdminBody />
    </Suspense>
  );
}
