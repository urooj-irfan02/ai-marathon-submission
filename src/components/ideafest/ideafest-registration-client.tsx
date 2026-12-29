"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  Clock,
  Copy,
  Layers,
  LoaderCircle,
  Lock,
  Plus,
  Search,
  Send,
  Trash2,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  lookupIdeafestStatusAction,
  submitIdeafestRegistrationAction,
} from "@/actions/ideafest";
import { PaymentScreenshotField } from "@/components/ideafest/payment-screenshot-field";
import { Field, FieldError } from "@/components/submission/form-field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  IDEAFEST,
  IDEAFEST_CATEGORIES,
  IDEAFEST_PAYMENT_DETAILS,
  IDEAFEST_PAYMENT_METHODS,
  IDEAFEST_SDGS,
  PROMPT_FORGE_PROGRAMS,
  PROMPT_FORGE_SEMESTERS,
  formatSemesterLabel,
} from "@/lib/config";
import type { IdeafestStatus } from "@/lib/db/ideafest";
import type { IdeafestMember } from "@/lib/ideafest-validation";
import type { ImageAsset } from "@/lib/validation";
import { cn } from "@/lib/utils";

const emptyMember = (): IdeafestMember => ({
  name: "",
  studentId: "",
  program: PROMPT_FORGE_PROGRAMS[0],
  semester: 1,
});

