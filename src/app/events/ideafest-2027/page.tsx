import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Rocket,
  Users,
  Wallet,
} from "lucide-react";
import { IdeafestRegistrationClient } from "@/components/ideafest/ideafest-registration-client";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IDEAFEST, IDEAFEST_EVALUATION } from "@/lib/config";
import { getIdeafestSettings } from "@/lib/db/ideafest";

export const metadata: Metadata = {
  title: IDEAFEST.title,
  description: IDEAFEST.shortDescription,
};

async function IdeafestFormLoader() {
  const settings = await getIdeafestSettings();
  return (
    <IdeafestRegistrationClient
      registrationOpen={settings.registrationOpen}
      paymentInstructions={settings.paymentInstructions}
    />
  );
}

export default function IdeafestPage() {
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
                {IDEAFEST.department} · {IDEAFEST.organizer}
              </span>
              <Badge variant="default" className="gap-1">
                <Rocket className="size-3" aria-hidden />
                {IDEAFEST.statusLabel}
              </Badge>
            </div>

            <h1 className="mt-3 text-[30px] leading-tight font-bold text-foreground sm:text-[42px]">
              {IDEAFEST.title}
            </h1>
            <p className="mt-1 text-[16px] font-semibold text-primary-text sm:text-[18px]">
              {IDEAFEST.tagline}
            </p>
            <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
              {IDEAFEST.fullDescription}
            </p>

            <dl className="mt-7 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: "Date", value: IDEAFEST.date, icon: CalendarDays },
                { label: "Time", value: IDEAFEST.time, icon: Clock },
                { label: "Venue", value: IDEAFEST.venue, icon: MapPin },
                { label: "Team Size", value: IDEAFEST.teamSize, icon: Users },
                { label: "Fee", value: IDEAFEST.feeLabel, icon: Wallet },
              ].map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-[4px] border border-border bg-card p-3"
                >
                  <dt className="flex items-center gap-1.5">
                    <Icon className="size-3.5 text-info" aria-hidden />
                    <span className="panel-label">{label}</span>
                  </dt>
                  <dd className="mt-1 text-[13px] font-bold text-foreground">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Highlights, Rubric & Awards */}
        <section className="mx-auto w-[95%] 2xl:max-w-[1440px] py-10">
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Highlights */}
            <div className="rounded-[4px] border border-border bg-card p-5">
              <p className="panel-label">Key Highlights</p>
              <ul className="mt-4 space-y-2.5 text-[13px]">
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

            {/* Evaluation Criteria */}
            <div className="overflow-x-auto rounded-[4px] border border-border bg-card p-5">
              <p className="panel-label">Evaluation Criteria (100 Marks)</p>
              <table className="mt-4 w-full text-[13px]">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="pb-2 font-semibold text-muted-foreground">
                      Criteria
                    </th>
                    <th className="pb-2 text-right font-semibold text-muted-foreground">
                      Marks
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {IDEAFEST_EVALUATION.map((row) => (
                    <tr key={row.criteria}>
                      <td className="py-2 text-foreground">{row.criteria}</td>
                      <td className="py-2 text-right font-mono font-semibold text-foreground">
                        {row.marks}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-border font-bold">
                    <td className="pt-2.5 text-foreground">Total</td>
                    <td className="pt-2.5 text-right font-mono text-primary-text">
                      100
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Awards */}
            <div className="flex flex-col justify-between rounded-[4px] border border-border bg-card p-5">
              <div>
                <p className="panel-label flex items-center gap-1.5">
                  <Award className="size-3.5 text-info" aria-hidden />
                  Awards and Recognition
                </p>
                <ul className="mt-4 space-y-3 text-[13px]">
                  {IDEAFEST.awards.map((award) => (
                    <li
                      key={award.position}
                      className="rounded-[4px] border border-border bg-surface-nested p-3"
                    >
                      <p className="font-bold text-foreground">
                        {award.position}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {award.prize}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-4 border-t border-border pt-3 text-[12px] font-semibold italic text-primary-text">
                &ldquo;{IDEAFEST.closingLine}&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Team Registration & Status Checker */}
        <section
          id="register"
          className="scroll-mt-16 border-t border-border bg-hero-surface py-10 sm:py-12"
        >
          <div className="mx-auto w-[95%] 2xl:max-w-[1440px]">
            <div className="mb-6">
              <span className="panel-label">Team Registration</span>
              <h2 className="mt-1.5 text-[24px] font-bold text-foreground sm:text-[28px]">
                Register Your Team for {IDEAFEST.title}
              </h2>
              <p className="mt-1 text-[14px] text-muted-foreground">
                Open to {IDEAFEST.participation}. Teams of {IDEAFEST.teamSize}.{" "}
                Registration fee: {IDEAFEST.feeLabel}.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="space-y-4">
                  <Skeleton className="h-28 rounded-[4px]" />
                  <Skeleton className="h-96 rounded-[4px]" />
                </div>
              }
            >
              <IdeafestFormLoader />
            </Suspense>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
