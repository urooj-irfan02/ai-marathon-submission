"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  LoaderCircle,
  Lock,
  Search,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  lookupHackathonPhase2Action,
  submitHackathonPhase1Action,
} from "@/actions/hackverse";
import { ZipUploadField } from "@/components/hackverse/zip-upload-field";
import { Field, FieldError } from "@/components/submission/form-field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HACKATHON_DOMAINS, type HackathonPhase } from "@/lib/config";
import type { HackathonSubmissionRow } from "@/lib/db/hackverse";
import type { ZipAssetInput } from "@/lib/hackverse-validation";

export function AiHackathonClient({ phase }: { phase: HackathonPhase }) {
  if (phase === "closed") {
    return (
      <div className="space-y-5">
        <Alert variant="warning">
          <Lock className="size-4" aria-hidden />
          <AlertTitle>AI Hackathon Submissions Are Closed</AlertTitle>
          <AlertDescription>
            The organizers have not opened Phase 1 (Problem Statement) or Phase
            2 (Final Project) yet. Please wait for the announcement and refresh
            this page.
          </AlertDescription>
        </Alert>

        <div className="flex flex-col justify-between gap-4 rounded-[4px] border border-border bg-card p-5 sm:flex-row sm:items-center">
          <div>
            <p className="panel-label">Solo Format</p>
            <p className="mt-1 text-[14px] font-semibold text-foreground">
              1 hour brainstorm and problem lock, followed by 2 hours of AI
              development.
            </p>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link href="/events">Back to Events</Link>
          </Button>
        </div>
      </div>
    );
  }

  return phase === "phase1" ? <Phase1Form /> : <Phase2Form />;
}

/* -------------------------------------------------------------------------- */
/*  Phase 1: Brainstorm & Lock Solo Problem Statement (INSERT)                */
/* -------------------------------------------------------------------------- */

