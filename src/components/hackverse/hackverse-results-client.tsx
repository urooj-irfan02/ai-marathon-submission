"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  GitBranch,
  Search,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ALL_HACKATHON_RESULTS,
  HACKATHON_RUBRIC,
  INCOMPLETE_RESULTS,
  UNVERIFIED_RESULTS,
  VERIFIED_RESULTS,
  buildAnnouncementText,
  type HackathonResultEntry,
  type ResultStatus,
} from "@/lib/hackverse-results";
import { cn } from "@/lib/utils";

type FilterId = "all" | ResultStatus;

function statusBadge(entry: HackathonResultEntry) {
  if (entry.status === "verified") {
    if (entry.rank === 1) return <Badge variant="default">{entry.badgeLabel}</Badge>;
    if (entry.rank === 2 || entry.rank === 3) {
      return <Badge variant="info">{entry.badgeLabel}</Badge>;
    }
    if (entry.rank === 4 || entry.rank === 5) {
      return <Badge variant="success">{entry.badgeLabel}</Badge>;
    }
    return <Badge variant="outline">{entry.badgeLabel}</Badge>;
  }
  if (entry.status === "pending") {
    return (
      <Badge variant={entry.priorityCheck ? "warning" : "secondary"} className="gap-1">
        {entry.priorityCheck ? (
          <TriangleAlert className="size-3" aria-hidden />
        ) : (
          <Clock className="size-3" aria-hidden />
        )}
        {entry.badgeLabel}
      </Badge>
    );
  }
  return <Badge variant="outline">{entry.badgeLabel}</Badge>;
}

