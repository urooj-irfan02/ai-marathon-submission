"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Flame,
  LoaderCircle,
  Lock,
  Save,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteHackathonAction,
  deletePromptForgeAction,
  saveEventSettingsAction,
} from "@/actions/hackverse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  HACKATHON_DOMAINS,
  PROMPT_FORGE_SEMESTERS,
  formatSemesterShort,
  type HackathonPhase,
  type PromptSlot,
} from "@/lib/config";
import type {
  EventSettings,
  HackathonSubmissionRow,
  HackverseStats,
  PromptForgeSubmissionRow,
} from "@/lib/db/hackverse";
import { cn } from "@/lib/utils";

export function HackverseAdminClient({
  initialSettings,
  initialHackathonRows,
  initialPromptForgeRows,
  stats,
}: {
  initialSettings: EventSettings;
  initialHackathonRows: HackathonSubmissionRow[];
  initialPromptForgeRows: PromptForgeSubmissionRow[];
  stats: HackverseStats;
}) {
  const router = useRouter();

  /* Live Event Controls State */
  const [hackathonPhase, setHackathonPhase] = useState<HackathonPhase>(
    initialSettings.hackathonPhase,
  );
  const [promptForgeOpen, setPromptForgeOpen] = useState<boolean>(
    initialSettings.promptForgeOpen,
  );
  const [activePromptSlot, setActivePromptSlot] = useState<PromptSlot>(
    initialSettings.activePromptSlot,
  );
  const [slot1Title, setSlot1Title] = useState(initialSettings.slot1Title);
  const [slot1Scenario, setSlot1Scenario] = useState(
    initialSettings.slot1Scenario,
  );
  const [slot2Title, setSlot2Title] = useState(initialSettings.slot2Title);
  const [slot2Scenario, setSlot2Scenario] = useState(
    initialSettings.slot2Scenario,
  );
  const [slot3Title, setSlot3Title] = useState(initialSettings.slot3Title);
  const [slot3Scenario, setSlot3Scenario] = useState(
    initialSettings.slot3Scenario,
  );
  const [editingSlot, setEditingSlot] = useState<PromptSlot>(
    initialSettings.activePromptSlot,
  );
  const [saving, setSaving] = useState(false);

  /* Tab & Filter State */
  const [tab, setTab] = useState<"hackathon" | "prompt-forge">("hackathon");
  const [hkRows, setHkRows] = useState(initialHackathonRows);
  const [pfRows, setPfRows] = useState(initialPromptForgeRows);

  const [hkStatus, setHkStatus] = useState<"all" | "phase1" | "complete">("all");
  const [hkDomain, setHkDomain] = useState("");
  const [hkQuery, setHkQuery] = useState("");
  const [expandedHkId, setExpandedHkId] = useState<string | null>(null);

  const [pfSlot, setPfSlot] = useState<number | "all">("all");
  const [pfSemester, setPfSemester] = useState<number | "all">("all");
  const [pfFlaggedOnly, setPfFlaggedOnly] = useState(false);
  const [pfQuery, setPfQuery] = useState("");
  const [expandedPfId, setExpandedPfId] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function saveSettings(overrides?: {
    hackathonPhase?: HackathonPhase;
    promptForgeOpen?: boolean;
    activePromptSlot?: PromptSlot;
  }) {
    setSaving(true);
    const payload = {
      hackathonPhase: overrides?.hackathonPhase ?? hackathonPhase,
      promptForgeOpen: overrides?.promptForgeOpen ?? promptForgeOpen,
      activePromptSlot: overrides?.activePromptSlot ?? activePromptSlot,
      slot1Title,
      slot1Scenario,
      slot2Title,
      slot2Scenario,
      slot3Title,
      slot3Scenario,
    };
    try {
      const result = await saveEventSettingsAction(payload);
      if (!result.ok) {
        toast.error("Could not save settings", { description: result.message });
        return;
      }
      setHackathonPhase(result.data.hackathonPhase);
      setPromptForgeOpen(result.data.promptForgeOpen);
      setActivePromptSlot(result.data.activePromptSlot);
      toast.success("Hackverse live settings updated");
      router.refresh();
    } catch {
      toast.error("Network error while saving settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteHk(id: string, refId: string) {
    if (!window.confirm(`Delete AI Hackathon submission ${refId}?`)) return;
    setDeletingId(id);
    try {
      const result = await deleteHackathonAction(id);
      if (!result.ok) {
        toast.error("Delete failed", { description: result.message });
        return;
      }
      setHkRows((prev) => prev.filter((r) => r.id !== id));
      toast.success(result.data.message);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeletePf(id: string, refId: string) {
    if (!window.confirm(`Delete Prompt Forge submission ${refId}?`)) return;
    setDeletingId(id);
    try {
      const result = await deletePromptForgeAction(id);
      if (!result.ok) {
        toast.error("Delete failed", { description: result.message });
        return;
      }
      setPfRows((prev) => prev.filter((r) => r.id !== id));
      toast.success(result.data.message);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  const filteredHk = useMemo(() => {
    const q = hkQuery.trim().toLowerCase();
    return hkRows.filter((row) => {
      if (hkStatus === "phase1" && row.phase2SubmittedAt) return false;
      if (hkStatus === "complete" && !row.phase2SubmittedAt) return false;
      if (hkDomain && row.domain !== hkDomain) return false;
      if (!q) return true;
      return (
        row.studentName.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.studentId.toLowerCase().includes(q) ||
        row.referenceId.toLowerCase().includes(q) ||
        row.problemTitle.toLowerCase().includes(q)
      );
    });
  }, [hkRows, hkStatus, hkDomain, hkQuery]);

  const filteredPf = useMemo(() => {
    const q = pfQuery.trim().toLowerCase();
    return pfRows.filter((row) => {
      if (pfSlot !== "all" && row.slot !== pfSlot) return false;
      if (pfSemester !== "all" && row.semester !== pfSemester) return false;
      if (pfFlaggedOnly && !row.similarityFlag) return false;
      if (!q) return true;
      return (
        row.studentName.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.studentId.toLowerCase().includes(q) ||
        row.referenceId.toLowerCase().includes(q)
      );
    });
  }, [pfRows, pfSlot, pfSemester, pfFlaggedOnly, pfQuery]);

  const slotTitle =
    editingSlot === 1
      ? slot1Title
      : editingSlot === 2
        ? slot2Title
        : slot3Title;
  const slotScenario =
    editingSlot === 1
      ? slot1Scenario
      : editingSlot === 2
        ? slot2Scenario
        : slot3Scenario;
  const setSlotTitle =
    editingSlot === 1
      ? setSlot1Title
      : editingSlot === 2
        ? setSlot2Title
        : setSlot3Title;
  const setSlotScenario =
    editingSlot === 1
      ? setSlot1Scenario
      : editingSlot === 2
        ? setSlot2Scenario
        : setSlot3Scenario;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="panel-label">Live Event Control</span>
            <Badge variant="default" className="gap-1">
              <Flame className="size-3" aria-hidden />
              Hackverse
            </Badge>
          </div>
          <h1 className="mt-1.5 text-[24px] font-bold text-foreground">
            Hackverse Controls &amp; Submissions
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Switch AI Hackathon phases, manage Prompt Forge slot scenarios, and
            inspect merged student records.
          </p>
        </div>

        <Button
          type="button"
          variant="brand"
          size="lg"
          disabled={saving}
          onClick={() => void saveSettings()}
        >
          {saving ? (
            <LoaderCircle className="size-4 animate-spin" data-icon="inline-start" aria-hidden />
          ) : (
            <Save className="size-4" data-icon="inline-start" aria-hidden />
          )}
          Save All Settings
        </Button>
      </div>

      {/* Live Stats Strip */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Hackathon Total</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-foreground">
            {stats.hackathonTotal}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Phase 1 Only</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-warning-text">
            {stats.hackathonPhase1Only}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Complete (Merged)</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-success-text">
            {stats.hackathonComplete}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Prompt Forge</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-foreground">
            {stats.promptForgeTotal}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Slots (1 / 2 / 3)</dt>
          <dd className="mt-1.5 font-mono text-[18px] font-bold text-info">
            {stats.slotCounts[1]} / {stats.slotCounts[2]} / {stats.slotCounts[3]}
          </dd>
        </div>
        <div className="rounded-[4px] border border-border bg-card p-3.5">
          <dt className="panel-label">Copy Flags (&gt;50%)</dt>
          <dd className="mt-1.5 font-mono text-[22px] font-bold text-destructive-text">
            {stats.promptForgeFlagged}
          </dd>
        </div>
      </dl>

      {/* Two-Column Live Control Panel */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* AI Hackathon Phase Switcher */}
        <section className="rounded-[4px] border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" aria-hidden />
              <h2 className="text-[15px] font-bold text-foreground">
                AI Hackathon Phase Control
              </h2>
            </div>
            <Badge
              variant={
                hackathonPhase === "phase1"
                  ? "success"
                  : hackathonPhase === "phase2"
                    ? "info"
                    : "warning"
              }
            >
              {hackathonPhase === "closed"
                ? "Closed"
                : hackathonPhase === "phase1"
                  ? "Phase 1 Live"
                  : "Phase 2 Live"}
            </Badge>
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">
            Open Phase 1 during Hour 1 to collect and lock solo problem
            statements. Switch to Phase 2 afterwards so students merge their
            final project links into the same row.
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {(
              [
                ["closed", "Closed", "Pause forms"],
                ["phase1", "Phase 1 Open", "Problem lock"],
                ["phase2", "Phase 2 Open", "Final project"],
              ] as [HackathonPhase, string, string][]
            ).map(([phase, label, hint]) => {
              const active = hackathonPhase === phase;
              return (
                <button
                  key={phase}
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setHackathonPhase(phase);
                    void saveSettings({ hackathonPhase: phase });
                  }}
                  className={cn(
                    "rounded-[4px] border p-3 text-left transition-colors duration-100",
                    active
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-surface-nested text-muted-foreground hover:bg-surface-floating hover:text-foreground",
                  )}
                >
                  <p className="text-[13px] font-bold">{label}</p>
                  <p className="mt-0.5 text-[11px] opacity-80">{hint}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Prompt Forge Live Control */}
        <section className="rounded-[4px] border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="size-4 text-primary" aria-hidden />
              <h2 className="text-[15px] font-bold text-foreground">
                Prompt Forge Slot Control
              </h2>
            </div>
            <Badge variant={promptForgeOpen ? "success" : "warning"}>
              {promptForgeOpen
                ? `Open · Slot ${activePromptSlot}`
                : "Closed"}
            </Badge>
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">
            Choose which slot scenario is visible to students and open or close
            submissions. Past submissions keep a snapshot of their exact
            scenario.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={promptForgeOpen ? "destructive" : "brand"}
              size="lg"
              disabled={saving}
              onClick={() => {
                const next = !promptForgeOpen;
                setPromptForgeOpen(next);
                void saveSettings({ promptForgeOpen: next });
              }}
            >
              {promptForgeOpen ? (
                <>
                  <Lock className="size-3.5" data-icon="inline-start" aria-hidden />
                  Close Submissions
                </>
              ) : (
                "Open Submissions"
              )}
            </Button>

            <div className="flex items-center gap-1 rounded-[4px] border border-border bg-surface-nested p-1">
              {([1, 2, 3] as PromptSlot[]).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setActivePromptSlot(slot);
                    setEditingSlot(slot);
                    void saveSettings({ activePromptSlot: slot });
                  }}
                  className={cn(
                    "rounded-[2px] px-3 py-1 text-[12px] font-semibold transition-colors duration-100",
                    activePromptSlot === slot
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-surface-floating hover:text-foreground",
                  )}
                >
                  Slot {slot}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Scenario Editor for Slots 1, 2, 3 */}
      <section className="rounded-[4px] border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-nested px-4 py-2.5">
          <div className="flex items-center gap-1">
            {([1, 2, 3] as PromptSlot[]).map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setEditingSlot(slot)}
                className={cn(
                  "rounded-[2px] px-3 py-1 text-[12px] font-semibold transition-colors duration-100",
                  editingSlot === slot
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Edit Slot {slot}
                {activePromptSlot === slot && (
                  <span className="ml-1.5 inline-block size-1.5 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </div>
          <span className="panel-label">
            Active live slot: Slot {activePromptSlot}
          </span>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label htmlFor="slot-title" className="panel-label mb-1.5 block">
              Slot {editingSlot} Scenario Title
            </label>
            <Input
              id="slot-title"
              value={slotTitle}
              onChange={(e) => setSlotTitle(e.target.value)}
              placeholder={`Title for Slot ${editingSlot} scenario`}
            />
          </div>
          <div>
            <label htmlFor="slot-body" className="panel-label mb-1.5 block">
              Slot {editingSlot} Scenario Text (shown to students)
            </label>
            <Textarea
              id="slot-body"
              className="min-h-32"
              value={slotScenario}
              onChange={(e) => setSlotScenario(e.target.value)}
              placeholder="Describe the engineering scenario, stakeholders, local constraints, and limits for this slot..."
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="default"
              size="lg"
              disabled={saving}
              onClick={() => void saveSettings()}
            >
              <Save className="size-3.5" data-icon="inline-start" aria-hidden />
              Save Slot Scenarios
            </Button>
          </div>
        </div>
      </section>

      {/* Submissions Tabs */}
      <section className="overflow-hidden rounded-[4px] border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-nested px-4 py-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setTab("hackathon")}
              className={cn(
                "rounded-[2px] px-3 py-1.5 text-[13px] font-semibold transition-colors duration-100",
                tab === "hackathon"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              AI Hackathon ({hkRows.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("prompt-forge")}
              className={cn(
                "rounded-[2px] px-3 py-1.5 text-[13px] font-semibold transition-colors duration-100",
                tab === "prompt-forge"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Prompt Forge ({pfRows.length})
            </button>
          </div>

          <Button asChild variant="outline" size="sm">
            <a
              href={`/api/admin/hackverse/export?type=${tab}`}
              download
            >
              <Download className="size-3.5" data-icon="inline-start" aria-hidden />
              Export CSV
            </a>
          </Button>
        </div>

        {tab === "hackathon" ? (
          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  value={hkQuery}
                  onChange={(e) => setHkQuery(e.target.value)}
                  placeholder="Search name, email, ID, ref or title..."
                  className="pl-8"
                />
              </div>
              <select
                value={hkStatus}
                onChange={(e) =>
                  setHkStatus(e.target.value as "all" | "phase1" | "complete")
                }
                className="h-8 rounded-[4px] border border-border bg-card px-2 text-[13px] text-foreground"
              >
                <option value="all">All Statuses</option>
                <option value="phase1">Phase 1 Only</option>
                <option value="complete">Complete (Merged)</option>
              </select>
              <select
                value={hkDomain}
                onChange={(e) => setHkDomain(e.target.value)}
                className="h-8 rounded-[4px] border border-border bg-card px-2 text-[13px] text-foreground"
              >
                <option value="">All Domains</option>
                {HACKATHON_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {filteredHk.length === 0 ? (
              <p className="rounded-[4px] border border-dashed border-border py-12 text-center text-[13px] text-muted-foreground">
                No AI Hackathon submissions match the current filters.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredHk.map((row) => {
                  const expanded = expandedHkId === row.id;
                  return (
                    <article
                      key={row.id}
                      className="overflow-hidden rounded-[4px] border border-border bg-surface-nested"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedHkId(expanded ? null : row.id)
                          }
                          className="flex flex-1 min-w-0 items-center gap-3 text-left"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                {row.referenceId}
                              </span>
                              <Badge
                                variant={
                                  row.phase2SubmittedAt ? "success" : "warning"
                                }
                              >
                                {row.phase2SubmittedAt
                                  ? "Complete"
                                  : "Phase 1 Only"}
                              </Badge>
                              <Badge variant="outline">{row.domain}</Badge>
                            </div>
                            <p className="mt-1 truncate text-[14px] font-bold text-foreground">
                              {row.studentName}{" "}
                              <span className="font-normal text-muted-foreground">
                                ({row.studentId}) · {row.problemTitle}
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
                          disabled={deletingId === row.id}
                          onClick={() =>
                            void handleDeleteHk(row.id, row.referenceId)
                          }
                          className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive-text"
                          aria-label={`Delete ${row.referenceId}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>

                      {expanded && (
                        <div className="grid gap-4 border-t border-border bg-card p-4 lg:grid-cols-2">
                          <div className="space-y-3 text-[13px]">
                            <p className="panel-label flex items-center gap-1.5">
                              <Lock className="size-3 text-warning-text" />
                              Phase 1 (Locked Problem Statement)
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {row.email} · Submitted{" "}
                              {new Date(row.phase1SubmittedAt).toLocaleString()}
                            </p>
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground">
                                Problem Statement
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-foreground/90">
                                {row.problemStatement}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground">
                                AI Usage Plan
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-foreground/90">
                                {row.aiUsagePlan}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3 border-t border-border pt-4 text-[13px] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
                            <p className="panel-label">
                              Phase 2 (Merged Project Submission)
                            </p>
                            {!row.phase2SubmittedAt ? (
                              <p className="text-muted-foreground">
                                Waiting for Phase 2 project update.
                              </p>
                            ) : (
                              <>
                                <p className="text-xs text-muted-foreground">
                                  Updated{" "}
                                  {new Date(
                                    row.phase2SubmittedAt,
                                  ).toLocaleString()}
                                </p>
                                <p className="text-[14px] font-bold text-foreground">
                                  {row.projectTitle}
                                </p>
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground">
                                    Solution Summary
                                  </p>
                                  <p className="mt-1 whitespace-pre-wrap text-foreground/90">
                                    {row.solutionSummary}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground">
                                    AI Implementation
                                  </p>
                                  <p className="mt-1 whitespace-pre-wrap text-foreground/90">
                                    {row.aiImplementationDetails}
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
                                  {row.sourceZipUrl && (
                                    <a
                                      href={`/api/admin/hackverse/download-zip/${row.id}`}
                                      className="inline-flex items-center gap-1 text-success-text hover:underline"
                                    >
                                      Download ZIP ({row.sourceZipName ?? "project.zip"}
                                      {row.sourceZipBytes
                                        ? `, ${(row.sourceZipBytes / (1024 * 1024)).toFixed(2)} MB`
                                        : ""}
                                      ) <Download className="size-3" />
                                    </a>
                                  )}
                                  {row.repoUrl && (
                                    <a
                                      href={row.repoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-info hover:underline"
                                    >
                                      Source Link <ExternalLink className="size-3" />
                                    </a>
                                  )}
                                  {row.demoUrl && (
                                    <a
                                      href={row.demoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-info hover:underline"
                                    >
                                      Demo <ExternalLink className="size-3" />
                                    </a>
                                  )}
                                  {row.presentationUrl && (
                                    <a
                                      href={row.presentationUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-info hover:underline"
                                    >
                                      Slides <ExternalLink className="size-3" />
                                    </a>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  value={pfQuery}
                  onChange={(e) => setPfQuery(e.target.value)}
                  placeholder="Search name, email, ID or ref..."
                  className="pl-8"
                />
              </div>
              <select
                value={pfSlot}
                onChange={(e) =>
                  setPfSlot(
                    e.target.value === "all" ? "all" : Number(e.target.value),
                  )
                }
                className="h-8 rounded-[4px] border border-border bg-card px-2 text-[13px] text-foreground"
              >
                <option value="all">All Slots</option>
                <option value="1">Slot 1</option>
                <option value="2">Slot 2</option>
                <option value="3">Slot 3</option>
              </select>
              <select
                value={pfSemester}
                onChange={(e) =>
                  setPfSemester(
                    e.target.value === "all" ? "all" : Number(e.target.value),
                  )
                }
                className="h-8 rounded-[4px] border border-border bg-card px-2 text-[13px] text-foreground"
              >
                <option value="all">All Semesters</option>
                {PROMPT_FORGE_SEMESTERS.map((sem) => (
                  <option key={sem} value={String(sem)}>
                    {formatSemesterShort(sem)}
                  </option>
                ))}
              </select>
              <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[4px] border border-border bg-card px-2.5 text-[12px] font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={pfFlaggedOnly}
                  onChange={(e) => setPfFlaggedOnly(e.target.checked)}
                />
                Flagged (&gt;50% copy)
              </label>
            </div>

            {filteredPf.length === 0 ? (
              <p className="rounded-[4px] border border-dashed border-border py-12 text-center text-[13px] text-muted-foreground">
                No Prompt Forge submissions match the current filters.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredPf.map((row) => {
                  const expanded = expandedPfId === row.id;
                  return (
                    <article
                      key={row.id}
                      className="overflow-hidden rounded-[4px] border border-border bg-surface-nested"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPfId(expanded ? null : row.id)
                          }
                          className="flex flex-1 min-w-0 items-center gap-3 text-left"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                {row.referenceId}
                              </span>
                              <Badge variant="info">Slot {row.slot}</Badge>
                              <Badge variant="outline">
                                {formatSemesterShort(row.semester)}
                              </Badge>
                              <Badge
                                variant={
                                  row.wordCount >= 300 && row.wordCount <= 600
                                    ? "success"
                                    : "warning"
                                }
                                className="font-mono"
                              >
                                {row.wordCount}w
                              </Badge>
                              {row.similarityFlag && (
                                <Badge variant="destructive" className="gap-1">
                                  <TriangleAlert className="size-3" />
                                  {row.similarityPercent}% copy
                                </Badge>
                              )}
                            </div>
                            <p className="mt-1 truncate text-[14px] font-bold text-foreground">
                              {row.studentName}{" "}
                              <span className="font-normal text-muted-foreground">
                                ({row.studentId}) · {row.program}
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
                          disabled={deletingId === row.id}
                          onClick={() =>
                            void handleDeletePf(row.id, row.referenceId)
                          }
                          className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive-text"
                          aria-label={`Delete ${row.referenceId}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>

                      {expanded && (
                        <div className="space-y-4 border-t border-border bg-card p-4 text-[13px]">
                          <div className="rounded-[4px] border border-border bg-surface-nested p-3">
                            <p className="panel-label">
                              Scenario Snapshot (Slot {row.slot}:{" "}
                              {row.scenarioTitleSnapshot})
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                              {row.scenarioTextSnapshot}
                            </p>
                          </div>
                          <div>
                            <p className="panel-label">
                              Submitted Prompt ({row.wordCount} words,{" "}
                              {row.similarityPercent}% overlap)
                            </p>
                            <p className="mt-2 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-foreground">
                              {row.promptText}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {row.email} · Submitted{" "}
                            {new Date(row.createdAt).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