function Phase1Form() {
  const [studentName, setStudentName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [domain, setDomain] = useState<string>(HACKATHON_DOMAINS[0]);
  const [problemTitle, setProblemTitle] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [aiUsagePlan, setAiUsagePlan] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    submittedAt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const result = await submitHackathonPhase1Action({
        studentName,
        email,
        studentId,
        domain,
        problemTitle,
        problemStatement,
        aiUsagePlan,
      });
      if (result.ok) {
        setReceipt(result.data);
        toast.success("Problem statement locked", {
          description: `Save your Reference ID: ${result.data.referenceId}`,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error("Could not submit Phase 1", { description: result.message });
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
          Problem Statement Locked
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
          Your Phase 1 problem statement is now permanently locked for{" "}
          <strong className="text-foreground">{domain}</strong>. Keep your
          Reference ID safe; you will need it together with{" "}
          <strong className="text-foreground">{email}</strong> to submit your
          final project in Phase 2.
        </p>

        <div className="mx-auto mt-6 max-w-sm rounded-[4px] border border-border bg-surface-nested p-5">
          <p className="panel-label">Your Phase 1 Reference ID</p>
          <p className="mt-2 font-mono text-[26px] font-bold tracking-wider text-foreground select-all">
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

        <p className="mt-5 font-mono text-[11px] text-muted-foreground">
          Recorded at {new Date(receipt.submittedAt).toLocaleString()}
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Alert variant="warning">
        <Lock className="size-4" aria-hidden />
        <AlertTitle>Problem Statements Cannot Be Changed After Submission</AlertTitle>
        <AlertDescription>
          Once you submit Phase 1, your selected domain, problem title, problem
          statement, and AI approach are permanently locked. You will build this
          exact problem during the next 2 hours.
        </AlertDescription>
      </Alert>

      {/* Participant Info */}
      <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
        <header className="mb-5 flex items-center gap-3 border-b border-border pb-4">
          <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
            <UserRound className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-[16px] font-bold text-foreground">
              Solo Participant Information
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Individual entries only. Each email can register once.
            </p>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="hk-name"
            label="Full name"
            required
            error={errors.studentName}
          >
            <Input
              id="hk-name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="e.g. Ayesha Khan"
              autoComplete="name"
            />
          </Field>

          <Field
            id="hk-email"
            label="Email address"
            required
            error={errors.email}
            hint="Use this same email in Phase 2 to unlock your project form."
          >
            <Input
              id="hk-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@indus.edu.pk"
              autoComplete="email"
            />
          </Field>

          <Field
            id="hk-id"
            label="Student ID / registration number"
            required
            error={errors.studentId}
            className="sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]"
          >
            <Input
              id="hk-id"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. 2024-CS-117"
            />
          </Field>
        </div>
      </section>

      {/* Problem & AI Usage */}
      <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
        <header className="mb-5 flex items-center gap-3 border-b border-border pb-4">
          <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-primary">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-[16px] font-bold text-foreground">
              Phase 1: Problem Statement &amp; AI Plan
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Pick one real-world domain and explain clearly how AI powers your
              solution.
            </p>
          </div>
        </header>

        <div className="space-y-4">
          <Field id="hk-domain" label="Real-world domain" required error={errors.domain}>
            <select
              id="hk-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground transition-colors duration-100 outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
            >
              {HACKATHON_DOMAINS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="hk-title"
            label="Problem title"
            required
            error={errors.problemTitle}
          >
            <Input
              id="hk-title"
              value={problemTitle}
              onChange={(e) => setProblemTitle(e.target.value)}
              placeholder="A crisp title summarizing the real-world problem"
              maxLength={160}
            />
          </Field>

          <Field
            id="hk-statement"
            label="Problem statement"
            required
            error={errors.problemStatement}
            aside={`${problemStatement.length}/4000`}
          >
            <Textarea
              id="hk-statement"
              className="min-h-32"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="Who faces this problem, why does it matter in the real world, and what gap exists today?"
              maxLength={4000}
            />
          </Field>

          <Field
            id="hk-ai"
            label="How AI will solve this problem OR How AI is essential to this solution?"
            required
            error={errors.aiUsagePlan}
            aside={`${aiUsagePlan.length}/3000`}
          >
            <Textarea
              id="hk-ai"
              className="min-h-28"
              value={aiUsagePlan}
              onChange={(e) => setAiUsagePlan(e.target.value)}
              placeholder="Explain what AI capability, model, or workflow you will build into your app and why AI is essential to solving this problem."
              maxLength={3000}
            />
          </Field>
        </div>
      </section>

      <div className="flex flex-col justify-between gap-3 rounded-[4px] border border-border bg-card p-4 sm:flex-row sm:items-center">
        <p className="text-[13px] text-muted-foreground">
          You will receive a Reference ID to unlock Phase 2 later.
        </p>
        <Button type="submit" variant="brand" size="xl" disabled={submitting}>
          {submitting ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                data-icon="inline-start"
                aria-hidden
              />
              Locking Problem...
            </>
          ) : (
            <>
              <Send className="size-4" data-icon="inline-start" aria-hidden />
              Submit &amp; Lock Problem Statement
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/*  Phase 2: Unlock Locked Record & Merge Final Project (UPDATE / PATCH)      */
/* -------------------------------------------------------------------------- */

function Phase2Form() {
  const [lookupRef, setLookupRef] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [record, setRecord] = useState<HackathonSubmissionRow | null>(null);

  const [projectTitle, setProjectTitle] = useState("");
  const [solutionSummary, setSolutionSummary] = useState("");
  const [aiImplementationDetails, setAiImplementationDetails] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [sourceZip, setSourceZip] = useState<ZipAssetInput | null>(null);
  const [zipBusy, setZipBusy] = useState(false);
  const [demoUrl, setDemoUrl] = useState("");
  const [presentationUrl, setPresentationUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [savedRecord, setSavedRecord] = useState<HackathonSubmissionRow | null>(
    null,
  );

  const isPreview = record?.id === "preview-admin";

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    setLookingUp(true);
    setLookupError(null);
    try {
      const result = await lookupHackathonPhase2Action({
        referenceId: lookupRef,
        email: lookupEmail,
      });
      if (!result.ok) {
        setLookupError(result.message);
        return;
      }
      const row = result.data;
      setRecord(row);
      setProjectTitle(row.projectTitle ?? "");
      setSolutionSummary(row.solutionSummary ?? "");
      setAiImplementationDetails(row.aiImplementationDetails ?? "");
      setRepoUrl(row.repoUrl ?? "");
      setDemoUrl(row.demoUrl ?? "");
      setPresentationUrl(row.presentationUrl ?? "");
      toast.success(
        row.id === "preview-admin"
          ? "Preview mode unlocked"
          : "Phase 1 record found",
        {
          description:
            row.id === "preview-admin"
              ? "You can inspect the Phase 2 form, but submission is disabled."
              : "Your locked problem statement is shown below.",
        },
      );
    } catch {
      setLookupError("Network error. Please try again.");
    } finally {
      setLookingUp(false);
    }
  }

  async function handlePatch(e: FormEvent) {
    e.preventDefault();
    if (!record) return;
    if (record.id === "preview-admin") {
      toast.warning("Preview mode only", {
        description: "Submission is disabled for the ADMIN preview record.",
      });
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const response = await fetch(
        `/api/hackverse/hackathon/${encodeURIComponent(record.referenceId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: record.email,
            projectTitle,
            solutionSummary,
            aiImplementationDetails,
            repoUrl,
            sourceZip,
            demoUrl,
            presentationUrl,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setErrors(data.fieldErrors ?? {});
        toast.error("Could not save Phase 2 project", {
          description: data.error ?? "Please check the highlighted fields.",
        });
        return;
      }
      setSavedRecord(data.submission as HackathonSubmissionRow);
      toast.success("Final project submitted and merged", {
        description: `Updated ${record.referenceId} with your final project details.`,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Network error", {
        description: "Check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (savedRecord) {
    return (
      <section className="rounded-[6px] border border-border bg-card p-6 text-center shadow-soft sm:p-8">
        <span className="mx-auto flex size-12 items-center justify-center rounded-[4px] bg-success text-success-foreground">
          <Check className="size-6" strokeWidth={3} aria-hidden />
        </span>
        <h2 className="mt-4 text-[22px] font-bold text-foreground">
          Final Project Merged &amp; Saved
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
          Your Phase 2 project submission has been attached to your locked Phase
          1 record{" "}
          <span className="font-mono font-semibold text-foreground">
            {savedRecord.referenceId}
          </span>
          .
        </p>

        <dl className="mx-auto mt-6 max-w-lg divide-y divide-border rounded-[4px] border border-border bg-surface-nested text-left text-[13px]">
          <div className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-muted-foreground">Domain</dt>
            <dd className="font-semibold text-foreground sm:text-right">{savedRecord.domain}</dd>
          </div>
          <div className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-muted-foreground">Locked Problem</dt>
            <dd className="font-semibold break-words text-foreground sm:text-right">
              {savedRecord.problemTitle}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-muted-foreground">Project Title</dt>
            <dd className="font-semibold break-words text-foreground sm:text-right">
              {savedRecord.projectTitle}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-muted-foreground">Source Code</dt>
            <dd className="flex flex-wrap justify-end gap-3">
              {savedRecord.sourceZipUrl && (
                <span className="font-mono text-[12px] font-semibold text-success-text">
                  ZIP Uploaded: {savedRecord.sourceZipName ?? "project.zip"}
                  {savedRecord.sourceZipBytes
                    ? ` (${(savedRecord.sourceZipBytes / (1024 * 1024)).toFixed(2)} MB)`
                    : ""}
                </span>
              )}
              {savedRecord.repoUrl && (
                <a
                  href={savedRecord.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-info hover:underline"
                >
                  Source Link <ExternalLink className="size-3" aria-hidden />
                </a>
              )}
            </dd>
          </div>
        </dl>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="mt-6"
          onClick={() => {
            setRecord(savedRecord);
            setSavedRecord(null);
          }}
        >
          Update Project Links Again
        </Button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {/* Step 1: Verify & Unlock */}
      <form
        onSubmit={handleLookup}
        className="rounded-[4px] border border-border bg-card p-5 sm:p-6"
      >
        <header className="mb-4 flex items-center gap-3 border-b border-border pb-3">
          <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
            <Search className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-[16px] font-bold text-foreground">
              Step 1: Load Your Phase 1 Record
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Enter your Phase 1 Reference ID and email to attach your final
              project submission.
            </p>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field id="p2-ref" label="Reference ID" required>
            <Input
              id="p2-ref"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="HV-HK-XXXXXX"
              className="font-mono uppercase"
              required
            />
          </Field>

          <Field id="p2-email" label="Registered Email" required>
            <Input
              id="p2-email"
              type="email"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="you@indus.edu.pk"
              required
            />
          </Field>

          <Button type="submit" variant="default" size="lg" disabled={lookingUp}>
            {lookingUp ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
            ) : (
              "Find Record"
            )}
          </Button>
        </div>

        {lookupError && (
          <div className="mt-3">
            <FieldError>{lookupError}</FieldError>
          </div>
        )}
      </form>

      {/* Step 2: Locked Problem + Project Update Form */}
      {record && (
        <form onSubmit={handlePatch} noValidate className="space-y-5">
          {isPreview && (
            <Alert variant="warning">
              <Lock className="size-4" aria-hidden />
              <AlertTitle>Admin Preview Mode (Submitting Disabled)</AlertTitle>
              <AlertDescription>
                You unlocked the Phase 2 form using the ADMIN preview
                credentials. Feel free to inspect every field below; submitting
                is disabled and nothing will be saved to the database.
              </AlertDescription>
            </Alert>
          )}

          {/* Read-only locked Phase 1 summary */}
          <section className="rounded-[4px] border border-border bg-surface-nested p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Lock className="size-3.5 text-warning-text" aria-hidden />
                <span className="panel-label">
                  Locked Phase 1 Problem Statement (Read-Only)
                </span>
              </div>
              <Badge variant="info">{record.domain}</Badge>
            </div>

            <div className="mt-4 space-y-3 text-[13px]">
              <div>
                <p className="panel-label">Participant</p>
                <p className="mt-1 font-semibold text-foreground">
                  {record.studentName} ({record.studentId})
                </p>
              </div>
              <div>
                <p className="panel-label">Problem Title</p>
                <p className="mt-1 text-[15px] font-bold text-foreground">
                  {record.problemTitle}
                </p>
              </div>
              <div>
                <p className="panel-label">Problem Statement</p>
                <p className="mt-1 leading-relaxed whitespace-pre-wrap text-foreground/90">
                  {record.problemStatement}
                </p>
              </div>
              <div>
                <p className="panel-label">Planned AI Usage</p>
                <p className="mt-1 leading-relaxed whitespace-pre-wrap text-foreground/90">
                  {record.aiUsagePlan}
                </p>
              </div>
            </div>
          </section>

          {/* Editable Phase 2 fields */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-5 flex items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-[16px] font-bold text-foreground">
                  Step 2: Final Project Submission
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  These details update your existing record via PATCH without
                  modifying your locked problem statement.
                </p>
              </div>
              {record.phase2SubmittedAt && (
                <Badge variant="success">Already Submitted</Badge>
              )}
            </header>

            <div className="space-y-4">
              <Field
                id="p2-title"
                label="Final project title"
                required
                error={errors.projectTitle}
              >
                <Input
                  id="p2-title"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Name of your built AI app"
                  maxLength={160}
                />
              </Field>

              <Field
                id="p2-summary"
                label="Solution summary"
                required
                error={errors.solutionSummary}
                aside={`${solutionSummary.length}/4000`}
              >
                <Textarea
                  id="p2-summary"
                  className="min-h-28"
                  value={solutionSummary}
                  onChange={(e) => setSolutionSummary(e.target.value)}
                  placeholder="Describe what you built, its core features, and how users interact with it."
                  maxLength={4000}
                />
              </Field>

              <Field
                id="p2-ai"
                label="AI implementation details"
                required
                error={errors.aiImplementationDetails}
                aside={`${aiImplementationDetails.length}/3500`}
              >
                <Textarea
                  id="p2-ai"
                  className="min-h-28"
                  value={aiImplementationDetails}
                  onChange={(e) => setAiImplementationDetails(e.target.value)}
                  placeholder="Which models, APIs, prompts, RAG pipelines, or ML techniques power your finished app?"
                  maxLength={3500}
                />
              </Field>

              <ZipUploadField
                value={sourceZip}
                existingZip={{
                  name: record.sourceZipName,
                  url: record.sourceZipUrl,
                  bytes: record.sourceZipBytes,
                }}
                disabled={isPreview}
                onChange={setSourceZip}
                onBusyChange={setZipBusy}
                error={errors.sourceZip}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="p2-repo"
                  label="Project Source / Code Link (optional if ZIP uploaded)"
                  error={errors.repoUrl}
                  hint="GitHub, Google Drive, OneDrive, Colab, or Replit link."
                >
                  <Input
                    id="p2-repo"
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/... or Google Drive link"
                  />
                </Field>

                <Field
                  id="p2-demo"
                  label="Live Demo or Video URL"
                  required
                  error={errors.demoUrl}
                >
                  <Input
                    id="p2-demo"
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://your-demo-link.com"
                  />
                </Field>

                <Field
                  id="p2-slides"
                  label="Presentation / Slides URL (optional)"
                  error={errors.presentationUrl}
                  className="sm:col-span-2"
                >
                  <Input
                    id="p2-slides"
                    type="url"
                    value={presentationUrl}
                    onChange={(e) => setPresentationUrl(e.target.value)}
                    placeholder="https://docs.google.com/presentation/..."
                  />
                </Field>
              </div>
            </div>
          </section>

          <div className="flex flex-col justify-between gap-3 rounded-[4px] border border-border bg-card p-4 sm:flex-row sm:items-center">
            <p className="font-mono text-[12px] text-muted-foreground">
              {isPreview
                ? "Preview mode active: submission disabled"
                : `Merging into record ${record.referenceId}`}
            </p>
            <Button
              type="submit"
              variant={isPreview ? "secondary" : "brand"}
              size="xl"
              disabled={submitting || zipBusy || isPreview}
              aria-disabled={isPreview || undefined}
              className={
                isPreview
                  ? "cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-70"
                  : undefined
              }
            >
              {isPreview ? (
                <>
                  <Lock className="size-4" data-icon="inline-start" aria-hidden />
                  Submission Disabled (Preview)
                </>
              ) : submitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    data-icon="inline-start"
                    aria-hidden
                  />
                  Saving Project...
                </>
              ) : (
                <>
                  <Send className="size-4" data-icon="inline-start" aria-hidden />
                  {record.phase2SubmittedAt
                    ? "Update Final Project"
                    : "Submit Final Project"}
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
