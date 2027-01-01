import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  ClipboardCheck,
  ExternalLink,
  Medal,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import {
  CopyAnnouncementButton,
  HackverseResultsClient,
} from "@/components/hackverse/hackverse-results-client";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SOCIETY } from "@/lib/config";
import {
  HACKATHON_RUBRIC,
  HACKVERSE_RESULTS_META,
  VERIFIED_RESULTS,
} from "@/lib/hackverse-results";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "AI Hackathon Results · Hackverse",
  description: `Verified scoreboard, 100-point rubric, and live test notes for all ${HACKVERSE_RESULTS_META.totalEntries} Hackverse Segment 1 (AI Hackathon) submissions at ${SOCIETY.university}.`,
};

function PodiumCard({
  entry,
  place,
  featured = false,
}: {
  entry: (typeof VERIFIED_RESULTS)[number];
  place: 1 | 2 | 3;
  featured?: boolean;
}) {
  const Icon = place === 1 ? Trophy : place === 2 ? Medal : Award;
  return (
    <article
      className={cn(
        "flex flex-col rounded-[6px] border bg-card p-6 shadow-soft",
        featured
          ? "border-primary/60 ring-1 ring-primary/20 lg:-mt-4 lg:p-7"
          : "border-border",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-[4px]",
            featured
              ? "bg-primary text-primary-foreground"
              : "border border-info/40 bg-info/12 text-info",
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="text-right">
          <Badge variant={featured ? "default" : "info"}>{entry.badgeLabel}</Badge>
          <p className="mt-1.5 font-mono text-[24px] leading-none font-bold tabular-nums text-foreground">
            {entry.total}
            <span className="text-[12px] font-medium text-muted-foreground">/100</span>
          </p>
        </div>
      </div>

      <h3 className="mt-5 font-heading text-[21px] leading-tight font-bold text-foreground">
        {entry.projectTitle}
      </h3>
      <p className="mt-1 text-[13px] font-semibold text-foreground/85">
        {entry.studentName}
      </p>
      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
        {entry.ref} · {entry.domain}
      </p>
      <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
        {entry.summary}
      </p>

      {entry.highlights && (
        <ul className="mt-4 mb-6 space-y-2 border-t border-border pt-4 text-[13px]">
          {entry.highlights.map((item) => (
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
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {entry.demoUrl && (
          <Button
            asChild
            variant={featured ? "brand" : "outline"}
            size="lg"
            className="w-full"
          >
            <a href={entry.demoUrl} target="_blank" rel="noopener noreferrer">
              Open Live Project
              <ExternalLink className="size-3.5" data-icon="inline-end" aria-hidden />
            </a>
          </Button>
        )}
      </div>
    </article>
  );
}

export default function HackverseResultsPage() {
  const [first, second, third] = VERIFIED_RESULTS;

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
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border bg-hero-surface">
          <div
            aria-hidden
            className="bg-grid mask-fade pointer-events-none absolute inset-0 opacity-75"
          />
          <div className="relative mx-auto w-[95%] 2xl:max-w-[1440px] py-10 sm:py-14">
            <div className="flex flex-wrap items-center gap-2">
              <span className="panel-label">
                {SOCIETY.university} · {HACKVERSE_RESULTS_META.eventTitle}
              </span>
              <Badge variant="success" className="gap-1">
                <ShieldCheck className="size-3" aria-hidden />
                {HACKVERSE_RESULTS_META.statusLabel}
              </Badge>
              <Badge variant="secondary">
                {HACKVERSE_RESULTS_META.eventDate}
              </Badge>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <h1 className="font-heading text-[28px] leading-tight font-bold text-foreground sm:text-[38px]">
                  AI Hackathon Results &amp; Evaluation Breakdown
                </h1>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  Clear, fair scoring for all {HACKVERSE_RESULTS_META.totalEntries}{" "}
                  student submissions from Hackverse Segment 1. A live website link was
                  not required: every completed project was checked using its working app,
                  uploaded code, or demo video, and explained below in plain English.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <CopyAnnouncementButton />
                <Button asChild variant="brand" size="lg">
                  <a href="#scoreboard">
                    Full Scoreboard
                    <ClipboardCheck
                      className="size-4"
                      data-icon="inline-end"
                      aria-hidden
                    />
                  </a>
                </Button>
              </div>
            </div>

            {/* Stats strip */}
            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[4px] border border-border bg-card px-4 py-3">
                <dt className="panel-label">Total Entries</dt>
                <dd className="mt-1 font-mono text-[22px] font-bold tabular-nums text-foreground">
                  {HACKVERSE_RESULTS_META.totalEntries}
                </dd>
              </div>
              <div className="rounded-[4px] border border-border bg-card px-4 py-3">
                <dt className="panel-label">Scored &amp; Ranked</dt>
                <dd className="mt-1 font-mono text-[22px] font-bold tabular-nums text-foreground">
                  {HACKVERSE_RESULTS_META.verifiedCount}
                </dd>
              </div>
              <div className="rounded-[4px] border border-border bg-card px-4 py-3">
                <dt className="panel-label">Phase 1 Only</dt>
                <dd className="mt-1 font-mono text-[22px] font-bold tabular-nums text-warning-text">
                  {HACKVERSE_RESULTS_META.incompleteCount}
                </dd>
              </div>
              <div className="rounded-[4px] border border-border bg-card px-4 py-3">
                <dt className="panel-label">Scoring Scale</dt>
                <dd className="mt-1 font-mono text-[22px] font-bold tabular-nums text-foreground">
                  {HACKVERSE_RESULTS_META.maxScore} pts
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Tie-break & video-only notes */}
        <section className="mx-auto w-[95%] 2xl:max-w-[1440px] pt-8">
          <Alert
            variant="default"
            className="border-info/35 bg-info/8 *:[svg]:text-info"
          >
            <ShieldCheck className="size-4" aria-hidden />
            <AlertTitle>How Close Calls &amp; Videos Were Handled Fairly</AlertTitle>
            <AlertDescription className="space-y-1.5">
              <p>
                <strong>2nd vs 3rd place tie-break (both scored 92/100):</strong>{" "}
                <strong>Viva Boss Fight</strong> takes 2nd place over{" "}
                <strong>LifeLine ID</strong> because it opens publicly with no sign-in,
                includes downloadable code and automated tests, and had zero errors during
                testing. <strong>LifeLine ID</strong> earned a perfect 20/20 for its
                life-saving hospital idea and real medicine-conflict checks, losing a few
                points only because it had no downloadable code, slow AI responses, and
                one chat error.
              </p>
              <p>
                <strong>No live link required:</strong> Projects with complete working
                code (<strong>DawaCheck</strong> at <strong>88/100, #4</strong> and{" "}
                <strong>Rehmat Airline</strong> at <strong>57/100, #10</strong>) were not
                punished for missing a hosted backend link. Both Google Drive videos were
                watched completely: <strong>Meezan Bank Clone</strong> scored{" "}
                <strong>61/100 (#9)</strong> for working face-mesh login and money
                transfers, while <strong>Task Management</strong> scored{" "}
                <strong>41/100 (#15)</strong> because its assistant showed pre-written
                tips instead of real AI.
              </p>
            </AlertDescription>
          </Alert>
        </section>

        {/* Winners Podium */}
        <section className="mx-auto w-[95%] 2xl:max-w-[1440px] py-10 sm:py-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="panel-label">Code &amp; Live Verified Top 3</p>
              <h2 className="mt-1 font-heading text-[24px] font-bold text-foreground sm:text-[28px]">
                Final Winners Podium
              </h2>
            </div>
            <p className="text-[13px] text-muted-foreground">
              Ranked strictly on verified source code and live browser tests.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3 lg:items-start">
            <div className="order-2 lg:order-1">
              <PodiumCard entry={second} place={2} />
            </div>
            <div className="order-1 lg:order-2">
              <PodiumCard entry={first} place={1} featured />
            </div>
            <div className="order-3">
              <PodiumCard entry={third} place={3} />
            </div>
          </div>
        </section>

        {/* Rubric */}
        <section className="border-y border-border bg-surface-nested py-10 sm:py-12">
          <div className="mx-auto w-[95%] 2xl:max-w-[1440px]">
            <div className="max-w-2xl">
              <p className="panel-label">Evaluation Framework</p>
              <h2 className="mt-1 font-heading text-[24px] font-bold text-foreground sm:text-[28px]">
                How Submissions Were Scored (100 Points)
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                Scoring follows the Hackverse AI Hackathon rules: solve a real-world
                problem with real AI, keep Phase 2 aligned with the locked Phase 1
                statement, and ship something verifiable and safe.
              </p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {HACKATHON_RUBRIC.map((item) => (
                <article
                  key={item.key}
                  className="flex flex-col rounded-[4px] border border-border bg-card p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="panel-label">{item.shortLabel}</span>
                    <span className="rounded-[2px] bg-primary/12 px-2 py-0.5 font-mono text-[12px] font-bold tabular-nums text-primary-text">
                      {item.maxMarks} pts
                    </span>
                  </div>
                  <h3 className="mt-3 text-[14px] font-bold text-foreground">
                    {item.label}
                  </h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Full Scoreboard */}
        <section
          id="scoreboard"
          className="mx-auto w-[95%] 2xl:max-w-[1440px] scroll-mt-20 py-10 sm:py-12"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="panel-label">Complete Transparency</p>
              <h2 className="mt-1 font-heading text-[24px] font-bold text-foreground sm:text-[28px]">
                All {HACKVERSE_RESULTS_META.totalEntries} Submissions &amp; Verification Notes
              </h2>
            </div>
            <p className="text-[13px] text-muted-foreground">
              Click any row to read what the project does, what worked, and why points were deducted.
            </p>
          </div>

          <HackverseResultsClient />
        </section>

        {/* Fairness & Transparency Notes */}
        <section className="border-t border-border bg-surface-nested py-10">
          <div className="mx-auto w-[95%] 2xl:max-w-[1440px]">
            <div className="rounded-[6px] border border-border bg-card p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-success" aria-hidden />
                <p className="panel-label">Judging &amp; Fairness Notes</p>
              </div>
              <ul className="mt-4 grid gap-3 text-[13px] leading-relaxed text-muted-foreground md:grid-cols-2">
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-success"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span>
                    <strong className="text-foreground">Code over claims:</strong> Scores
                    reflect what was actually implemented in the uploaded ZIP, public
                    GitHub repo, and live backend health probes rather than written
                    summaries alone.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-success"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span>
                    <strong className="text-foreground">AI-assisted builders:</strong>{" "}
                    Multiple top entries used AI app builders or coding assistants
                    (ChatGPT Sites, Lovable, Google AI Studio). All entries were judged
                    consistently on live behavior, AI architecture, safety, and honesty.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-success"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span>
                    <strong className="text-foreground">Privacy protected:</strong> Student
                    email addresses are never displayed publicly on this page. Reference
                    IDs are shown so participants can verify their own entry.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-success"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span>
                    <strong className="text-foreground">Video-based grading:</strong> A
                    hosted live link was not required. Both Drive MP4 demos were downloaded
                    and inspected frame-by-frame alongside all uploaded ZIPs and repos, and
                    scored conservatively where source code was absent.
                  </span>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <Button asChild variant="outline" size="lg">
                  <Link href="/events">Back to Events</Link>
                </Button>
                <Button asChild variant="brand" size="lg">
                  <Link href="/events/ideafest-2027">
                    Explore Upcoming: IDEAFEST 2027
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
