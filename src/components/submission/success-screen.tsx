"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Home, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SEGMENTS, type SegmentId } from "@/lib/config";

export interface Receipt {
  referenceId: string;
  submittedAt: string;
  studentName: string;
  email: string;
  studentId: string;
  itemCount: number;
}

export function SuccessScreen({
  segmentId,
  receipt,
  onSubmitAnother,
}: {
  segmentId: SegmentId;
  receipt: Receipt;
  onSubmitAnother: () => void;
}) {
  const segment = SEGMENTS[segmentId];
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so screen-reader users hear it immediately.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(receipt.referenceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy automatically. Please select and copy the ID.");
    }
  }

  const rows: [string, string][] = [
    ["Segment", segment.title],
    ["Participant", receipt.studentName],
    ["Email", receipt.email],
    ["Student ID", receipt.studentId],
    [
      segmentId === 2 ? "Prompts & images" : "Iterations",
      String(receipt.itemCount),
    ],
    ["Submitted", new Date(receipt.submittedAt).toLocaleString()],
  ];

  return (
    <section
      aria-labelledby="success-heading"
      className="overflow-hidden rounded-[6px] border border-border bg-card shadow-lift"
    >
      <div className="relative isolate px-6 pt-10 pb-8 text-center sm:px-10">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-success/15 to-transparent"
        />
        <span className="mx-auto flex size-14 items-center justify-center rounded-[4px] bg-success text-success-foreground">
          <Check className="size-7" strokeWidth={3} aria-hidden />
        </span>
        <h2
          ref={headingRef}
          id="success-heading"
          tabIndex={-1}
          className="mt-5 text-[24px] font-bold text-balance outline-none"
        >
          Submission received
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
          Thank you, {receipt.studentName.split(" ")[0]}. Your {segment.name}{" "}
          entry has been recorded. Keep your reference ID safe.
        </p>

        <div className="mx-auto mt-6 max-w-md rounded-[4px] border border-border bg-surface-nested p-5">
          <p className="panel-label">Your reference ID</p>
          <p
            className="mt-2 font-mono text-2xl font-semibold tracking-wider break-all select-all sm:text-3xl"
            data-testid="reference-id"
          >
            {receipt.referenceId}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={copy}
          >
            {copied ? (
              <Check data-icon="inline-start" aria-hidden />
            ) : (
              <Copy data-icon="inline-start" aria-hidden />
            )}
            {copied ? "Copied" : "Copy ID"}
          </Button>
        </div>
      </div>

      <dl className="mx-6 mb-8 divide-y divide-border rounded-[4px] border border-border bg-surface-nested sm:mx-10">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-all sm:text-right">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-3 border-t bg-muted/40 px-6 py-5 sm:flex-row sm:justify-center sm:px-10">
        <Button asChild variant="brand" size="lg">
          <Link href="/">
            <Home data-icon="inline-start" aria-hidden />
            Back to home
          </Link>
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onSubmitAnother}>
          <RotateCcw data-icon="inline-start" aria-hidden />
          Submit another entry
        </Button>
      </div>
    </section>
  );
}
