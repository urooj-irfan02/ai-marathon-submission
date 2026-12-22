"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type DragEvent,
  type Ref,
} from "react";
import {
  CircleAlert,
  CircleCheck,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  Replace,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { FieldError, describedBy, errorId } from "@/components/submission/form-field";
import { IMAGE_RULES, type SegmentId } from "@/lib/config";
import {
  UploadError,
  formatBytes,
  uploadImage,
  validateImageFile,
} from "@/lib/upload-client";
import type { ImageAsset } from "@/lib/validation";
import { cn } from "@/lib/utils";

type UploadState =
  | { status: "empty" }
  | { status: "uploading"; progress: number }
  | { status: "done" }
  | { status: "failed"; message: string };

interface Selected {
  file: File;
  previewUrl: string;
}

export interface ImageUploadHandle {
  focus: () => void;
}

interface ImageUploadFieldProps {
  id: string;
  /** Stable key reported back through onBusyChange. */
  fieldKey: string;
  label: string;
  segment: SegmentId;
  /** The finished Cloudinary asset (form value), or null. */
  value: ImageAsset | null;
  onChange: (asset: ImageAsset | null) => void;
  onBusyChange: (key: string, busy: boolean) => void;
  /** Validation error from the form (e.g. "Please upload an image"). */
  error?: string;
  required?: boolean;
  ref?: Ref<ImageUploadHandle>;
}

/**
 * One image slot: pick or drop a file, see a preview immediately, watch the
 * direct-to-Cloudinary upload progress, then replace or remove it. The parent
 * form only ever sees a finished `ImageAsset` (or null).
 */
export function ImageUploadField({
  id,
  fieldKey,
  label,
  segment,
  value,
  onChange,
  onBusyChange,
  error,
  required,
  ref,
}: ImageUploadFieldProps) {
  const [state, setState] = useState<UploadState>({ status: "empty" });
  const [selected, setSelected] = useState<Selected | null>(null);
  const [rejection, setRejection] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewRef = useRef<string | null>(null);

  // Keep the latest callbacks without re-creating the handlers that use them.
  const onChangeRef = useRef(onChange);
  const onBusyChangeRef = useRef(onBusyChange);
  useEffect(() => {
    onChangeRef.current = onChange;
    onBusyChangeRef.current = onBusyChange;
  });

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  const releasePreview = useCallback(() => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
  }, []);

  // Report busy state upward so the form can hold back its submit button.
  const uploading = state.status === "uploading";
  useEffect(() => {
    onBusyChangeRef.current(fieldKey, uploading);
  }, [fieldKey, uploading]);

  // Cancel any in-flight upload and free the preview when the slot goes away.
  useEffect(() => {
    const key = fieldKey;
    return () => {
      abortRef.current?.abort();
      releasePreview();
      onBusyChangeRef.current(key, false);
    };
  }, [fieldKey, releasePreview]);

  const startUpload = useCallback(
    async (file: File) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      releasePreview();
      const previewUrl = URL.createObjectURL(file);
      previewRef.current = previewUrl;

      setRejection(null);
      setSelected({ file, previewUrl });
      setState({ status: "uploading", progress: 0 });
      onChangeRef.current(null);

      try {
        const asset = await uploadImage(file, segment, {
          signal: controller.signal,
          onProgress: (progress) =>
            setState((current) =>
              current.status === "uploading" ? { status: "uploading", progress } : current,
            ),
        });
        if (controller.signal.aborted) return;
        setState({ status: "done" });
        onChangeRef.current(asset);
      } catch (caught) {
        if (controller.signal.aborted) return;
        const message =
          caught instanceof UploadError
            ? caught.message
            : "The upload failed. Please try again.";
        setState({ status: "failed", message });
        toast.error("Image upload failed", { description: message });
      }
    },
    [segment, releasePreview],
  );

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      const file = files?.[0];
      if (!file) return;
      const problem = await validateImageFile(file);
      if (problem) {
        // Keep whatever is already uploaded; just explain why this file was refused.
        setRejection(problem);
        return;
      }
      await startUpload(file);
    },
    [startUpload],
  );

  const remove = useCallback(() => {
    abortRef.current?.abort();
    releasePreview();
    setSelected(null);
    setRejection(null);
    setState({ status: "empty" });
    onChangeRef.current(null);
    if (inputRef.current) inputRef.current.value = "";
  }, [releasePreview]);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFiles(event.dataTransfer.files);
  };

  const formError = state.status === "empty" ? error : undefined;
  const shownError = rejection ?? formError;
  const hasImage = selected !== null && value !== null;

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-[0.9rem]">
        {label}
        {required && (
          <>
            <span aria-hidden className="-ml-1 text-destructive">
              *
            </span>
            <span className="sr-only">(required)</span>
          </>
        )}
      </Label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_RULES.accept}
        className="peer sr-only"
        // With a preview showing, the Replace button is the keyboard route.
        tabIndex={selected ? -1 : 0}
        aria-invalid={Boolean(shownError) || undefined}
        aria-describedby={describedBy(id, false, Boolean(shownError))}
        onChange={(event) => {
          void handleFiles(event.target.files);
          // Allow picking the same file again after removing it.
          event.target.value = "";
        }}
      />

      {selected ? (
        <div
          className={cn(
            "overflow-hidden rounded-[4px] border border-border bg-card transition-colors duration-100",
            state.status === "failed" && "border-destructive/60",
            hasImage && "border-success/50",
          )}
          data-invalid={shownError ? "true" : undefined}
        >
          <div className="relative flex min-h-40 items-center justify-center bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
            {/* Local blob preview: next/image can't optimise blob: URLs. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.previewUrl}
              alt={`Preview of ${selected.file.name}`}
              className={cn(
                "max-h-72 w-full object-contain transition duration-300",
                uploading && "opacity-60 blur-[1px]",
              )}
            />
            {uploading && (
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-background/90 to-transparent px-4 pt-8 pb-3">
                <LoaderCircle
                  className="size-4 shrink-0 animate-spin text-primary"
                  aria-hidden
                />
                <span className="text-xs font-medium tabular-nums">
                  Uploading {state.progress}%
                </span>
              </div>
            )}
          </div>

          {uploading && (
            <Progress
              value={state.progress}
              aria-label={`Upload progress for ${label}`}
              className="h-1 rounded-none"
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium" title={selected.file.name}>
                {selected.file.name}
              </p>
              <p
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  state.status === "failed"
                    ? "text-destructive"
                    : hasImage
                      ? "text-success"
                      : "text-muted-foreground",
                )}
                aria-live="polite"
              >
                {state.status === "done" && hasImage && (
                  <>
                    <CircleCheck className="size-3.5" aria-hidden />
                    Uploaded · {formatBytes(selected.file.size)}
                  </>
                )}
                {state.status === "uploading" && (
                  <>{formatBytes(selected.file.size)} · please wait</>
                )}
                {state.status === "failed" && (
                  <>
                    <CircleAlert className="size-3.5" aria-hidden />
                    {state.message}
                  </>
                )}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {state.status === "uploading" ? (
                <Button type="button" variant="outline" size="sm" onClick={remove}>
                  <X data-icon="inline-start" aria-hidden />
                  Cancel
                </Button>
              ) : (
                <>
                  {state.status === "failed" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void startUpload(selected.file)}
                    >
                      <RefreshCw data-icon="inline-start" aria-hidden />
                      Retry
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Replace data-icon="inline-start" aria-hidden />
                    Replace
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={remove}
                    aria-label={`Remove ${label}`}
                  >
                    <Trash2 aria-hidden />
                    <span className="sr-only sm:not-sr-only">Remove</span>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          data-invalid={shownError ? "true" : undefined}
          // The input is this wrapper's sibling, so focus styling is applied here.
          className="peer-focus-visible:[&>label]:ring-3 peer-focus-visible:[&>label]:ring-ring/50"
        >
          <label
            htmlFor={id}
            className={cn(
              "flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-[4px] border border-dashed bg-card px-4 py-8 text-center transition-colors duration-100 md:min-h-64",
              "hover:border-info/70 hover:bg-surface-floating/50",
              dragging && "border-info bg-info/10",
              shownError ? "border-destructive bg-destructive/10" : "border-border",
            )}
          >
            <span
              className={cn(
                "flex size-11 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info transition-transform duration-100",
                dragging && "scale-105",
              )}
            >
              <ImagePlus className="size-5" aria-hidden />
            </span>
            <span className="space-y-1">
              <span className="block text-[13px] font-semibold">
                <span className="text-info">Click to upload</span> or drag and drop
              </span>
              <span className="block text-xs text-muted-foreground">
                {IMAGE_RULES.label} · up to {IMAGE_RULES.maxLabel}
              </span>
            </span>
          </label>
        </div>
      )}

      {shownError && <FieldError id={errorId(id)}>{shownError}</FieldError>}
    </div>
  );
}
