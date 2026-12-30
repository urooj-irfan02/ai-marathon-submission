"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  ExternalLink,
  LoaderCircle,
  Lock,
  Rocket,
  RotateCcw,
  Save,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteIdeafestRegistrationAction,
  reviewIdeafestRegistrationAction,
  saveIdeafestSettingsAction,
} from "@/actions/ideafest";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { IDEAFEST_CATEGORIES, formatSemesterShort } from "@/lib/config";
import type {
  IdeafestRegistrationRow,
  IdeafestSettings,
  IdeafestStats,
  IdeafestStatus,
} from "@/lib/db/ideafest";
import { cn } from "@/lib/utils";

export function IdeafestAdminClient({
  initialSettings,
  initialRows,
  stats,
}: {
  initialSettings: IdeafestSettings;
  initialRows: IdeafestRegistrationRow[];
  stats: IdeafestStats;
}) {
  const router = useRouter();

  /* Settings */
  const [registrationOpen, setRegistrationOpen] = useState(
    initialSettings.registrationOpen,
  );
  const [popupEnabled, setPopupEnabled] = useState(initialSettings.popupEnabled);
  const [paymentInstructions, setPaymentInstructions] = useState(
    initialSettings.paymentInstructions,
  );
  const [savingSettings, setSavingSettings] = useState(false);

  /* List & filters */
  const [rows, setRows] = useState(initialRows);
  const [statusFilter, setStatusFilter] = useState<"all" | IdeafestStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function saveSettings(overrides?: {
    registrationOpen?: boolean;
    popupEnabled?: boolean;
  }) {
    setSavingSettings(true);
    try {
      const result = await saveIdeafestSettingsAction({
        registrationOpen: overrides?.registrationOpen ?? registrationOpen,
        popupEnabled: overrides?.popupEnabled ?? popupEnabled,
        paymentInstructions,
      });
      if (!result.ok) {
        toast.error("Could not save settings", { description: result.message });
        return;
      }
      setRegistrationOpen(result.data.registrationOpen);
      setPopupEnabled(result.data.popupEnabled);
      setPaymentInstructions(result.data.paymentInstructions);
      toast.success("IDEAFEST 2027 settings updated");
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleReview(
    row: IdeafestRegistrationRow,
    status: IdeafestStatus,
  ) {
    const note = (noteDrafts[row.id] ?? row.adminNote ?? "").trim();
    if (status === "rejected" && note.length < 3) {
      toast.error("Reason required", {
        description: "Write a short rejection note so the team knows what to fix.",
      });
      return;
    }

    setBusyId(row.id);
    try {
      const result = await reviewIdeafestRegistrationAction({
        id: row.id,
        status,
        adminNote: note,
      });
      if (!result.ok) {
        toast.error("Review failed", { description: result.message });
        return;
      }
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? result.data.row : r)),
      );
      const emailInfo = result.data.emailResult;
      const baseTitle =
        status === "approved"
          ? `Approved ${row.teamName}`
          : status === "rejected"
            ? `Rejected ${row.teamName}`
            : `Moved ${row.teamName} back to pending`;

      if (emailInfo?.sent) {
        toast.success(baseTitle, {
          description: `Notification email sent to ${row.leaderEmail}.`,
        });
      } else if (emailInfo?.reason === "not_configured") {
        toast.warning(baseTitle, {
          description:
            "Status saved, but SMTP email is not configured yet (set SMTP_USER and SMTP_PASS in .env.local).",
        });
      } else if (emailInfo?.reason === "send_failed") {
        toast.warning(baseTitle, {
          description: `Status saved, but email failed: ${emailInfo.error ?? "unknown error"}`,
        });
      } else {
        toast.success(baseTitle);
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(row: IdeafestRegistrationRow) {
    if (!window.confirm(`Delete registration ${row.referenceId} (${row.teamName})?`)) {
      return;
    }
    setBusyId(row.id);
    try {
      const result = await deleteIdeafestRegistrationAction(row.id);
      if (!result.ok) {
        toast.error("Delete failed", { description: result.message });
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(result.data.message);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Copied ${label}`);
    } catch {
      toast.error("Could not copy automatically");
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (categoryFilter && row.projectCategory !== categoryFilter) return false;
      if (!q) return true;
      return (
        row.teamName.toLowerCase().includes(q) ||
        row.leaderName.toLowerCase().includes(q) ||
        row.leaderEmail.toLowerCase().includes(q) ||
        row.referenceId.toLowerCase().includes(q) ||
        row.transactionId.toLowerCase().includes(q) ||
        row.projectTitle.toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, categoryFilter, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="panel-label">Upcoming Event · 1 Jan 2027</span>
            <Badge variant={registrationOpen ? "success" : "warning"}>
              {registrationOpen ? "Open" : "Closed"}
            </Badge>
          </div>
          <h1 className="mt-1.5 text-[24px] font-bold text-foreground">
            IDEAFEST 2027 Registrations
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Verify PKR 500 payment screenshots, approve or reject teams, and
            manage the home page registration popup.
          </p>
        </div>

        <Button asChild variant="outline" size="lg">
          <a href="/api/admin/ideafest/export" download>
            <Download className="size-4" data-icon="inline-start" />
            Export CSV
          </a>
        </Button>
      </div>

      {/* Stats */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Total Teams</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-foreground">
            {stats.total}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Pending Review</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-warning-text">
            {stats.pending}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Approved</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-success-text">
            {stats.approved}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Rejected</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-destructive-text">
            {stats.rejected}
          </dd>
        </div>
        <div className="col-span-2 rounded-[4px] border border-border bg-card p-3.5 lg:col-span-1">
          <dt className="panel-label">Verified Revenue</dt>
          <dd className="mt-1.5 font-mono text-[20px] font-bold text-info">
            PKR {stats.verifiedRevenue.toLocaleString()}
          </dd>
        </div>
      </dl>

      {/* Controls */}
      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-[4px] border border-border bg-card p-5">
          <p className="panel-label flex items-center gap-1.5">
            <Rocket className="size-3.5 text-primary" />
            Live Toggles
          </p>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-[4px] border border-border bg-surface-nested p-3">
              <div>
                <p className="text-[13px] font-bold text-foreground">
                  Team Registration
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Allow new teams to register and upload payment proofs.
                </p>
              </div>
              <Button
                type="button"
                variant={registrationOpen ? "destructive" : "brand"}
                size="sm"
                disabled={savingSettings}
                onClick={() => {
                  const next = !registrationOpen;
                  setRegistrationOpen(next);
                  void saveSettings({ registrationOpen: next });
                }}
              >
                {registrationOpen ? (
                  <>
                    <Lock className="size-3" data-icon="inline-start" />
                    Close
                  </>
                ) : (
                  "Open"
                )}
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-[4px] border border-border bg-surface-nested p-3">
              <div>
                <p className="text-[13px] font-bold text-foreground">
                  Home Page Load Popup
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Shows &ldquo;IDEAFEST 2027 Registration is Open&rdquo; once per session.
                </p>
              </div>
              <Button
                type="button"
                variant={popupEnabled ? "outline" : "default"}
                size="sm"
                disabled={savingSettings}
                onClick={() => {
                  const next = !popupEnabled;
                  setPopupEnabled(next);
                  void saveSettings({ popupEnabled: next });
                }}
              >
                {popupEnabled ? "Disable" : "Enable"}
              </Button>
            </div>
          </div>
        </section>

        <section className="rounded-[4px] border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="panel-label">Payment Account Instructions</p>
            <Button
              type="button"
              variant="brand"
              size="sm"
              disabled={savingSettings}
              onClick={() => void saveSettings()}
            >
              {savingSettings ? (
                <LoaderCircle className="size-3.5 animate-spin" data-icon="inline-start" />
              ) : (
                <Save className="size-3.5" data-icon="inline-start" />
              )}
              Save Text
            </Button>
          </div>
          <Textarea
            className="mt-3 min-h-28 text-[13px]"
            value={paymentInstructions}
            onChange={(e) => setPaymentInstructions(e.target.value)}
            placeholder="SadaPay / Easypaisa / JazzCash / Bank name, Account Title, Account Number / IBAN..."
          />
        </section>
      </div>

      {/* Registrations List */}
      <section className="rounded-[4px] border border-border bg-card p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team, leader, email, TXN ID, or ref..."
              className="pl-8"
            />
          </div>

          <div className="flex flex-wrap items-center gap-0.5 rounded-[4px] border border-border bg-surface-nested p-0.5">
            {(["all", "pending", "approved", "rejected"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-[2px] px-2.5 py-1 text-[12px] font-semibold capitalize transition-colors duration-100",
                  statusFilter === s
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 rounded-[4px] border border-border bg-card px-2 text-[13px] text-foreground"
          >
            <option value="">All Categories</option>
            {IDEAFEST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-[4px] border border-dashed border-border py-12 text-center text-[13px] text-muted-foreground">
            No IDEAFEST 2027 registrations match your filters.
          </p>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((row) => {
              const expanded = expandedId === row.id;
              const isBusy = busyId === row.id;
              return (
                <article
                  key={row.id}
                  className="overflow-hidden rounded-[4px] border border-border bg-surface-nested"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : row.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                            {row.referenceId}
                          </span>
                          <Badge
                            variant={
                              row.status === "approved"
                                ? "success"
                                : row.status === "rejected"
                                  ? "destructive"
                                  : "warning"
                            }
                            className="gap-1 capitalize"
                          >
                            {row.status === "pending" && <Clock className="size-3" />}
                            {row.status === "approved" && <Check className="size-3" />}
                            {row.status === "rejected" && <XCircle className="size-3" />}
                            {row.status}
                          </Badge>
                          <Badge variant="outline">{row.paymentMethod}</Badge>
                          <span className="font-mono text-[11px] break-all text-info">
                            TXN: {row.transactionId}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[14px] font-bold text-foreground">
                          {row.teamName}{" "}
                          <span className="font-normal text-muted-foreground">
                            ({row.members.length + 1} members) · {row.projectTitle}
                          </span>
                        </p>
                      </div>
                      {expanded ? (
                        <ChevronUp className="ml-auto size-4 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="ml-auto size-4 shrink-0 text-muted-foreground" />
                      )}
                    </button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={isBusy}
                      onClick={() => void handleDelete(row)}
                      className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive-text"
                      aria-label={`Delete ${row.referenceId}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>

                  {expanded && (
                    <div className="grid gap-5 border-t border-border bg-card p-4 lg:grid-cols-[1.2fr_0.8fr]">
                      {/* Left: Team + Project */}
                      <div className="space-y-4 text-[13px]">
                        <div>
                          <p className="panel-label">Team Leader</p>
                          <p className="mt-1 font-bold text-foreground">
                            {row.leaderName} ({row.leaderStudentId})
                          </p>
                          <p className="text-muted-foreground">
                            {row.leaderProgram} · {formatSemesterShort(row.leaderSemester)} ·{" "}
                            {row.leaderEmail}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px]">
                            <button
                              type="button"
                              onClick={() =>
                                void copyText(row.leaderPhone, "WhatsApp number")
                              }
                              className="inline-flex items-center gap-1 font-mono font-semibold text-foreground hover:text-info"
                            >
                              <Copy className="size-3" />
                              {row.leaderPhone}
                            </button>
                            {row.leaderLinkedIn && (
                              <a
                                href={row.leaderLinkedIn}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-info hover:underline"
                              >
                                LinkedIn <ExternalLink className="size-3" />
                              </a>
                            )}
                            {row.leaderGitHub && (
                              <a
                                href={row.leaderGitHub}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-info hover:underline"
                              >
                                GitHub <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                        </div>

                        <div>
                          <p className="panel-label">
                            Additional Members ({row.members.length})
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {row.members.map((m, i) => (
                              <li
                                key={i}
                                className="rounded-[4px] border border-border bg-surface-nested px-3 py-1.5 text-[12px]"
                              >
                                <strong className="text-foreground">{m.name}</strong>{" "}
                                <span className="text-muted-foreground">
                                  ({m.studentId}) · {m.program} ·{" "}
                                  {formatSemesterShort(m.semester)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="panel-label">
                            Project ({row.projectCategory})
                          </p>
                          <p className="mt-1 text-[14px] font-bold text-foreground">
                            {row.projectTitle}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-foreground/90">
                            {row.projectSummary}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {row.sdgs.map((sdg) => (
                              <Badge key={sdg} variant="info">
                                {sdg}
                              </Badge>
                            ))}
                          </div>
                          {row.videoUrl && (
                            <a
                              href={row.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-info hover:underline"
                            >
                              Watch Project Video <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Right: Payment Proof + Approve/Reject */}
                      <div className="space-y-4 border-t border-border pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                        <div>
                          <p className="panel-label">Payment Screenshot</p>
                          <a
                            href={row.paymentScreenshotUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 block overflow-hidden rounded-[4px] border border-border bg-muted transition-colors hover:border-info"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={row.paymentScreenshotUrl}
                              alt={`Payment proof for ${row.teamName}`}
                              className="max-h-64 w-full object-contain"
                            />
                          </a>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                            <span className="font-mono break-all text-muted-foreground">
                              {row.paymentMethod} · TXN: {row.transactionId}
                              {row.senderName ? ` · ${row.senderName}` : ""}
                            </span>
                            <a
                              href={row.paymentScreenshotUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-info hover:underline"
                            >
                              Open Full Size <ExternalLink className="size-3" />
                            </a>
                          </div>
                        </div>

                        <div className="space-y-2 border-t border-border pt-4">
                          <label
                            htmlFor={`note-${row.id}`}
                            className="panel-label block"
                          >
                            Review Note (required if rejecting)
                          </label>
                          <Textarea
                            id={`note-${row.id}`}
                            className="min-h-20 text-[13px]"
                            value={noteDrafts[row.id] ?? row.adminNote ?? ""}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [row.id]: e.target.value,
                              }))
                            }
                            placeholder="Optional approval note, or reason for rejection..."
                          />

                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => void handleReview(row, "approved")}
                              className="bg-success text-success-foreground hover:bg-success/90"
                            >
                              <Check className="size-3.5" data-icon="inline-start" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => void handleReview(row, "rejected")}
                            >
                              <XCircle className="size-3.5" data-icon="inline-start" />
                              Reject
                            </Button>
                            {row.status !== "pending" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => void handleReview(row, "pending")}
                              >
                                <RotateCcw className="size-3.5" data-icon="inline-start" />
                                Revert to Pending
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