function ScoreBars({ entry }: { entry: HackathonResultEntry }) {
  if (!entry.scores) return null;
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
      {HACKATHON_RUBRIC.map((criterion) => {
        const value = entry.scores![criterion.key];
        const pct = Math.round((value / criterion.maxMarks) * 100);
        return (
          <div
            key={criterion.key}
            className="rounded-[4px] border border-border bg-card p-3"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-foreground">
                {criterion.shortLabel}
              </span>
              <span className="font-mono font-bold tabular-nums text-muted-foreground">
                {value} / {criterion.maxMarks}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  pct >= 80
                    ? "bg-primary"
                    : pct >= 55
                      ? "bg-info"
                      : "bg-muted-foreground/60",
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
              {criterion.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function CopyAnnouncementButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      await navigator.clipboard.writeText(buildAnnouncementText(origin));
      setCopied(true);
      toast.success("Announcement post copied", {
        description: "Ready to paste into WhatsApp, LinkedIn, or Instagram.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Copy the page link from your browser.");
    }
  }

  return (
    <Button type="button" variant="outline" size="lg" onClick={handleCopy}>
      {copied ? (
        <Check className="size-4" data-icon="inline-start" aria-hidden />
      ) : (
        <Copy className="size-4" data-icon="inline-start" aria-hidden />
      )}
      {copied ? "Announcement Copied" : "Copy Announcement Post"}
    </Button>
  );
}

export function HackverseResultsClient() {
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    "HV-HK-79M2D8": true,
    "HV-HK-CDNGHP": true,
    "HV-HK-D5AWHK": true,
    "HV-HK-DHA3X2": true,
  });

  const filters: { id: FilterId; label: string; count: number }[] = [
    { id: "all", label: "All Entries", count: ALL_HACKATHON_RESULTS.length },
    { id: "verified", label: "Ranked & Scored", count: VERIFIED_RESULTS.length },
    ...(UNVERIFIED_RESULTS.length > 0
      ? [
          {
            id: "pending" as const,
            label: "Unscored",
            count: UNVERIFIED_RESULTS.length,
          },
        ]
      : []),
    { id: "incomplete", label: "Phase 1 Only", count: INCOMPLETE_RESULTS.length },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_HACKATHON_RESULTS.filter((entry) => {
      if (filter !== "all" && entry.status !== filter) return false;
      if (!q) return true;
      return (
        entry.studentName.toLowerCase().includes(q) ||
        entry.projectTitle.toLowerCase().includes(q) ||
        entry.domain.toLowerCase().includes(q) ||
        entry.ref.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.worked.some((item) => item.toLowerCase().includes(q)) ||
        entry.improvements.some((item) => item.toLowerCase().includes(q)) ||
        entry.reviewNote.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  function toggleRow(ref: string) {
    setExpanded((prev) => ({ ...prev, [ref]: !prev[ref] }));
  }

  return (
    <div className="overflow-hidden rounded-[6px] border border-border bg-card shadow-soft">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border bg-surface-nested p-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter hackathon submissions"
        >
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-[4px] border px-3 text-[12px] font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{item.label}</span>
                <span
                  className={cn(
                    "rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student, project, domain, or ID..."
            aria-label="Search hackathon submissions"
            className="h-9 bg-card pl-9 text-[13px]"
          />
        </div>
      </div>

      {/* Results list */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-[14px] font-semibold text-foreground">
            No matching submissions found.
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Try clearing the search query or switching to All Entries.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {/* Desktop column headers */}
          <div className="hidden grid-cols-[64px_minmax(220px,1.5fr)_minmax(140px,0.9fr)_260px_86px_130px_44px] items-center gap-3 bg-surface-nested/60 px-5 py-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase xl:grid">
            <span>Rank</span>
            <span>Project &amp; Student</span>
            <span>Domain</span>
            <span className="grid grid-cols-5 text-center font-mono">
              <span>P</span>
              <span>AI</span>
              <span>IM</span>
              <span>AL</span>
              <span>SH</span>
            </span>
            <span className="text-right">Score</span>
            <span>Status</span>
            <span className="sr-only">Details</span>
          </div>

          {filtered.map((entry) => {
            const isOpen = Boolean(expanded[entry.ref]);
            return (
              <div
                key={entry.ref}
                className={cn(
                  "transition-colors",
                  entry.rank === 1 && "bg-primary/[0.03]",
                  entry.priorityCheck && "bg-warning/[0.05]",
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleRow(entry.ref)}
                  aria-expanded={isOpen}
                  className="flex w-full flex-col gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-nested/70 sm:px-5 xl:grid xl:grid-cols-[64px_minmax(220px,1.5fr)_minmax(140px,0.9fr)_260px_86px_130px_44px] xl:items-center xl:gap-3"
                >
                  {/* Rank & mobile top bar */}
                  <div className="flex items-center justify-between gap-2 xl:block">
                    <div className="flex items-center gap-2">
                      {entry.rank !== null ? (
                        <span
                          className={cn(
                            "inline-flex size-8 items-center justify-center rounded-[4px] font-mono text-[13px] font-bold tabular-nums",
                            entry.rank === 1
                              ? "bg-primary text-primary-foreground"
                              : entry.rank === 2 || entry.rank === 3
                                ? "border border-info/40 bg-info/12 text-info"
                                : "border border-border bg-surface-nested text-foreground",
                          )}
                        >
                          #{entry.rank}
                        </span>
                      ) : (
                        <span className="inline-flex h-8 items-center justify-center rounded-[4px] border border-dashed border-border bg-surface-nested px-2 font-mono text-[11px] font-semibold text-muted-foreground">
                          {entry.status === "pending" ? "VID" : "N/A"}
                        </span>
                      )}
                      <span className="xl:hidden">{statusBadge(entry)}</span>
                    </div>

                    <div className="flex items-center gap-2 xl:hidden">
                      <span className="font-mono text-[16px] font-bold tabular-nums text-foreground">
                        {entry.total !== null ? `${entry.total}/100` : "Unscored"}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="size-4 text-muted-foreground" aria-hidden />
                      ) : (
                        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                      )}
                    </div>
                  </div>

                  {/* Project & Student */}
                  <div className="min-w-0">
                    <p className="font-heading text-[15px] font-bold text-foreground">
                      {entry.projectTitle}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] text-muted-foreground">
                      <span className="font-semibold text-foreground/85">
                        {entry.studentName}
                      </span>
                      <span className="font-mono text-[11px]">{entry.ref}</span>
                      <span className="text-[11px] xl:hidden">{entry.domain}</span>
                    </div>
                  </div>

                  {/* Domain (desktop) */}
                  <div className="hidden text-[12px] text-muted-foreground xl:block">
                    {entry.domain}
                  </div>

                  {/* Category scores (desktop) */}
                  <div className="hidden xl:block">
                    {entry.scores ? (
                      <div className="grid grid-cols-5 text-center font-mono text-[12px] font-semibold tabular-nums text-foreground">
                        <span>{entry.scores.problem}</span>
                        <span>{entry.scores.ai}</span>
                        <span>{entry.scores.prototype}</span>
                        <span>{entry.scores.alignment}</span>
                        <span>{entry.scores.security}</span>
                      </div>
                    ) : (
                      <p className="text-center font-mono text-[11px] text-muted-foreground">
                        {entry.liveStatus}
                      </p>
                    )}
                  </div>

                  {/* Total score (desktop) */}
                  <div className="hidden text-right xl:block">
                    {entry.total !== null ? (
                      <span className="font-mono text-[16px] font-bold tabular-nums text-foreground">
                        {entry.total}
                        <span className="text-[11px] font-medium text-muted-foreground">
                          /100
                        </span>
                      </span>
                    ) : (
                      <span className="font-mono text-[12px] font-semibold text-muted-foreground">
                        {entry.status === "pending" ? "Unscored" : "N/A"}
                      </span>
                    )}
                  </div>

                  {/* Status badge (desktop) */}
                  <div className="hidden xl:flex xl:justify-start">
                    {statusBadge(entry)}
                  </div>

                  {/* Toggle chevron (desktop) */}
                  <div className="hidden xl:flex xl:justify-end">
                    {isOpen ? (
                      <ChevronUp className="size-4 text-muted-foreground" aria-hidden />
                    ) : (
                      <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                    )}
                  </div>
                </button>

                {/* Expanded details */}
                {isOpen && (
                  <div className="space-y-4 border-t border-border/70 bg-surface-nested px-4 py-5 sm:px-5">
                    {/* Plain-English summary & buttons */}
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="max-w-3xl space-y-1.5">
                        <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          {entry.status === "verified" ? (
                            <ShieldCheck className="size-3.5 text-success" aria-hidden />
                          ) : (
                            <Clock className="size-3.5 text-warning-text" aria-hidden />
                          )}
                          <span>What This Project Does</span>
                          <span className="rounded-[2px] border border-border bg-card px-2 py-0.5 font-mono text-[10px] tracking-normal text-foreground normal-case">
                            Checked via: {entry.checkedHow}
                          </span>
                        </p>
                        <p className="text-[14px] leading-relaxed text-foreground">
                          {entry.summary}
                        </p>
                      </div>

                      {(entry.demoUrl || entry.repoUrl) && (
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {entry.demoUrl && (
                            <Button asChild variant="outline" size="sm">
                              <a
                                href={entry.demoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink
                                  className="size-3.5"
                                  data-icon="inline-start"
                                  aria-hidden
                                />
                                {entry.demoUrl.includes("drive.google.com") ||
                                entry.demoUrl.includes("awesomescreenshot.com")
                                  ? "Watch Video"
                                  : "Open App"}
                              </a>
                            </Button>
                          )}
                          {entry.repoUrl && (
                            <Button asChild variant="ghost" size="sm">
                              <a
                                href={entry.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <GitBranch
                                  className="size-3.5"
                                  data-icon="inline-start"
                                  aria-hidden
                                />
                                View Code
                              </a>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    <ScoreBars entry={entry} />

                    {/* Plain-English Worked vs Improvements */}
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-[4px] border border-success/25 bg-card p-4">
                        <p className="flex items-center gap-1.5 text-[12px] font-bold text-foreground">
                          <Check className="size-3.5 text-success" strokeWidth={2.5} aria-hidden />
                          What Worked Well
                        </p>
                        <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-foreground/90">
                          {entry.worked.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span
                                className="mt-2 size-1.5 shrink-0 rounded-full bg-success"
                                aria-hidden
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-[4px] border border-warning/30 bg-card p-4">
                        <p className="flex items-center gap-1.5 text-[12px] font-bold text-foreground">
                          <AlertCircle className="size-3.5 text-warning-text" aria-hidden />
                          Why Points Were Deducted / What To Improve
                        </p>
                        <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-foreground/90">
                          {entry.improvements.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span
                                className="mt-2 size-1.5 shrink-0 rounded-full bg-warning-text"
                                aria-hidden
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Optional developer/judge technical evidence */}
                    <details className="rounded-[4px] border border-border bg-card">
                      <summary className="flex items-center gap-2 px-3.5 py-2.5 text-[12px] font-semibold text-muted-foreground hover:text-foreground">
                        <Code2 className="size-3.5" aria-hidden />
                        Technical verification details (for judges &amp; developers)
                      </summary>
                      <p className="border-t border-border px-3.5 py-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                        {entry.reviewNote}
                      </p>
                    </details>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Legend footer */}
      <div className="border-t border-border bg-surface-nested px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
        <span className="font-mono font-semibold text-foreground">Columns:</span>{" "}
        P = Problem (/20) · AI = AI Features (/25) · IM = Working App (/25) · AL = Originality (/15) · SH = Honesty &amp; Safety (/15).
        Click any project to read plain-English feedback. Student emails are kept private.
      </div>
    </div>
  );
}
