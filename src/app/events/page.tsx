import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Layers } from "lucide-react";
import { EventsTabs } from "@/components/site/events-tabs";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SOCIETY } from "@/lib/config";

export const metadata: Metadata = {
  title: "Events",
  description: `Browse AI and technology events organized by ${SOCIETY.fullName} at ${SOCIETY.university}, including upcoming IDEAFEST 2027 and completed competitions.`,
};

export default function EventsPage() {
  return (
    <>
      <SiteHeader>
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft className="size-3.5" data-icon="inline-start" aria-hidden />
            Home
          </Link>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        <section className="relative border-b border-border bg-hero-surface">
          <div
            aria-hidden
            className="bg-grid mask-fade pointer-events-none absolute inset-0 opacity-80"
          />
          <div className="relative mx-auto w-[95%] 2xl:max-w-[1440px] py-10 sm:py-12">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex size-2 rounded-full bg-primary" aria-hidden />
              <span className="panel-label">
                {SOCIETY.university} · {SOCIETY.fullName}
              </span>
              <Badge variant="info" className="ml-1">
                Events Hub
              </Badge>
            </div>
            <h1 className="mt-3 text-[28px] leading-tight font-bold text-foreground sm:text-[34px]">
              AI Computing Events
            </h1>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              Explore hackathons, prompt engineering competitions, and technical
              sessions hosted by our team at Indus University. Switch tabs below
              to inspect past event segments and submission statuses.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-primary" aria-hidden />
                1 Upcoming Event (IDEAFEST 2027)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="size-3.5 text-info" aria-hidden />
                Hackverse &amp; AI Marathon
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto w-[95%] 2xl:max-w-[1440px] py-8 sm:py-10">
          <EventsTabs defaultTab="upcoming" />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
