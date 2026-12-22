import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ImageIcon,
  Layers,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SubmissionForm } from "@/components/submission/submission-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  IMAGE_RULES,
  SEGMENTS,
  SUBMISSIONS_OPEN,
  type SegmentId,
} from "@/lib/config";
import { Suspense } from "react";

const ITERATION_STEPS = [
  "Initial Prompt + Image",
  "First Modification + Image",
  "Second Modification + Image",
];

function IterationCallout() {
  return (
    <aside
      aria-labelledby="iteration-callout"
      className="mt-6 rounded-[4px] border border-border bg-surface-nested p-4 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-info">
          <Layers className="size-4" aria-hidden />
        </span>
        <div>
          <h2 id="iteration-callout" className="text-[14px] font-bold text-foreground">
            Show at least three iterations
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Participants demonstrated at least three changes or iterations in
            their image creation process. The first three steps below were
            mandatory.
          </p>
        </div>
      </div>

      <ol className="mt-4 grid gap-2 sm:grid-cols-3">
        {ITERATION_STEPS.map((step, index) => (
          <li
            key={step}
            className="flex items-center gap-2.5 rounded-[4px] border border-border bg-card px-3 py-2 text-[12px] font-semibold text-foreground"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-[2px] bg-info/15 font-mono text-[11px] font-semibold text-info">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </aside>
  );
}

function FormSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Loading the submission form"
    >
      <Skeleton className="h-56 rounded-[4px]" />
      <Skeleton className="h-44 rounded-[4px]" />
      <Skeleton className="h-96 rounded-[4px]" />
    </div>
  );
}

export function SubmitPage({ segmentId }: { segmentId: SegmentId }) {
  const segment = SEGMENTS[segmentId];

  return (
    <>
      <SiteHeader>
        <Button asChild variant="ghost" size="sm">
          <Link href="/events">
            <ArrowLeft className="size-3.5" data-icon="inline-start" aria-hidden />
            Back to Events
          </Link>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        <div className="relative overflow-hidden border-b border-border bg-hero-surface">
          <div
            aria-hidden
            className="bg-grid mask-fade pointer-events-none absolute inset-0 opacity-75"
          />
          <div className="relative mx-auto w-[95%] 2xl:max-w-[1440px] py-10 sm:py-12">
            <div className="flex flex-wrap items-center gap-2">
              <span className="panel-label">AI Marathon Hackathon</span>
              <Badge variant="secondary">{segment.name}</Badge>
              {!SUBMISSIONS_OPEN && (
                <Badge variant="warning" className="gap-1">
                  <Lock className="size-3" aria-hidden />
                  Submission Closed
                </Badge>
              )}
            </div>

            <h1 className="mt-3 text-[26px] leading-tight font-bold text-foreground sm:text-[32px]">
              {segment.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              {segment.description}
            </p>

            {SUBMISSIONS_OPEN && (
              <>
                <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                  {segment.formIntro}
                </p>

                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
                  <li className="flex items-center gap-1.5">
                    <ImageIcon className="size-3.5 text-info" aria-hidden />
                    {IMAGE_RULES.label}, up to {IMAGE_RULES.maxLabel} each
                  </li>
                  <li className="flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-info" aria-hidden />
                    Fields marked{" "}
                    <span className="font-semibold text-destructive">*</span> are
                    required
                  </li>
                  <li className="flex items-center gap-1.5">
                    <ArrowRight className="size-3.5 text-info" aria-hidden />
                    You&apos;ll get a reference ID on submit
                  </li>
                </ul>
              </>
            )}

            {segmentId === 3 && <IterationCallout />}
          </div>
        </div>

        <div className="mx-auto w-[95%] 2xl:max-w-[1440px] py-8 sm:py-10">
          {!SUBMISSIONS_OPEN ? (
            <div className="space-y-5">
              <Alert variant="warning">
                <Lock className="size-4" aria-hidden />
                <AlertTitle>Submissions Are Closed</AlertTitle>
                <AlertDescription>
                  The AI Marathon hackathon hosted by Indus University AI
                  Computing Society has concluded, and new entries for{" "}
                  <strong>{segment.title}</strong> are no longer accepted.
                </AlertDescription>
              </Alert>

              <div className="flex flex-col justify-between gap-4 rounded-[4px] border border-border bg-card p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="panel-label">Submission Status</p>
                  <p className="mt-1 text-[14px] font-semibold text-foreground">
                    Entries for this segment have been locked.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="outline" size="lg">
                    <Link href="/events">
                      <ArrowLeft
                        className="size-3.5"
                        data-icon="inline-start"
                        aria-hidden
                      />
                      View Events
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    disabled
                    aria-disabled="true"
                    className="cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70"
                  >
                    <Lock
                      className="size-3.5"
                      data-icon="inline-start"
                      aria-hidden
                    />
                    Submission Closed
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <Suspense fallback={<FormSkeleton />}>
              <SubmissionForm segmentId={segmentId} />
            </Suspense>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
