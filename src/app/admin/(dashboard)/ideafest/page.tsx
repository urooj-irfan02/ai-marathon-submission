import { Suspense } from "react";
import type { Metadata } from "next";
import { IdeafestAdminClient } from "@/components/admin/ideafest-admin-client";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getIdeafestSettings,
  getIdeafestStats,
  listIdeafestRegistrations,
} from "@/lib/db/ideafest";

export const metadata: Metadata = {
  title: "IDEAFEST 2027",
};

async function IdeafestAdminBody() {
  await requireAdmin();
  const [settings, rows, stats] = await Promise.all([
    getIdeafestSettings(),
    listIdeafestRegistrations(),
    getIdeafestStats(),
  ]);

  return (
    <IdeafestAdminClient
      initialSettings={settings}
      initialRows={rows}
      stats={stats}
    />
  );
}

export default function AdminIdeafestPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-16 rounded-[4px]" />
          <Skeleton className="h-40 rounded-[4px]" />
          <Skeleton className="h-96 rounded-[4px]" />
        </div>
      }
    >
      <IdeafestAdminBody />
    </Suspense>
  );
}
