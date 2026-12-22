"use client";

import { useRef, useState } from "react";
import JSZip from "jszip";
import {
  CircleAlert,
  CircleCheck,
  FileArchive,
  FolderUp,
  LoaderCircle,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { ZipAssetInput } from "@/lib/hackverse-validation";

const MAX_CLEAN_ZIP_BYTES = 10 * 1024 * 1024; // 10 MB

const EXCLUDED_DIRS = new Set([
  "node_modules",
  ".next",
  "dist",
  "build",
  "out",
  ".venv",
  "venv",
  "env",
  "__pycache__",
  ".pytest_cache",
  ".git",
  ".turbo",
  ".vercel",
  "coverage",
  ".idea",
  ".vscode",
  "target",
]);

function shouldExcludePath(rawPath: string): boolean {
  const normalized = rawPath.replace(/\\/g, "/");
  const parts = normalized.split("/").filter(Boolean);
  for (const part of parts) {
    const lower = part.toLowerCase();
    if (EXCLUDED_DIRS.has(lower)) return true;
  }
  const filename = parts[parts.length - 1]?.toLowerCase() ?? "";
  if (filename === ".ds_store" || filename === "thumbs.db") return true;
  // Strip secret env files while keeping .env.example / .env.sample safe.
  if (
    filename === ".env" ||
    (filename.startsWith(".env.") &&
      !filename.endsWith(".example") &&
      !filename.endsWith(".sample") &&
      !filename.endsWith(".template"))
  ) {
    return true;
  }
  return false;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface PackSummary {
  includedFiles: number;
  skippedEntries: number;
  cleanBytes: number;
  originalName: string;
}

export function ZipUploadField({
  value,
  existingZip,
  disabled = false,
  onChange,
  onBusyChange,
  error,
}: {
  value: ZipAssetInput | null;
  existingZip?: { name: string | null; url: string | null; bytes: number | null };
  disabled?: boolean;
  onChange: (asset: ZipAssetInput | null) => void;
  onBusyChange: (busy: boolean) => void;
  error?: string;
}) {
  const zipInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  const [status, setStatus] = useState<
    "idle" | "packing" | "uploading" | "done" | "error"
  >("idle");
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [summary, setSummary] = useState<PackSummary | null>(null);

  async function uploadCleanBlob(blob: Blob, packSummary: PackSummary) {
    if (blob.size > MAX_CLEAN_ZIP_BYTES) {
      const msg = `Clean ZIP is ${formatBytes(blob.size)}, which exceeds the 10 MB limit. Remove large datasets/videos or share via Google Drive link below.`;
      setStatus("error");
      setMessage(msg);
      onBusyChange(false);
      toast.error("ZIP is too large", { description: msg });
      return;
    }

    setStatus("uploading");
    setProgress(0);
    setSummary(packSummary);

    try {
      const signRes = await fetch("/api/uploads/sign-zip", { method: "POST" });
      const ticket = await signRes.json();
      if (!signRes.ok) {
        throw new Error(ticket.error ?? "Could not start ZIP upload.");
      }

      const formData = new FormData();
      for (const [k, v] of Object.entries(ticket.fields as Record<string, string>)) {
        formData.append(k, v);
      }
      formData.append("file", blob, packSummary.originalName);

      const uploaded = await new Promise<ZipAssetInput>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open("POST", ticket.uploadUrl);
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        };
        xhr.onload = () => {
          xhrRef.current = null;
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const json = JSON.parse(xhr.responseText);
              resolve({
                publicId: json.public_id,
                version: json.version,
                signature: json.signature,
                bytes: json.bytes,
                originalName: packSummary.originalName,
              });
            } catch {
              reject(new Error("Invalid response from upload server."));
            }
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err?.error?.message ?? "Upload failed."));
            } catch {
              reject(new Error("Upload failed. Please try again."));
            }
          }
        };
        xhr.onerror = () => {
          xhrRef.current = null;
          reject(new Error("Network error during upload."));
        };
        xhr.onabort = () => {
          xhrRef.current = null;
          reject(new Error("Upload cancelled."));
        };
        xhr.send(formData);
      });

      onChange(uploaded);
      setStatus("done");
      setMessage(null);
      toast.success("Clean project ZIP uploaded", {
        description: `${packSummary.includedFiles} files (${formatBytes(uploaded.bytes)})`,
      });
    } catch (caught) {
      const msg =
        caught instanceof Error ? caught.message : "Could not upload ZIP.";
      setStatus("error");
      setMessage(msg);
      onChange(null);
      toast.error("ZIP upload failed", { description: msg });
    } finally {
      onBusyChange(false);
    }
  }

  async function handleZipFile(file: File | undefined) {
    if (!file || disabled) return;
    if (!file.name.toLowerCase().endsWith(".zip")) {
      setStatus("error");
      setMessage("Please select a .zip archive or use Pick Project Folder.");
      return;
    }

    onBusyChange(true);
    setStatus("packing");
    setMessage("Inspecting ZIP and stripping node_modules, .venv, .next, .git, and .env...");

    try {
      const source = await JSZip.loadAsync(file);
      const cleanZip = new JSZip();
      let includedFiles = 0;
      let skippedEntries = 0;

      const entries = Object.values(source.files);
      for (const entry of entries) {
        if (entry.dir) continue;
        if (shouldExcludePath(entry.name)) {
          skippedEntries++;
          continue;
        }
        const data = await entry.async("uint8array");
        cleanZip.file(entry.name, data);
        includedFiles++;
      }

      if (includedFiles === 0) {
        throw new Error(
          "No source files remained after removing excluded folders.",
        );
      }

      const blob = await cleanZip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      const base = file.name.replace(/\.zip$/i, "").slice(0, 120) || "project";
      await uploadCleanBlob(blob, {
        includedFiles,
        skippedEntries,
        cleanBytes: blob.size,
        originalName: `${base}.zip`,
      });
    } catch (caught) {
      const msg =
        caught instanceof Error ? caught.message : "Could not read ZIP file.";
      setStatus("error");
      setMessage(msg);
      onBusyChange(false);
    }
  }

  async function handleFolderFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || disabled) return;
    onBusyChange(true);
    setStatus("packing");
    setMessage("Cleaning folder and creating ZIP (skipping node_modules, .venv, .next, .git, .env)...");

    try {
      const cleanZip = new JSZip();
      let includedFiles = 0;
      let skippedEntries = 0;
      let rootName = "project";

      for (const file of Array.from(fileList)) {
        const relPath =
          (file as File & { webkitRelativePath?: string }).webkitRelativePath ||
          file.name;
        const firstSegment = relPath.split("/")[0];
        if (firstSegment) rootName = firstSegment.slice(0, 80);

        if (shouldExcludePath(relPath)) {
          skippedEntries++;
          continue;
        }
        cleanZip.file(relPath, file);
        includedFiles++;
      }

      if (includedFiles === 0) {
        throw new Error(
          "No source files found after excluding heavy/secret folders.",
        );
      }

      const blob = await cleanZip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      await uploadCleanBlob(blob, {
        includedFiles,
        skippedEntries,
        cleanBytes: blob.size,
        originalName: `${rootName}-clean.zip`,
      });
    } catch (caught) {
      const msg =
        caught instanceof Error ? caught.message : "Could not zip folder.";
      setStatus("error");
      setMessage(msg);
      onBusyChange(false);
    }
  }

  function clearUpload() {
    xhrRef.current?.abort();
    onChange(null);
    setStatus("idle");
    setProgress(0);
    setMessage(null);
    setSummary(null);
    if (zipInputRef.current) zipInputRef.current.value = "";
    if (folderInputRef.current) folderInputRef.current.value = "";
  }

  const busy = status === "packing" || status === "uploading";

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground">
          Upload Clean Project ZIP{" "}
          <span className="font-normal text-muted-foreground">(max 10 MB)</span>
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-success-text">
          <ShieldCheck className="size-3" aria-hidden />
          Auto-strips node_modules, .venv, .next, .git, .env
        </span>
      </div>

      {/* Hidden file pickers */}
      <input
        ref={zipInputRef}
        type="file"
        accept=".zip,application/zip"
        className="sr-only"
        disabled={disabled || busy}
        onChange={(e) => {
          void handleZipFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={folderInputRef}
        type="file"
        className="sr-only"
        disabled={disabled || busy}
        // @ts-expect-error webkitdirectory is supported by Chromium, Firefox, Safari
        webkitdirectory=""
        directory=""
        multiple
        onChange={(e) => {
          void handleFolderFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div className="rounded-[4px] border border-dashed border-border bg-surface-nested p-4">
        {value && status === "done" && summary ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-success/15 text-success-text">
                <CircleCheck className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-foreground">
                  {value.originalName}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {summary.includedFiles} files · {formatBytes(value.bytes)} ·{" "}
                  {summary.skippedEntries} excluded entries skipped
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive-text hover:bg-destructive/15"
              onClick={clearUpload}
            >
              <Trash2 className="size-3.5" data-icon="inline-start" aria-hidden />
              Remove
            </Button>
          </div>
        ) : busy ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden />
                {status === "packing"
                  ? "Cleaning and zipping project..."
                  : `Uploading clean ZIP (${progress}%)...`}
              </span>
              <Button type="button" variant="ghost" size="xs" onClick={clearUpload}>
                Cancel
              </Button>
            </div>
            {status === "uploading" && <Progress value={progress} />}
            {message && (
              <p className="text-[11px] text-muted-foreground">{message}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card text-info">
                <FileArchive className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-foreground">
                  No GitHub account needed
                </p>
                <p className="text-[12px] text-muted-foreground">
                  Pick your project folder (recommended) or a .zip archive.
                  Heavy folders and .env secrets are removed before upload.
                </p>
                {existingZip?.url && !value && (
                  <p className="mt-1 font-mono text-[11px] text-success-text">
                    Previously uploaded: {existingZip.name ?? "project.zip"}{" "}
                    {existingZip.bytes ? `(${formatBytes(existingZip.bytes)})` : ""}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => folderInputRef.current?.click()}
              >
                <FolderUp className="size-3.5" data-icon="inline-start" aria-hidden />
                Pick Folder
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={disabled}
                onClick={() => zipInputRef.current?.click()}
              >
                <Upload className="size-3.5" data-icon="inline-start" aria-hidden />
                Pick .zip
              </Button>
            </div>
          </div>
        )}
      </div>

      {(message && status === "error") || error ? (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-[12px] font-medium text-destructive-text"
        >
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{status === "error" && message ? message : error}</span>
        </p>
      ) : null}
    </div>
  );
}
