import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ImageIcon,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SubmissionForm } from "@/components/submission/submission-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IMAGE_RULES, SEGMENTS, type SegmentId } from "@/lib/config";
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
      className="mt-8 rounded-2xl border border-primary/20 bg-accent/60 p-5 sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-md shadow-primary/25">
          <Layers className="size-5" aria-hidden />
        </span>
        <div>
          <h2 id="iteration-callout" className="text-base font-semibold">
            Show at least three iterations
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            You&apos;re expected to demonstrate at least three changes or
            iterations in your image creation process. The first three steps below
            are mandatory, and you can add as many extra iterations as you like.
          </p>
        </div>
      </div>

      <ol className="mt-5 grid gap-2.5 sm:grid-cols-3">
        {ITERATION_STEPS.map((step, index) => (
          <li
            key={step}
            className="flex items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 text-sm font-medium ring-1 ring-foreground/8"
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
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
    <div className="space-y-6" aria-busy="true" aria-label="Loading the submission form">
      <Skeleton className="h-72 rounded-3xl" />
      <Skeleton className="h-60 rounded-3xl" />
      <Skeleton className="h-[34rem] rounded-3xl" />
    </div>
  );
}

export function SubmitPage({ segmentId }: { segmentId: SegmentId }) {
  const segment = SEGMENTS[segmentId];

  return (
    <>
      <SiteHeader>
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft data-icon="inline-start" aria-hidden />
            All segments
          </Link>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        <div className="relative isolate overflow-hidden border-b border-border/60">
          <div
            aria-hidden
            className="bg-grid mask-fade absolute inset-0 -z-10 opacity-60"
          />
          <div
            aria-hidden
            className="absolute -top-24 right-[10%] -z-10 size-72 rounded-full bg-brand-from/15 blur-3xl"
          />
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
            <Badge variant="secondary" className="h-6 px-2.5">
              {segment.name}
            </Badge>
            <h1 className="mt-4 text-3xl leading-tight font-semibold text-balance sm:text-5xl">
              {segment.title}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {segment.description}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {segment.formIntro}
            </p>

            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ImageIcon className="size-4 text-primary" aria-hidden />
                {IMAGE_RULES.label}, up to {IMAGE_RULES.maxLabel} each
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Fields marked <span className="font-semibold text-destructive">*</span> are required
              </li>
              <li className="flex items-center gap-2">
                <ArrowRight className="size-4 text-primary" aria-hidden />
                You&apos;ll get a reference ID on submit
              </li>
            </ul>

            {segmentId === 3 && <IterationCallout />}
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
          <Suspense fallback={<FormSkeleton />}>
            <SubmissionForm segmentId={segmentId} />
          </Suspense>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
