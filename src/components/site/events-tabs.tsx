"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  Clock,
  Flame,
  Layers,
  LayoutGrid,
  Lock,
  PenLine,
  Sparkles,
  Terminal,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EVENTS, HACKVERSE, SEGMENTS, type SegmentId } from "@/lib/config";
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
            {segment.name} archive, entries are no longer accepted
          </p>
        </div>
      </div>
    </article>
  );
}

export function EventsTabs({
  defaultTab = "hackverse",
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
    { id: "hackverse", label: "Hackverse", count: 2, live: true, icon: Flame },
    { id: "ai-marathon", label: "AI Marathon", count: 2, icon: Trophy },
    { id: "upcoming", label: "Upcoming", count: 0, icon: CalendarClock },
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
                    title="Live today"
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

            <div className="grid gap-4 md:grid-cols-2">
              {/* Hackverse Event Card */}
              <article className="flex flex-col rounded-[4px] border border-primary/40 bg-surface-nested p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default" className="gap-1">
                      <Flame className="size-3" aria-hidden />
                      Live Today
                    </Badge>
                    <Badge variant="secondary">{HACKVERSE.category}</Badge>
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
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                    {HACKVERSE.segments.aiHackathon.title} (Solo, 2 Phases)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                    {HACKVERSE.segments.promptForge.title} (NSCT, 3 Slots)
                  </li>
                </ul>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="brand"
                    size="lg"
                    onClick={() => setActiveTab("hackverse")}
                  >
                    Open Hackverse
                    <ArrowRight
                      className="size-3.5"
                      data-icon="inline-end"
                      aria-hidden
                    />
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

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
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
                    className="cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70"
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
                  <span className="panel-label">Active Event</span>
                  <Badge variant="default" className="gap-1">
                    <Flame className="size-3" aria-hidden />
                    Live Today
                  </Badge>
                  <Badge variant="secondary">{HACKVERSE.category}</Badge>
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
                  <Badge variant="info">Solo · 2 Phases</Badge>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-primary">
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

                  <Button asChild variant="brand" size="lg" className="mt-auto w-full">
                    <Link href={HACKVERSE.segments.aiHackathon.href}>
                      Open AI Hackathon Portal
                      <ArrowRight
                        className="size-3.5"
                        data-icon="inline-end"
                        aria-hidden
                      />
                    </Link>
                  </Button>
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
                  <Badge variant="info">NSCT · 3 Slots</Badge>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-primary">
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
                        For 6th, 7th, and 8th semester computing students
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

                  <Button asChild variant="default" size="lg" className="mt-auto w-full">
                    <Link href={HACKVERSE.segments.promptForge.href}>
                      Open Prompt Forge Portal
                      <ArrowRight
                        className="size-3.5"
                        data-icon="inline-end"
                        aria-hidden
                      />
                    </Link>
                  </Button>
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
                  <span className="panel-label">Past Hackathon</span>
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
            className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-border bg-muted/60 px-6 py-14 text-center"
          >
            <span className="flex size-11 items-center justify-center rounded-[4px] border border-border bg-card text-info">
              <CalendarClock className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 text-[16px] font-bold text-foreground">
              No Other Upcoming Events Listed Yet
            </h3>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">
              Hackverse is happening today. Future workshops, speaker sessions,
              and competitions organized by the Indus University AI Computing
              Society will appear here.
            </p>
            <Button
              type="button"
              variant="brand"
              size="lg"
              className="mt-5"
              onClick={() => setActiveTab("hackverse")}
            >
              Go to Hackverse
              <ArrowRight
                className="size-3.5"
                data-icon="inline-end"
                aria-hidden
              />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
