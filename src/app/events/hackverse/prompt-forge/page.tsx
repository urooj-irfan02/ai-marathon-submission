import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, Clock, GraduationCap } from "lucide-react";
import { PromptForgeClient } from "@/components/hackverse/prompt-forge-client";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HACKVERSE } from "@/lib/config";
import { getActiveSlotScenario, getEventSettings } from "@/lib/db/hackverse";

export const metadata: Metadata = {
  title: "Prompt Forge · Hackverse",
  description: HACKVERSE.segments.promptForge.description,
};

async function PromptForgeBody() {
  const settings = await getEventSettings();
  const active = getActiveSlotScenario(settings);

  return (
    <PromptForgeClient
      isOpen={settings.promptForgeOpen}
      activeSlot={active.slot}
      scenarioTitle={active.title}
      scenarioText={active.scenario}
    />
  );
}

export default function PromptForgePage() {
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
              <span className="panel-label">Hackverse · Segment 2</span>
              <Badge variant="info">NSCT Part B Format</Badge>
            </div>
            <h1 className="mt-3 text-[26px] leading-tight font-bold text-foreground sm:text-[32px]">
              Prompt Forge
            </h1>
            <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              {HACKVERSE.segments.promptForge.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-info" aria-hidden />
                {HACKVERSE.segments.promptForge.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="size-3.5 text-info" aria-hidden />
                1st to 8th Semesters
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpenCheck className="size-3.5 text-info" aria-hidden />
                Target: 300 to 600 words
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto w-[95%] 2xl:max-w-[1440px] py-8 sm:py-10">
          <Suspense
            fallback={
              <div className="space-y-4">
                <Skeleton className="h-36 rounded-[4px]" />
                <Skeleton className="h-96 rounded-[4px]" />
              </div>
            }
          >
            <PromptForgeBody />
          </Suspense>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
