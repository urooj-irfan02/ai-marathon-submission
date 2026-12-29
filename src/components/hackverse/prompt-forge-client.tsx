"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  LoaderCircle,
  Lock,
  Send,
  Terminal,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { submitPromptForgeAction } from "@/actions/hackverse";
import { Field } from "@/components/submission/form-field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  NSCT_RUBRIC,
  PROMPT_FORGE_PROGRAMS,
  PROMPT_FORGE_SEMESTERS,
  PROMPT_FORGE_WORD_TARGET,
  formatSemesterLabel,
  type PromptSlot,
} from "@/lib/config";
import { computeScenarioOverlap, countWords } from "@/lib/hackverse-validation";
import { cn } from "@/lib/utils";

export function PromptForgeClient({
  isOpen,
  activeSlot,
  scenarioTitle,
  scenarioText,
}: {
  isOpen: boolean;
  activeSlot: PromptSlot;
  scenarioTitle: string;
  scenarioText: string;
}) {
  const [studentName, setStudentName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [semester, setSemester] = useState<number>(1);
  const [program, setProgram] = useState<string>(PROMPT_FORGE_PROGRAMS[0]);
  const [promptText, setPromptText] = useState("");
  const [showRubric, setShowRubric] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    slot: number;
    wordCount: number;
    similarityPercent: number;
    similarityFlag: boolean;
    submittedAt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const wordCount = useMemo(() => countWords(promptText), [promptText]);
  const overlap = useMemo(
    () => computeScenarioOverlap(scenarioText, promptText),
    [scenarioText, promptText],
  );

  const wordBand =
    wordCount === 0
      ? "empty"
      : wordCount < PROMPT_FORGE_WORD_TARGET.min
        ? "under"
        : wordCount <= PROMPT_FORGE_WORD_TARGET.max
          ? "optimal"
          : "over";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const result = await submitPromptForgeAction({
        studentName,
        email,
        studentId,
        semester,
        program,
        promptText,
      });
      if (result.ok) {
        setReceipt(result.data);
        toast.success("Prompt submitted", {
          description: `Reference ID: ${result.data.referenceId}`,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error("Could not submit prompt", { description: result.message });
      }
    } catch {
      toast.error("Network error", {
        description: "Check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function copyRef() {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.referenceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Select and copy the Reference ID manually.");
    }
  }

  if (receipt) {
    return (
      <section className="rounded-[6px] border border-border bg-card p-6 text-center shadow-soft sm:p-8">
        <span className="mx-auto flex size-12 items-center justify-center rounded-[4px] bg-success text-success-foreground">
          <Check className="size-6" strokeWidth={3} aria-hidden />
        </span>
        <h2 className="mt-4 text-[22px] font-bold text-foreground">
          Prompt Recorded for Slot {receipt.slot}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
          Your NSCT-aligned engineering prompt has been saved with a snapshot of
          the active scenario.
        </p>

        <div className="mx-auto mt-6 max-w-sm rounded-[4px] border border-border bg-surface-nested p-5">
          <p className="panel-label">Your Reference ID</p>
          <p className="mt-2 font-mono text-[24px] font-bold tracking-wider text-foreground select-all">
            {receipt.referenceId}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={copyRef}
          >
            {copied ? (
              <Check className="size-3.5" data-icon="inline-start" aria-hidden />
            ) : (
              <Copy className="size-3.5" data-icon="inline-start" aria-hidden />
            )}
            {copied ? "Copied" : "Copy Reference ID"}
          </Button>
        </div>

        <dl className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-2 text-[12px]">
          <div className="rounded-[4px] border border-border bg-surface-nested p-3">
            <dt className="panel-label">Word Count</dt>
            <dd className="mt-1 font-mono text-[15px] font-bold text-foreground">
              {receipt.wordCount} words
            </dd>
          </div>
          <div className="rounded-[4px] border border-border bg-surface-nested p-3">
            <dt className="panel-label">Scenario Overlap</dt>
            <dd
              className={cn(
                "mt-1 font-mono text-[15px] font-bold",
                receipt.similarityFlag ? "text-warning-text" : "text-success-text",
              )}
            >
              {receipt.similarityPercent}%
            </dd>
          </div>
        </dl>

        <p className="mt-5 font-mono text-[11px] text-muted-foreground">
          Submitted at {new Date(receipt.submittedAt).toLocaleString()}
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {/* Live Slot Scenario Card */}
      <section className="rounded-[4px] border border-primary/40 bg-card shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-nested px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            <span className="panel-label text-foreground">
              Active Scenario: Slot {activeSlot} of 3
            </span>
          </div>
          <Badge variant={isOpen ? "success" : "warning"} className="gap-1">
            {isOpen ? (
              "Accepting Entries"
            ) : (
              <>
                <Lock className="size-3" aria-hidden />
                Closed
              </>
            )}
          </Badge>
        </div>

        <div className="p-5 sm:p-6">
          <h2 className="text-[19px] font-bold text-foreground">
            {scenarioTitle}
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed whitespace-pre-wrap text-foreground/90">
            {scenarioText}
          </p>
        </div>
      </section>

      {!isOpen ? (
        <Alert variant="warning">
          <Lock className="size-4" aria-hidden />
          <AlertTitle>Prompt Forge Submissions Are Currently Closed</AlertTitle>
          <AlertDescription>
            The organizer has not opened submissions for Slot {activeSlot} yet,
            or the slot has ended. Wait for the announcement and refresh this
            page.{" "}
            <Link href="/events" className="font-semibold text-foreground underline">
              Return to Events
            </Link>
          </AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Student Details */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-5 flex items-center gap-3 border-b border-border pb-4">
              <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
                <UserRound className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-foreground">
                  Participant Details
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  Open to 1st through 8th semester computing students. One
                  submission per email per slot.
                </p>
              </div>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="pf-name"
                label="Full name"
                required
                error={errors.studentName}
              >
                <Input
                  id="pf-name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Bilal Ahmed"
                  autoComplete="name"
                />
              </Field>

              <Field
                id="pf-email"
                label="Email address"
                required
                error={errors.email}
              >
                <Input
                  id="pf-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@indus.edu.pk"
                  autoComplete="email"
                />
              </Field>

              <Field
                id="pf-id"
                label="Student ID / registration number"
                required
                error={errors.studentId}
              >
                <Input
                  id="pf-id"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. 2023-SE-042"
                />
              </Field>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field
                  id="pf-semester"
                  label="Semester"
                  required
                  error={errors.semester}
                >
                  <select
                    id="pf-semester"
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
                  >
                    {PROMPT_FORGE_SEMESTERS.map((sem) => (
                      <option key={sem} value={sem}>
                        {formatSemesterLabel(sem)}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id="pf-program"
                  label="Program"
                  required
                  error={errors.program}
                >
                  <select
                    id="pf-program"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
                  >
                    {PROMPT_FORGE_PROGRAMS.map((prog) => (
                      <option key={prog} value={prog}>
                        {prog}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          </section>

          {/* Collapsible NSCT C1 to C5 Rubric */}
          <section className="rounded-[4px] border border-border bg-card">
            <button
              type="button"
              onClick={() => setShowRubric((prev) => !prev)}
              aria-expanded={showRubric}
              className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors duration-100 hover:bg-surface-nested"
            >
              <div className="flex items-center gap-2.5">
                <BookOpenCheck className="size-4 text-info" aria-hidden />
                <span className="text-[14px] font-bold text-foreground">
                  NSCT Part B Evaluation Rubric (C1 to C5, 100 Marks)
                </span>
              </div>
              {showRubric ? (
                <ChevronUp className="size-4 text-muted-foreground" aria-hidden />
              ) : (
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              )}
            </button>

            {showRubric && (
              <div className="border-t border-border bg-surface-nested p-4 sm:p-5">
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {NSCT_RUBRIC.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-[4px] border border-border bg-card p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-primary-text">
                          {item.code}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {item.marks} pts
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[13px] font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[12px] text-muted-foreground">
                  Rules: Do not copy more than 50% of the scenario text verbatim,
                  avoid listing buzzwords without trade-offs, and do not include
                  notes addressed to the grader.
                </p>
              </div>
            )}
          </section>

          {/* Written Prompt Editor */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-primary">
                  <Terminal className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="text-[16px] font-bold text-foreground">
                    Your Engineering Prompt
                  </h2>
                  <p className="text-[13px] text-muted-foreground">
                    No live AI output is required. Only your written prompt is
                    evaluated.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    wordBand === "optimal"
                      ? "success"
                      : wordBand === "empty"
                        ? "outline"
                        : "warning"
                  }
                  className="font-mono"
                >
                  {wordCount} words (Target: {PROMPT_FORGE_WORD_TARGET.min} to{" "}
                  {PROMPT_FORGE_WORD_TARGET.max})
                </Badge>
                {overlap.percent > 0 && (
                  <Badge
                    variant={overlap.flagged ? "destructive" : "outline"}
                    className="font-mono"
                  >
                    Overlap: {overlap.percent}%
                  </Badge>
                )}
              </div>
            </header>

            <Field
              id="pf-prompt"
              label="Write your structured prompt"
              required
              error={errors.promptText}
              aside={`Slot ${activeSlot} snapshot will be saved`}
            >
              <Textarea
                id="pf-prompt"
                className="min-h-72 font-mono text-[13px] leading-relaxed"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="Start by assigning your context and the AI's role. Then cover knowns vs unknowns, abstractions, conflicting constraints and trade-offs, evaluation/safety criteria, tool choices with limitations, and your expected structured output format..."
                maxLength={12000}
              />
            </Field>

            {overlap.flagged && (
              <Alert variant="destructive" className="mt-4">
                <TriangleAlert className="size-4" aria-hidden />
                <AlertTitle>High Scenario Copy-Paste Warning ({overlap.percent}%)</AlertTitle>
                <AlertDescription>
                  Under NSCT guidelines, copying more than 50% of the scenario
                  verbatim flags your prompt for review. Rephrase constraints
                  and requirements in your own engineering language.
                </AlertDescription>
              </Alert>
            )}
          </section>

          <div className="flex flex-col justify-between gap-3 rounded-[4px] border border-border bg-card p-4 sm:flex-row sm:items-center">
            <p className="text-[13px] text-muted-foreground">
              Submitting for <strong className="text-foreground">Slot {activeSlot}</strong> (
              {scenarioTitle}).
            </p>
            <Button type="submit" variant="brand" size="xl" disabled={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    data-icon="inline-start"
                    aria-hidden
                  />
                  Submitting Prompt...
                </>
              ) : (
                <>
                  <Send className="size-4" data-icon="inline-start" aria-hidden />
                  Submit Prompt (Slot {activeSlot})
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