export function IdeafestRegistrationClient({
  registrationOpen,
  paymentInstructions,
}: {
  registrationOpen: boolean;
  paymentInstructions: string;
}) {
  /* Status Checker State */
  const [lookupRef, setLookupRef] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [statusResult, setStatusResult] = useState<{
    referenceId: string;
    teamName: string;
    projectTitle: string;
    status: IdeafestStatus;
    adminNote: string | null;
    submittedAt: string;
    reviewedAt: string | null;
  } | null>(null);

  /* Form State */
  const [teamName, setTeamName] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [leaderEmail, setLeaderEmail] = useState("");
  const [leaderPhone, setLeaderPhone] = useState("");
  const [leaderStudentId, setLeaderStudentId] = useState("");
  const [leaderProgram, setLeaderProgram] = useState<string>(
    PROMPT_FORGE_PROGRAMS[0],
  );
  const [leaderSemester, setLeaderSemester] = useState<number>(1);
  const [leaderLinkedIn, setLeaderLinkedIn] = useState("");
  const [leaderGitHub, setLeaderGitHub] = useState("");

  const [members, setMembers] = useState<IdeafestMember[]>([emptyMember()]);

  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState<string>(
    IDEAFEST_CATEGORIES[0],
  );
  const [projectSummary, setProjectSummary] = useState("");
  const [sdgs, setSdgs] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<string>(
    IDEAFEST_PAYMENT_METHODS[0],
  );
  const [transactionId, setTransactionId] = useState("");
  const [senderName, setSenderName] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState<ImageAsset | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    submittedAt: string;
    emailSent: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  function updateMember<K extends keyof IdeafestMember>(
    index: number,
    key: K,
    value: IdeafestMember[K],
  ) {
    setMembers((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [key]: value } : m)),
    );
  }

  function toggleSdg(sdg: string) {
    setSdgs((prev) => {
      if (prev.includes(sdg)) return prev.filter((item) => item !== sdg);
      if (prev.length >= 3) {
        toast.warning("Maximum 3 SDGs", {
          description: "Unselect one before adding another SDG.",
        });
        return prev;
      }
      return [...prev, sdg];
    });
  }

  async function handleStatusLookup(e: FormEvent) {
    e.preventDefault();
    setCheckingStatus(true);
    setLookupError(null);
    setStatusResult(null);
    try {
      const result = await lookupIdeafestStatusAction({
        referenceId: lookupRef,
        email: lookupEmail,
      });
      if (!result.ok) {
        setLookupError(result.message);
        return;
      }
      setStatusResult(result.data);
    } catch {
      setLookupError("Network error. Please try again.");
    } finally {
      setCheckingStatus(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const result = await submitIdeafestRegistrationAction({
        teamName,
        leaderName,
        leaderEmail,
        leaderPhone,
        leaderStudentId,
        leaderProgram,
        leaderSemester,
        leaderLinkedIn,
        leaderGitHub,
        members,
        projectTitle,
        projectCategory,
        projectSummary,
        sdgs,
        videoUrl,
        paymentMethod,
        transactionId,
        senderName,
        paymentScreenshot,
      });
      if (result.ok) {
        setReceipt({
          referenceId: result.data.referenceId,
          submittedAt: result.data.submittedAt,
          emailSent: result.data.emailResult.sent,
        });
        toast.success("Registration submitted", {
          description: result.data.emailResult.sent
            ? `Confirmation email sent to ${leaderEmail}.`
            : `Reference ID: ${result.data.referenceId}. Status: Pending Review.`,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error("Could not submit registration", {
          description: result.message,
        });
        requestAnimationFrame(() => {
          const el = document.querySelector<HTMLElement>('[role="alert"]');
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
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
      toast.error("Select and copy your Reference ID manually.");
    }
  }

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(IDEAFEST_PAYMENT_DETAILS.accountNumber);
      setCopiedAccount(true);
      toast.success("Easypaisa number copied");
      setTimeout(() => setCopiedAccount(false), 1800);
    } catch {
      toast.error("Select and copy the account number manually.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Checker Box */}
      <form
        onSubmit={handleStatusLookup}
        className="rounded-[4px] border border-border bg-card p-5"
      >
        <div className="mb-3 flex items-center gap-2">
          <Search className="size-4 text-info" aria-hidden />
          <h2 className="text-[15px] font-bold text-foreground">
            Check Registration Status
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field id="if-lookup-ref" label="Reference ID">
            <Input
              id="if-lookup-ref"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="IF27-XXXXXX"
              className="font-mono uppercase"
              required
            />
          </Field>
          <Field id="if-lookup-email" label="Leader Email">
            <Input
              id="if-lookup-email"
              type="email"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="leader@indus.edu.pk"
              required
            />
          </Field>
          <Button type="submit" variant="outline" size="lg" className="w-full sm:w-auto" disabled={checkingStatus}>
            {checkingStatus ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              "Check Status"
            )}
          </Button>
        </div>
        {lookupError && (
          <div className="mt-3">
            <FieldError>{lookupError}</FieldError>
          </div>
        )}
        {statusResult && (
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-[4px] border border-border bg-surface-nested p-4 text-[13px]">
            <div>
              <p className="font-mono text-[11px] text-muted-foreground">
                {statusResult.referenceId}
              </p>
              <p className="mt-0.5 text-[15px] font-bold text-foreground">
                {statusResult.teamName}
              </p>
              <p className="text-muted-foreground">{statusResult.projectTitle}</p>
              {statusResult.adminNote && (
                <p className="mt-2 rounded-[4px] border border-border bg-card px-3 py-1.5 text-[12px] text-foreground">
                  <strong className="text-muted-foreground">Organizer note:</strong>{" "}
                  {statusResult.adminNote}
                </p>
              )}
            </div>
            <Badge
              variant={
                statusResult.status === "approved"
                  ? "success"
                  : statusResult.status === "rejected"
                    ? "destructive"
                    : "warning"
              }
              className="gap-1 capitalize"
            >
              {statusResult.status === "pending" && <Clock className="size-3" />}
              {statusResult.status === "approved" && <Check className="size-3" />}
              {statusResult.status === "pending"
                ? "Pending Review"
                : statusResult.status}
            </Badge>
          </div>
        )}
      </form>

      {/* Receipt */}
      {receipt ? (
        <section className="rounded-[6px] border border-border bg-card p-6 text-center shadow-soft sm:p-8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-[4px] bg-success text-success-foreground">
            <Check className="size-6" strokeWidth={3} aria-hidden />
          </span>
          <h2 className="mt-4 text-[22px] font-bold text-foreground">
            Registration Received (Pending Review)
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
            Thank you for registering <strong className="text-foreground">{teamName}</strong> for{" "}
            {IDEAFEST.title}. Our team will verify your PKR 500 payment
            screenshot and approve your registration shortly.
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
                <Check className="size-3.5" data-icon="inline-start" />
              ) : (
                <Copy className="size-3.5" data-icon="inline-start" />
              )}
              {copied ? "Copied" : "Copy Reference ID"}
            </Button>
          </div>
          <p className="mt-4 font-mono text-[11px] text-muted-foreground">
            Submitted at {new Date(receipt.submittedAt).toLocaleString()}
          </p>
          {receipt.emailSent && (
            <p className="mt-2 text-[13px] font-semibold text-success-text">
              A confirmation email has been sent to {leaderEmail}.
            </p>
          )}
        </section>
      ) : !registrationOpen ? (
        <Alert variant="warning">
          <Lock className="size-4" aria-hidden />
          <AlertTitle>Registrations Are Currently Closed</AlertTitle>
          <AlertDescription>
            Team registrations for {IDEAFEST.title} are paused right now. Check
            back later or contact the Computing AI Society.
          </AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Section 1: Team & Leader */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-5 flex items-center gap-3 border-b border-border pb-4">
              <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
                <UserRound className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-foreground">
                  1. Team &amp; Leader Information
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  Leader details are used for approval updates and status checks.
                </p>
              </div>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="if-team"
                label="Team name"
                required
                error={errors.teamName}
                className="sm:col-span-2"
              >
                <Input
                  id="if-team"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Innovators Squad"
                />
              </Field>

              <Field
                id="if-leader-name"
                label="Team leader full name"
                required
                error={errors.leaderName}
              >
                <Input
                  id="if-leader-name"
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                  placeholder="e.g. Sara Khan"
                />
              </Field>

              <Field
                id="if-leader-email"
                label="Team leader email"
                required
                error={errors.leaderEmail}
              >
                <Input
                  id="if-leader-email"
                  type="email"
                  value={leaderEmail}
                  onChange={(e) => setLeaderEmail(e.target.value)}
                  placeholder="leader@indus.edu.pk"
                />
              </Field>

              <Field
                id="if-leader-phone"
                label="WhatsApp / phone number"
                required
                error={errors.leaderPhone}
              >
                <Input
                  id="if-leader-phone"
                  type="tel"
                  value={leaderPhone}
                  onChange={(e) => setLeaderPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                />
              </Field>

              <Field
                id="if-leader-id"
                label="Leader student ID"
                required
                error={errors.leaderStudentId}
              >
                <Input
                  id="if-leader-id"
                  value={leaderStudentId}
                  onChange={(e) => setLeaderStudentId(e.target.value)}
                  placeholder="e.g. 2023-CS-045"
                />
              </Field>

              <Field
                id="if-leader-program"
                label="Leader program"
                required
                error={errors.leaderProgram}
              >
                <select
                  id="if-leader-program"
                  value={leaderProgram}
                  onChange={(e) => setLeaderProgram(e.target.value)}
                  className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
                >
                  {PROMPT_FORGE_PROGRAMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id="if-leader-sem"
                label="Leader semester"
                required
                error={errors.leaderSemester}
              >
                <select
                  id="if-leader-sem"
                  value={leaderSemester}
                  onChange={(e) => setLeaderSemester(Number(e.target.value))}
                  className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
                >
                  {PROMPT_FORGE_SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {formatSemesterLabel(s)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id="if-linkedin"
                label="LinkedIn profile URL (optional)"
                error={errors.leaderLinkedIn}
              >
                <Input
                  id="if-linkedin"
                  type="url"
                  value={leaderLinkedIn}
                  onChange={(e) => setLeaderLinkedIn(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
              </Field>

              <Field
                id="if-github"
                label="GitHub profile URL (optional)"
                error={errors.leaderGitHub}
              >
                <Input
                  id="if-github"
                  type="url"
                  value={leaderGitHub}
                  onChange={(e) => setLeaderGitHub(e.target.value)}
                  placeholder="https://github.com/username"
                />
              </Field>
            </div>
          </section>

          {/* Section 2: Team Members (2 to 4 total including leader) */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
                  <Users className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="text-[16px] font-bold text-foreground">
                    2. Team Members ({members.length + 1} of 4)
                  </h2>
                  <p className="text-[13px] text-muted-foreground">
                    Teams must have 2 to 4 members including the team leader.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={members.length >= 3}
                onClick={() => setMembers((prev) => [...prev, emptyMember()])}
              >
                <Plus className="size-3.5" data-icon="inline-start" />
                Add Member
              </Button>
            </header>

            <div className="space-y-4">
              {members.map((member, index) => (
                <div
                  key={index}
                  className="rounded-[4px] border border-border bg-surface-nested p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="panel-label">
                      Member {index + 2} {index === 0 ? "(Required)" : "(Optional)"}
                    </span>
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        className="text-destructive-text hover:bg-destructive/15"
                        onClick={() =>
                          setMembers((prev) => prev.filter((_, i) => i !== index))
                        }
                      >
                        <Trash2 className="size-3" data-icon="inline-start" />
                        Remove
                      </Button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Field
                      id={`if-m-name-${index}`}
                      label="Full name"
                      required
                      error={errors[`members.${index}.name`]}
                    >
                      <Input
                        id={`if-m-name-${index}`}
                        value={member.name}
                        onChange={(e) => updateMember(index, "name", e.target.value)}
                        placeholder="Member name"
                      />
                    </Field>
                    <Field
                      id={`if-m-id-${index}`}
                      label="Student ID"
                      required
                      error={errors[`members.${index}.studentId`]}
                    >
                      <Input
                        id={`if-m-id-${index}`}
                        value={member.studentId}
                        onChange={(e) =>
                          updateMember(index, "studentId", e.target.value)
                        }
                        placeholder="e.g. 2023-SE-019"
                      />
                    </Field>
                    <Field
                      id={`if-m-prog-${index}`}
                      label="Program"
                      required
                      error={errors[`members.${index}.program`]}
                    >
                      <select
                        id={`if-m-prog-${index}`}
                        value={member.program}
                        onChange={(e) =>
                          updateMember(
                            index,
                            "program",
                            e.target.value as IdeafestMember["program"],
                          )
                        }
                        className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[13px]"
                      >
                        {PROMPT_FORGE_PROGRAMS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field
                      id={`if-m-sem-${index}`}
                      label="Semester"
                      required
                      error={errors[`members.${index}.semester`]}
                    >
                      <select
                        id={`if-m-sem-${index}`}
                        value={member.semester}
                        onChange={(e) =>
                          updateMember(index, "semester", Number(e.target.value))
                        }
                        className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[13px]"
                      >
                        {PROMPT_FORGE_SEMESTERS.map((s) => (
                          <option key={s} value={s}>
                            {formatSemesterLabel(s)}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </div>
              ))}
              {errors.members && <FieldError>{errors.members}</FieldError>}
            </div>
          </section>

          {/* Section 3: Project Details & UN SDGs */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-5 flex items-center gap-3 border-b border-border pb-4">
              <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-primary">
                <Layers className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-foreground">
                  3. Project Details &amp; UN SDG Alignment
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  Share your completed project or working prototype details.
                </p>
              </div>
            </header>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="if-proj-title"
                  label="Project title"
                  required
                  error={errors.projectTitle}
                >
                  <Input
                    id="if-proj-title"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="Title of your project"
                  />
                </Field>
                <Field
                  id="if-proj-cat"
                  label="Project category"
                  required
                  error={errors.projectCategory}
                >
                  <select
                    id="if-proj-cat"
                    value={projectCategory}
                    onChange={(e) => setProjectCategory(e.target.value)}
                    className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
                  >
                    {IDEAFEST_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field
                id="if-proj-summary"
                label="Project summary (problem, solution, tech stack)"
                required
                error={errors.projectSummary}
                aside={`${projectSummary.length}/4000`}
              >
                <Textarea
                  id="if-proj-summary"
                  className="min-h-28"
                  value={projectSummary}
                  onChange={(e) => setProjectSummary(e.target.value)}
                  placeholder="Describe the real-world problem, how your prototype solves it, technical implementation, feasibility, and expected social impact..."
                  maxLength={4000}
                />
              </Field>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-foreground">
                    UN SDG Alignment (select 1 to 3){" "}
                    <span className="text-destructive">*</span>
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {sdgs.length}/3 selected
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {IDEAFEST_SDGS.map((sdg) => {
                    const selected = sdgs.includes(sdg);
                    return (
                      <button
                        key={sdg}
                        type="button"
                        onClick={() => toggleSdg(sdg)}
                        className={cn(
                          "rounded-[4px] border px-2.5 py-1 text-[11px] font-semibold transition-colors duration-100",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-surface-nested text-muted-foreground hover:bg-surface-floating hover:text-foreground",
                        )}
                      >
                        {sdg}
                      </button>
                    );
                  })}
                </div>
                {errors.sdgs && <FieldError>{errors.sdgs}</FieldError>}
              </div>

              <Field
                id="if-video"
                label="Project video presentation link (optional, 2 to 3 mins)"
                error={errors.videoUrl}
                hint="YouTube unlisted or Google Drive video link. You can also share it later before 1 January 2027."
              >
                <Input
                  id="if-video"
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/... or Google Drive link"
                />
              </Field>
            </div>
          </section>

          {/* Section 4: Payment Proof (PKR 500) */}
          <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
            <header className="mb-5 flex items-center gap-3 border-b border-border pb-4">
              <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-warning-text">
                <Wallet className="size-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-foreground">
                  4. Registration Fee Proof ({IDEAFEST.feeLabel})
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  Upload your payment screenshot for manual review and approval.
                </p>
              </div>
            </header>

            <div className="mb-5 grid gap-4 rounded-[4px] border border-warning/35 bg-warning/10 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="space-y-3 text-[13px]">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">{IDEAFEST_PAYMENT_DETAILS.method}</Badge>
                  <span className="panel-label text-warning-text">
                    Official Payment Account
                  </span>
                </div>

                <dl className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-[4px] border border-border bg-card px-3 py-2">
                    <dt className="panel-label">Account Title</dt>
                    <dd className="mt-0.5 text-[15px] font-bold text-foreground">
                      {IDEAFEST_PAYMENT_DETAILS.accountTitle}
                    </dd>
                  </div>
                  <div className="rounded-[4px] border border-border bg-card px-3 py-2">
                    <dt className="panel-label">Easypaisa Number</dt>
                    <dd className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[15px] font-bold text-foreground select-all">
                        {IDEAFEST_PAYMENT_DETAILS.accountNumber}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={copyAccountNumber}
                      >
                        {copiedAccount ? (
                          <Check className="size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                        {copiedAccount ? "Copied" : "Copy"}
                      </Button>
                    </dd>
                  </div>
                </dl>

                <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-foreground/90">
                  {paymentInstructions}
                </p>
              </div>

              <a
                href={IDEAFEST_PAYMENT_DETAILS.qrImage}
                target="_blank"
                rel="noreferrer"
                title="Open payment QR code full size"
                className="mx-auto flex w-fit flex-col items-center gap-1.5 rounded-[4px] border border-border bg-white p-2.5 shadow-soft transition-colors hover:border-info sm:mx-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IDEAFEST_PAYMENT_DETAILS.qrImage}
                  alt="Easypaisa payment QR code for Emaan"
                  className="size-36 object-contain sm:size-40"
                />
                <span className="font-mono text-[10px] font-semibold text-[#1A1614]">
                  Scan to Pay PKR 500
                </span>
              </a>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  id="if-pay-method"
                  label="Payment method"
                  required
                  error={errors.paymentMethod}
                >
                  <select
                    id="if-pay-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-10 w-full rounded-[4px] border border-border bg-card px-2.5 text-[16px] text-foreground outline-none focus-visible:border-2 focus-visible:border-ring md:h-9 md:text-[14px]"
                  >
                    {IDEAFEST_PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id="if-tx"
                  label="Transaction ID / Ref #"
                  required
                  error={errors.transactionId}
                >
                  <Input
                    id="if-tx"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. TXN123456789"
                    className="font-mono"
                  />
                </Field>

                <Field
                  id="if-sender"
                  label="Sender name / phone (optional)"
                  error={errors.senderName}
                >
                  <Input
                    id="if-sender"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Account holder name"
                  />
                </Field>
              </div>

              <PaymentScreenshotField
                value={paymentScreenshot}
                onChange={setPaymentScreenshot}
                onBusyChange={setUploading}
                error={errors.paymentScreenshot}
              />
            </div>
          </section>

          <div className="flex flex-col justify-between gap-3 rounded-[4px] border border-border bg-card p-4 sm:flex-row sm:items-center">
            <p className="text-[13px] text-muted-foreground">
              Your team status will be{" "}
              <strong className="text-foreground">Pending Review</strong> until
              our organizers verify the PKR 500 payment.
            </p>
            <Button
              type="submit"
              variant="brand"
              size="xl"
              className="w-full sm:w-auto"
              disabled={submitting || uploading}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    data-icon="inline-start"
                  />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="size-4" data-icon="inline-start" />
                  Submit Registration
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
