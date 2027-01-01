import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, Lock, Sparkles, Trophy, UserRound } from "lucide-react";
import { AiHackathonClient } from "@/components/hackverse/ai-hackathon-client";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HACKVERSE } from "@/lib/config";
import { getEventSettings } from "@/lib/db/hackverse";

export const metadata: Metadata = {
  title: "AI Hackathon · Hackverse",
  description: HACKVERSE.segments.aiHackathon.description,
};

async function HackathonBody() {
  const settings = await getEventSettings();
  const phase = settings.hackathonPhase;

  const badge =
    phase === "phase1"
      ? { label: "Phase 1 Open: Lock Problem Statement", variant: "success" as const }
      : phase === "phase2"
        ? { label: "Phase 2 Open: Final Project Submission", variant: "info" as const }
        : { label: "Submissions Closed", variant: "warning" as const };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-border bg-card px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="panel-label">Live Phase Status</span>
          <Badge variant={badge.variant} className="gap-1">
            {phase === "closed" ? (
              <Lock className="size-3" aria-hidden />
            ) : (
              <Sparkles className="size-3" aria-hidden />
            )}
            {badge.label}
          </Badge>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          Solo participation · 8 domains
        </span>
      </div>

      <AiHackathonClient phase={phase} />
    </>
  );
}

export default function AiHackathonPage() {
  return (
    <>
      <SiteHeader>
        <Button asChild variant="ghost" size="sm">
          <Link href="/events">
            <ArrowLeft className="size-3.5" data-icon="inline-start" aria-hidden />
            Events
          </Link>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border bg-hero-surface">
          <div
            aria-hidden
            className="bg-grid mask-fade pointer-events-none absolute inset-0 opacity-75"
          />
          <div className="relative mx-auto w-[95%] 2xl:max-w-[1440px] py-10 sm:py-12">
            <div className="flex flex-wrap items-center gap-2">
              <span className="panel-label">Hackverse · Segment 1</span>
              <Badge variant="warning">Completed · Closed</Badge>
            </div>
            <h1 className="mt-3 text-[26px] leading-tight font-bold text-foreground sm:text-[32px]">
              AI Hackathon (Solo)
            </h1>
            <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              {HACKVERSE.segments.aiHackathon.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-info" aria-hidden />
                  {HACKVERSE.segments.aiHackathon.duration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="size-3.5 text-info" aria-hidden />
                  Solo Participants Only
                </span>
              </div>
              <Button asChild variant="brand" size="sm">
                <Link href="/events/hackverse/results">
                  <Trophy className="size-3.5" data-icon="inline-start" aria-hidden />
                  View Results
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto w-[95%] 2xl:max-w-[1440px] py-8 sm:py-10">
          <Suspense
            fallback={
              <div className="space-y-4">
                <Skeleton className="h-14 rounded-[4px]" />
                <Skeleton className="h-72 rounded-[4px]" />
              </div>
            }
          >
            <HackathonBody />
          </Suspense>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
