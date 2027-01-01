"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  Clock,
  Flame,
  Layers,
  LayoutGrid,
  Lock,
  MapPin,
  PenLine,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EVENTS, HACKVERSE, IDEAFEST, SEGMENTS, type SegmentId } from "@/lib/config";
import { cn } from "@/lib/utils";

type TabId = "all" | "hackverse" | "ai-marathon" | "upcoming";

const SEGMENT_ICON: Record<SegmentId, typeof PenLine> = {
  2: PenLine,
  3: Layers,
};

function SegmentPanel({ id }: { id: SegmentId }) {
  const segment = SEGMENTS[id];
  const Icon = SEGMENT_ICON[id];

  return (
    <article className="flex flex-col rounded-[4px] border border-border bg-surface-nested">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex size-5 items-center justify-center rounded-[2px] bg-primary/12 font-mono text-[11px] font-semibold text-primary-text">
            0{segment.displayNumber}
          </span>
          <span className="panel-label">Segment {segment.displayNumber}</span>
        </div>
        <Badge variant="outline" className="gap-1 text-muted-foreground">
          <Lock className="size-3" aria-hidden />
          Closed
        </Badge>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-foreground">
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <h4 className="text-[16px] font-bold text-foreground">
              {segment.title}
            </h4>
            <p className="mt-1 text-[12px] font-medium text-info">
              {segment.highlight}
            </p>
          </div>
        </div>

        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
          {segment.description}
        </p>

        <ul className="mt-4 mb-6 space-y-2 border-t border-border pt-4 text-[13px]">
          {segment.includes.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-success"
                strokeWidth={2.5}
                aria-hidden
              />
              <span className="text-foreground/90">{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto space-y-2">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled
            aria-disabled="true"
            className="w-full cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70 hover:bg-muted"
          >
            <Lock className="size-3.5" data-icon="inline-start" aria-hidden />
            Submission Closed
          </Button>
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            {segment.name} completed, submissions are closed
          </p>
        </div>
      </div>
    </article>
  );
}

export function EventsTabs({
  defaultTab = "upcoming",
  showPageLink = false,
}: {
  defaultTab?: TabId;
  showPageLink?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>(defaultTab);
  const aiMarathon = EVENTS.find((e) => e.id === "ai-marathon")!;

  const tabs: {
    id: TabId;
    label: string;
    count?: number;
    live?: boolean;
    icon: typeof Trophy;
  }[] = [
    { id: "all", label: "All Events", count: EVENTS.length, icon: LayoutGrid },
    { id: "upcoming", label: "Upcoming", count: 1, live: true, icon: Rocket },
    { id: "hackverse", label: "Hackverse", count: 2, icon: Flame },
    { id: "ai-marathon", label: "AI Marathon", count: 2, icon: Trophy },
  ];

  return (
    <div className="overflow-hidden rounded-[6px] border border-border bg-card shadow-soft">
      {/* Application-style top tab bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-nested px-3 sm:px-4">
        <div
          role="tablist"
          aria-label="AI Computing events"
          className="flex items-center gap-0.5 overflow-x-auto"
        >
          {tabs.map(({ id, label, count, live, icon: Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`event-tab-${id}`}
                aria-selected={selected}
                aria-controls={`event-panel-${id}`}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "relative flex h-10 shrink-0 items-center gap-2 border-b-2 px-3 text-[13px] font-semibold transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  selected
                    ? "border-primary bg-primary/8 text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-surface-floating/60 hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-3.5",
                    selected
                      ? "text-primary"
                      : live
                        ? "text-primary"
                        : "text-muted-foreground",
                  )}
                  aria-hidden
                />
                <span>{label}</span>
                {live && (
                  <span
                    className="size-1.5 rounded-full bg-primary"
                    title="Registration open"
                    aria-hidden
                  />
                )}
                {typeof count === "number" && (
                  <span
                    className={cn(
                      "rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums",
                      selected
                        ? "bg-primary/15 text-primary-text"
                        : "bg-secondary text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {showPageLink && (
          <Link
            href="/events"
            className="hidden items-center gap-1 py-2 text-[12px] font-semibold text-info transition-colors duration-100 hover:underline sm:inline-flex"
          >
            Open Events Workspace
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        )}
      </div>

      {/* Tab panels */}
      <div className="p-4 sm:p-6">
        {activeTab === "all" && (
          <div
            role="tabpanel"
            id="event-panel-all"
            aria-labelledby="event-tab-all"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="panel-label">All Society Events ({EVENTS.length})</p>
              <span className="text-[12px] text-muted-foreground">
                Select an event to inspect segments and submission status
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {/* IDEAFEST 2027 Card */}
              <article className="flex flex-col rounded-[4px] border border-primary/40 bg-surface-nested p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default" className="gap-1">
                      <Rocket className="size-3" aria-hidden />
                      Registration Open
                    </Badge>
                    <Badge variant="info">Upcoming</Badge>
                  </div>
                </div>

                <h3 className="mt-4 text-[18px] font-bold text-foreground">
                  {IDEAFEST.title}
                </h3>
                <p className="mt-0.5 text-[12px] font-semibold text-primary-text">
                  {IDEAFEST.tagline}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {IDEAFEST.shortDescription}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-border pt-3 text-[12px] text-foreground/90">
                  <li className="flex items-center gap-2">
                    <CalendarDays className="size-3.5 text-info" aria-hidden />
                    {IDEAFEST.date} ({IDEAFEST.time})
                  </li>
                  <li className="flex items-center gap-2">
                    <Wallet className="size-3.5 text-info" aria-hidden />
                    {IDEAFEST.feeLabel} · {IDEAFEST.teamSize}
                  </li>
                </ul>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <Button asChild variant="brand" size="lg" className="flex-1 sm:flex-initial">
                    <Link href="/events/ideafest-2027#register">
                      Register Team
                      <ArrowRight className="size-3.5" data-icon="inline-end" aria-hidden />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="flex-1 sm:flex-initial"
                    onClick={() => setActiveTab("upcoming")}
                  >
                    Details
                  </Button>
                </div>
              </article>

              {/* Hackverse Event Card */}
              <article className="flex flex-col rounded-[4px] border border-border bg-surface-nested p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{HACKVERSE.category}</Badge>
                    <Badge variant="warning" className="gap-1">
                      <Lock className="size-3" aria-hidden />
                      Submission Closed
                    </Badge>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    2 SEGMENTS
                  </span>
                </div>

                <h3 className="mt-4 text-[18px] font-bold text-foreground">
                  {HACKVERSE.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {HACKVERSE.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-border pt-3 text-[12px] text-foreground/90">
                  <li className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden />
                    {HACKVERSE.segments.aiHackathon.title} (Solo, 2 Phases)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden />
                    {HACKVERSE.segments.promptForge.title} (NSCT, 3 Slots)
                  </li>
                </ul>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <Button asChild variant="brand" size="lg" className="w-full">
                    <Link href="/events/hackverse/results">
                      <Trophy className="size-3.5" data-icon="inline-start" aria-hidden />
                      View AI Hackathon Results
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="flex-1 sm:flex-initial"
                    onClick={() => setActiveTab("hackverse")}
                  >
                    View Segments
                    <ArrowRight
                      className="size-3.5"
                      data-icon="inline-end"
                      aria-hidden
                    />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    disabled
                    aria-disabled="true"
                    className="flex-1 cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70 sm:flex-initial"
                  >
                    <Lock className="size-3.5" data-icon="inline-start" aria-hidden />
                    Submission Closed
                  </Button>
                </div>
              </article>

              {/* AI Marathon Event Card */}
              <article className="flex flex-col rounded-[4px] border border-border bg-surface-nested p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{aiMarathon.category}</Badge>
                    <Badge variant="warning" className="gap-1">
                      <Lock className="size-3" aria-hidden />
                      {aiMarathon.statusLabel}
                    </Badge>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    2 SEGMENTS
                  </span>
                </div>

                <h3 className="mt-4 text-[18px] font-bold text-foreground">
                  {aiMarathon.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {aiMarathon.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-border pt-3 text-[12px] text-foreground/90">
                  <li className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden />
                    {SEGMENTS[2].title}
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden />
                    {SEGMENTS[3].title}
                  </li>
                </ul>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="flex-1 sm:flex-initial"
                    onClick={() => setActiveTab("ai-marathon")}
                  >
                    View Segments
                    <ArrowRight
                      className="size-3.5"
                      data-icon="inline-end"
                      aria-hidden
                    />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    disabled
                    aria-disabled="true"
                    className="flex-1 cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70 sm:flex-initial"
                  >
                    <Lock className="size-3.5" data-icon="inline-start" aria-hidden />
                    Submission Closed
                  </Button>
                </div>
              </article>
            </div>
          </div>
        )}

        {activeTab === "hackverse" && (
          <div
            role="tabpanel"
            id="event-panel-hackverse"
            aria-labelledby="event-tab-hackverse"
            className="space-y-5"
          >
            {/* Event summary bar */}
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="panel-label">Completed Event</span>
                  <Badge variant="secondary">{HACKVERSE.category}</Badge>
                  <Badge variant="warning" className="gap-1">
                    <Lock className="size-3" aria-hidden />
                    Submission Closed
                  </Badge>
                </div>
                <h3 className="mt-2 text-[22px] font-bold text-foreground">
                  {HACKVERSE.title}
                </h3>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                  {HACKVERSE.summary}
                </p>
              </div>

              <dl className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Host</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <Users className="size-3 text-info" aria-hidden />
                    AI Computing
                  </dd>
                </div>
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Campus</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <Building2 className="size-3 text-info" aria-hidden />
                    Indus Univ.
                  </dd>
                </div>
                <div className="col-span-2 rounded-[4px] border border-border bg-surface-nested px-3 py-2 sm:col-span-1">
                  <dt className="panel-label">Segments</dt>
                  <dd className="mt-1 font-mono text-[12px] font-semibold text-foreground">
                    02 Tracks
                  </dd>
                </div>
              </dl>
            </div>

            {/* Hackverse Two Segments */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Segment 1: Solo AI Hackathon */}
              <article className="flex flex-col rounded-[4px] border border-border bg-surface-nested">
                <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-[2px] bg-primary/12 font-mono text-[11px] font-semibold text-primary-text">
                      01
                    </span>
                    <span className="panel-label">Segment 1</span>
                  </div>
                  <Badge variant="outline" className="gap-1 text-muted-foreground">
                    <Lock className="size-3" aria-hidden />
                    Closed
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-foreground">
                      <Sparkles className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[16px] font-bold text-foreground">
                        {HACKVERSE.segments.aiHackathon.title}
                      </h4>
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-info">
                        <Clock className="size-3" aria-hidden />
                        {HACKVERSE.segments.aiHackathon.duration}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                    {HACKVERSE.segments.aiHackathon.description}
                  </p>

                  <ul className="mt-4 mb-6 space-y-2 border-t border-border pt-4 text-[13px]">
                    <li className="flex items-start gap-2">
                      <UserRound
                        className="mt-0.5 size-3.5 shrink-0 text-info"
                        aria-hidden
                      />
                      <span className="text-foreground/90">
                        Solo participation across 8 real-world AI domains
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-success"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                      <span className="text-foreground/90">
                        Phase 1: Submit and lock your problem statement (Hour 1)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-success"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                      <span className="text-foreground/90">
                        Phase 2: Merge final repo, demo, and AI implementation
                      </span>
                    </li>
                  </ul>

                  <div className="mt-auto space-y-2">
                    <Button asChild variant="brand" size="lg" className="w-full">
                      <Link href="/events/hackverse/results">
                        <Trophy className="size-3.5" data-icon="inline-start" aria-hidden />
                        View Results (All 20)
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      disabled
                      aria-disabled="true"
                      className="w-full cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70 hover:bg-muted"
                    >
                      <Lock className="size-3.5" data-icon="inline-start" aria-hidden />
                      Submission Closed
                    </Button>
                    <p className="text-center font-mono text-[11px] text-muted-foreground">
                      Completed event, submissions are closed
                    </p>
                  </div>
                </div>
              </article>

              {/* Segment 2: Prompt Forge (NSCT) */}
              <article className="flex flex-col rounded-[4px] border border-border bg-surface-nested">
                <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-[2px] bg-primary/12 font-mono text-[11px] font-semibold text-primary-text">
                      02
                    </span>
                    <span className="panel-label">Segment 2</span>
                  </div>
                  <Badge variant="outline" className="gap-1 text-muted-foreground">
                    <Lock className="size-3" aria-hidden />
                    Closed
                  </Badge>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-foreground">
                      <Terminal className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[16px] font-bold text-foreground">
                        {HACKVERSE.segments.promptForge.title}
                      </h4>
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-info">
                        <Clock className="size-3" aria-hidden />
                        {HACKVERSE.segments.promptForge.duration}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                    {HACKVERSE.segments.promptForge.description}
                  </p>

                  <ul className="mt-4 mb-6 space-y-2 border-t border-border pt-4 text-[13px]">
                    <li className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-success"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                      <span className="text-foreground/90">
                        For 1st to 8th semester computing students
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-success"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                      <span className="text-foreground/90">
                        Live scenario switches across Slot 1, Slot 2, and Slot 3
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-success"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                      <span className="text-foreground/90">
                        300 to 600 word target aligned to NSCT C1 to C5 rubric
                      </span>
                    </li>
                  </ul>

                  <div className="mt-auto space-y-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      disabled
                      aria-disabled="true"
                      className="w-full cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70 hover:bg-muted"
                    >
                      <Lock className="size-3.5" data-icon="inline-start" aria-hidden />
                      Submission Closed
                    </Button>
                    <p className="text-center font-mono text-[11px] text-muted-foreground">
                      Completed event, submissions are closed
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        )}

        {activeTab === "ai-marathon" && (
          <div
            role="tabpanel"
            id="event-panel-ai-marathon"
            aria-labelledby="event-tab-ai-marathon"
            className="space-y-5"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="panel-label">Completed Event</span>
                  <Badge variant="secondary">{aiMarathon.category}</Badge>
                  <Badge variant="warning" className="gap-1">
                    <Lock className="size-3" aria-hidden />
                    Submission Closed
                  </Badge>
                </div>
                <h3 className="mt-2 text-[22px] font-bold text-foreground">
                  {aiMarathon.title}
                </h3>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                  {aiMarathon.summary}
                </p>
              </div>

              <dl className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Host</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <Users className="size-3 text-info" aria-hidden />
                    AI Computing
                  </dd>
                </div>
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Campus</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <Building2 className="size-3 text-info" aria-hidden />
                    Indus Univ.
                  </dd>
                </div>
                <div className="col-span-2 rounded-[4px] border border-border bg-surface-nested px-3 py-2 sm:col-span-1">
                  <dt className="panel-label">Segments</dt>
                  <dd className="mt-1 font-mono text-[12px] font-semibold text-foreground">
                    02 Tracks
                  </dd>
                </div>
              </dl>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <SegmentPanel id={2} />
              <SegmentPanel id={3} />
            </div>
          </div>
        )}

        {activeTab === "upcoming" && (
          <div
            role="tabpanel"
            id="event-panel-upcoming"
            aria-labelledby="event-tab-upcoming"
            className="space-y-5"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="panel-label">Upcoming Showcase</span>
                  <Badge variant="default" className="gap-1">
                    <Rocket className="size-3" aria-hidden />
                    Registration Open
                  </Badge>
                  <Badge variant="secondary">{IDEAFEST.category}</Badge>
                </div>
                <h3 className="mt-2 text-[22px] font-bold text-foreground">
                  {IDEAFEST.title}
                </h3>
                <p className="mt-0.5 text-[13px] font-semibold text-primary-text">
                  {IDEAFEST.tagline}
                </p>
                <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
                  {IDEAFEST.fullDescription}
                </p>
              </div>

              <dl className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-2">
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Date</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <CalendarClock className="size-3 text-info" aria-hidden />
                    1 Jan 2027
                  </dd>
                </div>
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Fee</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <Wallet className="size-3 text-info" aria-hidden />
                    PKR 500
                  </dd>
                </div>
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Team Size</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <Users className="size-3 text-info" aria-hidden />
                    2 to 4
                  </dd>
                </div>
                <div className="rounded-[4px] border border-border bg-surface-nested px-3 py-2">
                  <dt className="panel-label">Venue</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
                    <MapPin className="size-3 text-info" aria-hidden />
                    Auditorium
                  </dd>
                </div>
              </dl>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="rounded-[4px] border border-border bg-surface-nested p-5">
                <p className="panel-label">Key Highlights</p>
                <ul className="mt-3 grid gap-2 text-[13px] sm:grid-cols-2">
                  {IDEAFEST.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-success"
                        strokeWidth={2.5}
                        aria-hidden
                      />
                      <span className="text-foreground/90">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between rounded-[4px] border border-border bg-surface-nested p-5">
                <div>
                  <p className="panel-label">Awards &amp; Recognition</p>
                  <ul className="mt-3 space-y-2 text-[12px]">
                    {IDEAFEST.awards.map((award) => (
                      <li key={award.position} className="flex items-start justify-between gap-2">
                        <span className="font-bold text-foreground">
                          {award.position}
                        </span>
                        <span className="text-right text-muted-foreground">
                          {award.prize}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <Button asChild variant="brand" size="lg" className="w-full">
                    <Link href="/events/ideafest-2027#register">
                      Register Your Team
                      <ArrowRight className="size-3.5" data-icon="inline-end" aria-hidden />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="w-full">
                    <Link href="/events/ideafest-2027">
                      View Full Details &amp; Rubric
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
