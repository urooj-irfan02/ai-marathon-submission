import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ImagePlus,
  Layers,
  PenLine,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COMPETITION, IMAGE_RULES, SEGMENTS, type SegmentId } from "@/lib/config";
import { cn } from "@/lib/utils";

const SEGMENT_DETAILS: Record<
  SegmentId,
  { icon: typeof PenLine; highlight: string; includes: string[] }
> = {
  2: {
    icon: PenLine,
    highlight: "Judged primarily on prompt quality",
    includes: [
      "Your scenario",
      "A prompt and the image it generated",
      "As many prompt & image pairs as you like",
    ],
  },
  3: {
    icon: Layers,
    highlight: "Minimum of three creative iterations",
    includes: [
      "Your scenario",
      "Initial prompt + image",
      "First and second modification, each with a new image",
      "Add further iterations whenever you want",
    ],
  },
};

const STEPS = [
  {
    icon: WandSparkles,
    title: "Create",
    body: "Work through your scenario in your favourite AI image tool and keep your prompts and results.",
  },
  {
    icon: ImagePlus,
    title: "Submit",
    body: "Fill in your details, paste your prompts and upload each generated image.",
  },
  {
    icon: BadgeCheck,
    title: "Confirm",
    body: "Receive a unique reference ID the moment your entry is safely recorded.",
  },
];

function SegmentCard({ id }: { id: SegmentId }) {
  const segment = SEGMENTS[id];
  const { icon: Icon, highlight, includes } = SEGMENT_DETAILS[id];

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl bg-card p-6 shadow-soft ring-1 ring-foreground/8 transition duration-300 sm:p-8",
        "hover:-translate-y-1 hover:shadow-lift hover:ring-primary/25",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-brand-gradient opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.16]"
      />

      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-md shadow-primary/30">
          <Icon className="size-6" aria-hidden />
        </span>
        <Badge variant="secondary" className="h-6 px-2.5">
          {segment.name}
        </Badge>
      </div>

      <h3 className="mt-6 text-2xl font-semibold text-balance">{segment.title}</h3>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        {segment.description}
      </p>

      <p className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
        <Sparkles className="size-3.5" aria-hidden />
        {highlight}
      </p>

      <ul className="mt-6 mb-8 space-y-2.5 text-sm">
        {includes.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
              <Check className="size-3.5" strokeWidth={3} aria-hidden />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <Button asChild variant="brand" size="xl" className="mt-auto w-full">
        <Link href={segment.href}>
          {segment.cta}
          <ArrowRight
            className="transition-transform duration-200 group-hover:translate-x-1"
            data-icon="inline-end"
            aria-hidden
          />
        </Link>
      </Button>
    </article>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader>
        <Button asChild variant="ghost" size="sm">
          <Link href="#segments">Choose a segment</Link>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden
            className="bg-grid mask-fade absolute inset-0 -z-10 opacity-70"
          />
          <div
            aria-hidden
            className="absolute top-[-8rem] left-[8%] -z-10 size-80 animate-float rounded-full bg-brand-from/20 blur-3xl motion-reduce:animate-none"
          />
          <div
            aria-hidden
            className="absolute top-[-4rem] right-[6%] -z-10 size-96 animate-float rounded-full bg-brand-accent/25 blur-3xl [animation-delay:-3s] motion-reduce:animate-none"
          />

          <div className="mx-auto flex max-w-4xl flex-col items-center px-4 pt-16 pb-16 text-center sm:px-6 sm:pt-24 sm:pb-20">
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-sm font-medium text-accent-foreground shadow-xs backdrop-blur motion-reduce:animate-none">
              <Sparkles className="size-4 text-primary" aria-hidden />
              {COMPETITION.title}
            </p>

            <h1 className="animate-rise mt-7 text-4xl leading-[1.08] font-semibold text-balance [animation-delay:80ms] sm:text-6xl motion-reduce:animate-none">
              Where sharp prompts become{" "}
              <span className="text-brand-gradient">striking images</span>
            </h1>

            <p className="animate-rise mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground [animation-delay:160ms] sm:text-xl motion-reduce:animate-none">
              Welcome to {COMPETITION.name}. Show how you think with AI, from the
              way you write prompts to the way you refine what comes back. Pick
              your segment and submit your entry.
            </p>

            <div className="animate-rise mt-9 flex flex-col items-center gap-3 [animation-delay:240ms] sm:flex-row motion-reduce:animate-none">
              <Button asChild variant="brand" size="xl">
                <Link href="#segments">
                  Choose your segment
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">
                {IMAGE_RULES.label} · up to {IMAGE_RULES.maxLabel} per image
              </p>
            </div>
          </div>
        </section>

        {/* Segments */}
        <section
          id="segments"
          aria-labelledby="segments-heading"
          className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6"
        >
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2
              id="segments-heading"
              className="text-3xl font-semibold text-balance sm:text-4xl"
            >
              Choose where you compete
            </h2>
            <p className="mt-3 text-muted-foreground">
              Each segment has its own submission form. Pick the one you&apos;re
              entering.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            <SegmentCard id={2} />
            <SegmentCard id={3} />
          </div>
        </section>

        {/* How it works */}
        <section
          aria-labelledby="how-heading"
          className="border-y border-border/60 bg-muted/50"
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <h2
              id="how-heading"
              className="text-center text-2xl font-semibold sm:text-3xl"
            >
              How submitting works
            </h2>

            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, body }, index) => (
                <li
                  key={title}
                  className="relative rounded-2xl bg-card p-6 ring-1 ring-foreground/8"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      Step {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
