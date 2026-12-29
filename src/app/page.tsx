import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import { EventsTabs } from "@/components/site/events-tabs";
import { IdeafestPopup } from "@/components/site/ideafest-popup";
import { LogoMark } from "@/components/site/logo";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SOCIETY } from "@/lib/config";
import { getIdeafestSettings } from "@/lib/db/ideafest";

async function IdeafestPopupLoader() {
  const settings = await getIdeafestSettings().catch(() => null);
  const enabled = Boolean(
    settings ? settings.popupEnabled && settings.registrationOpen : true,
  );
  return <IdeafestPopup enabled={enabled} />;
}

const FOCUS_AREAS = [
  {
    label: "TRACK 01",
    icon: Trophy,
    title: "AI Hackathons",
    body: "Structured campus competitions where students tackle real-world creative and engineering problems under pressure.",
  },
  {
    label: "TRACK 02",
    icon: Terminal,
    title: "Prompt Engineering",
    body: "Practical sessions exploring reasoning patterns, structured prompting, and precision control over generative AI tools.",
  },
  {
    label: "TRACK 03",
    icon: Sparkles,
    title: "Generative AI Labs",
    body: "Hands-on experimentation with AI image creation, iterative refinement, multimodal workflows, and design craft.",
  },
  {
    label: "TRACK 04",
    icon: Code2,
    title: "Tech Workshops & Talks",
    body: "Student-led seminars, coding labs, and mentorship circles connecting builders across Indus University.",
  },
];

const OVERVIEW_STATS = [
  { label: "INSTITUTION", value: "Indus University", icon: Building2 },
  { label: "FLAGSHIP EVENT", value: "AI Marathon (2 Tracks)", icon: Trophy },
  { label: "CORE FOCUS", value: "AI & Tech Events", icon: Cpu },
  { label: "COMMUNITY", value: "Student-Led Society", icon: Users },
];

export default function Home() {
  return (
    <>
      <SiteHeader>
        <Button asChild variant="brand" size="sm">
          <Link href="/events">
            Explore Events
            <ArrowRight className="size-3.5" data-icon="inline-start" aria-hidden />
          </Link>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border bg-hero-surface">
          <div
            aria-hidden
            className="bg-grid mask-fade pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 left-1/2 h-px w-full max-w-4xl -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/70 to-transparent"
          />

          <div className="relative mx-auto grid w-[95%] 2xl:max-w-[1440px] items-center gap-8 py-14 sm:py-20 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-border bg-card px-2.5 py-1">
                <span className="size-2 rounded-full bg-primary" aria-hidden />
                <span className="panel-label text-foreground/90">
                  {SOCIETY.university} · {SOCIETY.fullName}
                </span>
              </div>

              <h1 className="mt-5 text-[32px] leading-[1.12] font-bold tracking-tight text-balance text-foreground sm:text-[46px]">
                Building AI &amp; Tech Events at{" "}
                <span className="text-primary">Indus University</span>
              </h1>

              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-pretty text-muted-foreground sm:text-[16px]">
                Welcome to {SOCIETY.name}, the official student-led society
                where our team organizes AI hackathons, prompt engineering
                challenges, creative AI labs, and technology events for the
                Indus University community.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <Button asChild variant="brand" size="xl" className="w-full sm:w-auto">
                  <Link href="#events">
                    Browse Events
                    <ArrowRight
                      className="size-4"
                      data-icon="inline-end"
                      aria-hidden
                    />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="xl" className="w-full sm:w-auto">
                  <Link href="#about">About the Society</Link>
                </Button>
              </div>
            </div>

            {/* Precision workspace identity panel */}
            <aside className="rounded-[6px] border border-border bg-card shadow-soft">
              <div className="flex items-center justify-between border-b border-border bg-surface-nested px-4 py-2">
                <span className="panel-label">Society Profile</span>
                <span className="font-mono text-[10px] text-success">ACTIVE</span>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3.5">
                  <LogoMark className="size-12" />
                  <div>
                    <p className="text-[16px] font-bold text-foreground">
                      {SOCIETY.name}
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      {SOCIETY.university}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Organization</dt>
                    <dd className="font-semibold text-foreground">
                      AI Computing Society
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Upcoming Event</dt>
                    <dd>
                      <Badge variant="default">IDEAFEST 2027</Badge>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Completed Events</dt>
                    <dd className="font-mono text-foreground">
                      Hackverse, AI Marathon
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd className="font-mono text-info">Open</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </section>

        {/* Compact overview strip */}
        <section
          aria-label="Society overview"
          className="border-b border-border bg-card"
        >
          <dl className="mx-auto grid w-[95%] 2xl:max-w-[1440px] grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
            {OVERVIEW_STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="px-4 py-4 sm:px-6">
                <dt className="flex items-center gap-1.5">
                  <Icon className="size-3.5 text-info" aria-hidden />
                  <span className="panel-label">{label}</span>
                </dt>
                <dd className="mt-1.5 text-[14px] font-bold text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Events Tabs Section */}
        <section
          id="events"
          aria-labelledby="events-heading"
          className="mx-auto w-[95%] 2xl:max-w-[1440px] scroll-mt-16 py-14 sm:py-16"
        >
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="panel-label flex items-center gap-1.5">
                <Layers className="size-3 text-primary" aria-hidden />
                Event Directory
              </span>
              <h2
                id="events-heading"
                className="mt-2 text-[24px] font-bold text-foreground sm:text-[28px]"
              >
                Events &amp; Hackathons
              </h2>
              <p className="mt-1 text-[14px] text-muted-foreground">
                Browse events organized by {SOCIETY.fullName}. Check{" "}
                <strong className="font-semibold text-foreground">
                  Upcoming
                </strong>{" "}
                for IDEAFEST 2027 registration, or switch tabs for Hackverse and
                AI Marathon.
              </p>
            </div>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-fit">
              <Link href="/events">
                All Events Page
                <ArrowRight
                  className="size-3.5"
                  data-icon="inline-end"
                  aria-hidden
                />
              </Link>
            </Button>
          </div>

          <EventsTabs defaultTab="upcoming" showPageLink />
        </section>

        {/* About / What We Do */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-16 border-t border-border bg-hero-surface"
        >
          <div className="mx-auto w-[95%] 2xl:max-w-[1440px] py-14 sm:py-16">
            <div className="max-w-2xl">
              <span className="panel-label">About {SOCIETY.name}</span>
              <h2
                id="about-heading"
                className="mt-2 text-[24px] font-bold text-foreground sm:text-[28px]"
              >
                What Our Society Organizes
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                Founded at {SOCIETY.university}, the {SOCIETY.fullName} brings
                together students passionate about artificial intelligence,
                prompt engineering, software craft, and modern technology
                through practical, hands-on events.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FOCUS_AREAS.map(({ label, icon: Icon, title, body }) => (
                <article
                  key={title}
                  className="flex flex-col rounded-[4px] border border-border bg-card p-5 transition-colors duration-100 hover:border-info/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-muted-foreground">
                      {label}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-bold text-foreground">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <Suspense fallback={null}>
        <IdeafestPopupLoader />
      </Suspense>
    </>
  );
}
