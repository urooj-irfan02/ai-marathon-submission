"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Rocket,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IDEAFEST } from "@/lib/config";

const DISMISS_KEY = "ideafest-2027-popup-dismissed";

export function IdeafestPopup({ enabled }: { enabled: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // Show popup if sessionStorage is unavailable.
    }
    const timer = setTimeout(() => setOpen(true), 250);
    return () => clearTimeout(timer);
  }, [enabled]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
  }

  if (!enabled || !open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ideafest-popup-title"
    >
      <button
        type="button"
        aria-label="Close popup"
        onClick={dismiss}
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[6px] border border-border bg-card shadow-modal">
        {/* Top crimson accent strip */}
        <div className="sticky top-0 z-10 h-1 w-full bg-primary" aria-hidden />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="absolute top-3.5 right-3.5 z-10 flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-muted-foreground transition-colors duration-100 hover:bg-surface-floating hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge variant="default" className="gap-1">
              <Rocket className="size-3" aria-hidden />
              Registration Open
            </Badge>
            <Badge variant="info">1 January 2027</Badge>
          </div>

          <h2
            id="ideafest-popup-title"
            className="mt-4 text-[24px] leading-tight font-bold text-foreground sm:text-[26px]"
          >
            {IDEAFEST.title} Registration is Open
          </h2>
          <p className="mt-1 text-[13px] font-semibold text-primary-text">
            {IDEAFEST.tagline}
          </p>

          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            Showcase your completed project or working prototype before faculty
            evaluators at Indus University. Align your solution with real-world
            impact and the UN SDGs to compete for cash prizes, shields, and
            certificates.
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-2 rounded-[4px] border border-border bg-surface-nested p-3 text-[12px]">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-3.5 shrink-0 text-info" aria-hidden />
              <span className="truncate font-semibold text-foreground">
                Fri, 1 Jan 2027
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="size-3.5 shrink-0 text-info" aria-hidden />
              <span className="truncate font-semibold text-foreground">
                2 to 4 Members
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Wallet className="size-3.5 shrink-0 text-info" aria-hidden />
              <span className="truncate font-semibold text-foreground">
                PKR 500 / Group
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-3.5 shrink-0 text-info" aria-hidden />
              <span className="truncate font-semibold text-foreground">
                Univ. Auditorium
              </span>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Button asChild variant="brand" size="xl" className="flex-1">
              <Link href="/events/ideafest-2027#register" onClick={dismiss}>
                Register Your Team
                <ArrowRight
                  className="size-4"
                  data-icon="inline-end"
                  aria-hidden
                />
              </Link>
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link href="/events/ideafest-2027" onClick={dismiss}>
                Event Details
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
