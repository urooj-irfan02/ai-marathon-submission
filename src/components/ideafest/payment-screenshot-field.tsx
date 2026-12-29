"use client";

import { useRef, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  ImagePlus,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { IMAGE_RULES } from "@/lib/config";
import type { ImageAsset } from "@/lib/validation";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PaymentScreenshotField({
  value,
  onChange,
  onBusyChange,
  error,
}: {
  value: ImageAsset | null;
  onChange: (asset: ImageAsset | null) => void;
  onBusyChange: (busy: boolean) => void;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">(
    "idle",
  );
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);

  function clear() {
    xhrRef.current?.abort();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileName("");
    setStatus("idle");
    setProgress(0);
    setLocalError(null);
    onChange(null);
    onBusyChange(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!IMAGE_RULES.mimeTypes.includes(file.type as (typeof IMAGE_RULES.mimeTypes)[number])) {
      setStatus("error");
      setLocalError("Please upload a JPG, PNG, or WEBP screenshot.");
      return;
    }
    if (file.size > IMAGE_RULES.maxBytes) {
      setStatus("error");
      setLocalError(`Screenshot must be under ${IMAGE_RULES.maxLabel}.`);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setFileName(file.name);
    setStatus("uploading");
    setProgress(0);
    setLocalError(null);
    onChange(null);
    onBusyChange(true);

    try {
      const signRes = await fetch("/api/uploads/sign-ideafest", {
        method: "POST",
      });
      const ticket = await signRes.json();
      if (!signRes.ok) {
        throw new Error(ticket.error ?? "Could not start screenshot upload.");
      }

      const formData = new FormData();
      for (const [k, v] of Object.entries(ticket.fields as Record<string, string>)) {
        formData.append(k, v);
      }
      formData.append("file", file);

      const asset = await new Promise<ImageAsset>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open("POST", ticket.uploadUrl);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setProgress(Math.round((ev.loaded / ev.total) * 100));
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
                format: json.format,
                width: json.width,
                height: json.height,
                bytes: json.bytes,
              });
            } catch {
              reject(new Error("Invalid upload response."));
            }
          } else {
            reject(new Error("Upload failed. Please try again."));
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

      onChange(asset);
      setStatus("done");
      toast.success("Payment screenshot uploaded");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setStatus("error");
      setLocalError(msg);
      onChange(null);
      toast.error("Screenshot upload failed", { description: msg });
    } finally {
      onBusyChange(false);
    }
  }

  const shownError = localError ?? error;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground">
          Payment Screenshot <span className="text-destructive">*</span>
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {IMAGE_RULES.label} · max {IMAGE_RULES.maxLabel}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_RULES.accept}
        className="sr-only"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {previewUrl ? (
        <div className="overflow-hidden rounded-[4px] border border-border bg-surface-nested">
          <div className="flex max-h-64 items-center justify-center bg-muted p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Payment screenshot preview"
              className="max-h-56 rounded-[2px] object-contain"
            />
          </div>
          {status === "uploading" && <Progress value={progress} />}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-foreground">
                {fileName}
              </p>
              <p className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                {status === "uploading" && (
                  <>
                    <LoaderCircle className="size-3 animate-spin text-primary" />
                    Uploading {progress}%...
                  </>
                )}
                {status === "done" && value && (
                  <>
                    <CircleCheck className="size-3 text-success-text" />
                    Uploaded · {formatBytes(value.bytes)}
                  </>
                )}
                {status === "error" && (
                  <>
                    <CircleAlert className="size-3 text-destructive-text" />
                    {localError}
                  </>
                )}
              </p>
            </div>
            <div className="flex w-full items-center gap-1.5 sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => inputRef.current?.click()}
              >
                Replace
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive-text hover:bg-destructive/15"
                onClick={clear}
              >
                <Trash2 className="size-3.5" data-icon="inline-start" />
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-border bg-surface-nested px-4 py-8 text-center transition-colors duration-100 hover:border-info hover:bg-surface-floating/50"
        >
          <span className="flex size-10 items-center justify-center rounded-[4px] border border-border bg-card text-info">
            <ImagePlus className="size-5" aria-hidden />
          </span>
          <span className="text-[13px] font-semibold text-foreground">
            Click to upload payment proof screenshot
          </span>
          <span className="text-[11px] text-muted-foreground">
            Make sure Transaction ID, amount (PKR 500), and date are clearly visible
          </span>
        </button>
      )}

      {shownError && (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-[12px] font-medium text-destructive-text"
        >
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{shownError}</span>
        </p>
      )}
    </div>
  );
}
