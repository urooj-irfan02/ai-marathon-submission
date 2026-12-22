"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type FieldPath,
  type Resolver,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Check,
  CircleCheck,
  LoaderCircle,
  Plus,
  Send,
  Trash2,
  UserRound,
  ScrollText,
  Images,
} from "lucide-react";
import { submitEntry } from "@/actions/submit";
import {
  Field,
  FieldError,
  describedBy,
} from "@/components/submission/form-field";
import { ImageUploadField } from "@/components/submission/image-upload-field";
import {
  SuccessScreen,
  type Receipt,
} from "@/components/submission/success-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FIELD_LIMITS,
  MAX_ITEMS,
  SEGMENTS,
  type SegmentId,
} from "@/lib/config";
import {
  createSubmissionSchema,
  type ImageAsset,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

interface FormValues {
  studentName: string;
  email: string;
  studentId: string;
  scenario: string;
  items: { prompt: string; image: ImageAsset | null }[];
}

const emptyItem = (): FormValues["items"][number] => ({
  prompt: "",
  image: null,
});

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
  aside,
}: {
  icon: typeof UserRound;
  title: string;
  description?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
      <header className="mb-5 flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
            <Icon className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-[16px] font-bold text-foreground">{title}</h2>
            {description && (
              <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

/** Two-step remove: deleting a filled-in pair needs a second click. */
function RemovePairButton({
  hasContent,
  label,
  onRemove,
}: {
  hasContent: boolean;
  label: string;
  onRemove: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 3500);
    return () => clearTimeout(timer);
  }, [confirming]);

  return (
    <Button
      type="button"
      variant={confirming ? "destructive" : "ghost"}
      size="sm"
      className={cn(!confirming && "text-muted-foreground hover:text-destructive")}
      aria-label={`Remove ${label}`}
      onClick={() => {
        if (!hasContent || confirming) onRemove();
        else setConfirming(true);
      }}
    >
      <Trash2 data-icon="inline-start" aria-hidden />
      {confirming ? "Click again to confirm" : "Remove"}
    </Button>
  );
}

export function SubmissionForm({ segmentId }: { segmentId: SegmentId }) {
  const segment = SEGMENTS[segmentId];
  const uid = useId();
  const schema = useMemo(() => createSubmissionSchema(segmentId), [segmentId]);

  const defaultValues = useMemo<FormValues>(
    () => ({
      studentName: "",
      email: "",
      studentId: "",
      scenario: "",
      items: Array.from({ length: segment.minItems }, emptyItem),
    }),
    [segment.minItems],
  );

  const form = useForm<FormValues>({
    // The schema's only difference from FormValues is that an empty image slot
    // is `null` here; null fails validation with a friendly message.
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>,
    mode: "onTouched",
    shouldFocusError: false, // we focus + scroll ourselves (see onInvalid)
    defaultValues,
  });
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = form;

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = useWatch({ control, name: "items" });
  const scenario = useWatch({ control, name: "scenario" }) ?? "";

  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyKeys, setBusyKeys] = useState<ReadonlySet<string>>(new Set());

  const setBusy = useCallback((key: string, busy: boolean) => {
    setBusyKeys((current) => {
      if (current.has(key) === busy) return current;
      const next = new Set(current);
      if (busy) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const uploading = busyKeys.size > 0;
  const imageCount = items.filter((item) => item.image).length;
  const requiredDone = items
    .slice(0, segment.minItems)
    .filter((item) => item.image && item.prompt.trim().length > 0).length;

  // Warn before a refresh or tab close would throw away typed text or uploads.
  useEffect(() => {
    if (receipt || !(isDirty || uploading)) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [receipt, isDirty, uploading]);

  const focusFirstProblem = () => {
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.focus({ preventScroll: true });
    });
  };

  const onValid = async () => {
    const parsed = schema.safeParse(form.getValues());
    if (!parsed.success) return; // resolver has already surfaced these

    setSubmitting(true);
    try {
      const result = await submitEntry(segmentId, parsed.data);
      if (result.ok) {
        setReceipt({
          referenceId: result.referenceId,
          submittedAt: result.submittedAt,
          studentName: parsed.data.studentName,
          email: parsed.data.email,
          studentId: parsed.data.studentId,
          itemCount: parsed.data.items.length,
        });
        toast.success("Submission received", {
          description: `Your reference ID is ${result.referenceId}`,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.error(
          result.code === "duplicate"
            ? "You've already submitted"
            : "Couldn't submit your entry",
          { description: result.message },
        );
        for (const [path, message] of Object.entries(result.fieldErrors ?? {})) {
          setError(path as FieldPath<FormValues>, { type: "server", message });
        }
        if (result.fieldErrors) focusFirstProblem();
      }
    } catch {
      toast.error("Couldn't reach the server", {
        description: "Check your connection and try submitting again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const onInvalid = () => {
    toast.error("Some fields need your attention", {
      description: "Complete the highlighted fields, then submit again.",
    });
    focusFirstProblem();
  };

  if (receipt) {
    return (
      <SuccessScreen
        segmentId={segmentId}
        receipt={receipt}
        onSubmitAnother={() => {
          reset(defaultValues);
          setBusyKeys(new Set());
          setReceipt(null);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    studentId: `${uid}-student-id`,
    scenario: `${uid}-scenario`,
  };
  const controlProps = (id: string, message?: string) => ({
    id,
    "aria-invalid": message ? true : undefined,
    "aria-describedby": describedBy(id, false, Boolean(message)),
  });

  const itemsError = errors.items?.message ?? errors.items?.root?.message;

  return (
    <form
      onSubmit={handleSubmit(onValid, onInvalid)}
      noValidate
      className="space-y-6"
    >
      <SectionCard
        icon={UserRound}
        title="Participant information"
        description="Tell us who you are so we can credit your entry."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id={ids.name}
            label="Student name"
            required
            error={errors.studentName?.message}
          >
            <Input
              {...controlProps(ids.name, errors.studentName?.message)}
              autoComplete="name"
              placeholder="e.g. Ayesha Khan"
              maxLength={FIELD_LIMITS.name}
              {...register("studentName")}
            />
          </Field>

          <Field
            id={ids.email}
            label="Email address"
            required
            error={errors.email?.message}
          >
            <Input
              {...controlProps(ids.email, errors.email?.message)}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@university.edu"
              maxLength={FIELD_LIMITS.email}
              {...register("email")}
            />
          </Field>

          <Field
            id={ids.studentId}
            label="Student ID / registration number"
            required
            error={errors.studentId?.message}
            className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]"
          >
            <Input
              {...controlProps(ids.studentId, errors.studentId?.message)}
              autoComplete="off"
              placeholder="e.g. 2024-CS-117"
              maxLength={FIELD_LIMITS.studentId}
              {...register("studentId")}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        icon={ScrollText}
        title="Scenario"
        description="Describe the situation or brief that your prompts and images respond to."
      >
        <Field
          id={ids.scenario}
          label="Your scenario"
          required
          error={errors.scenario?.message}
          aside={`${scenario.length}/${FIELD_LIMITS.scenario}`}
        >
          <Textarea
            {...controlProps(ids.scenario, errors.scenario?.message)}
            className="min-h-36"
            placeholder="Describe the scenario you chose, who it's for, and what you were trying to achieve…"
            maxLength={FIELD_LIMITS.scenario}
            {...register("scenario")}
          />
        </Field>
      </SectionCard>

      <SectionCard
        icon={Images}
        title={segmentId === 2 ? "Prompts & images" : "Iterations"}
        description={
          segmentId === 2
            ? "Pair each prompt with the image it generated. At least one pair is required."
            : "Show your process. Submit at least three iterations: the initial version and two modifications."
        }
        aside={
          segment.minItems > 1 ? (
            <Badge
              variant={requiredDone === segment.minItems ? "default" : "secondary"}
              className={cn(
                "h-6 shrink-0 px-2.5",
                requiredDone === segment.minItems && "bg-success text-success-foreground",
              )}
            >
              {requiredDone === segment.minItems && (
                <Check data-icon="inline-start" aria-hidden />
              )}
              {requiredDone}/{segment.minItems} required
            </Badge>
          ) : undefined
        }
      >
        <div className="space-y-6">
          {fields.map((field, index) => {
            const copy = segment.itemCopy(index);
            const mandatory = index < segment.minItems;
            // Index-based: RHF's field.id is random, so it must not reach the DOM
            // (server and client renders would disagree and break hydration).
            const promptId = `${uid}-prompt-${index}`;
            const imageId = `${uid}-image-${index}`;
            const titleId = `${uid}-title-${index}`;
            const promptError = errors.items?.[index]?.prompt?.message;
            const imageError = errors.items?.[index]?.image?.message;
            const current = items[index];
            const promptLength = current?.prompt.length ?? 0;
            const complete = Boolean(current?.image && current.prompt.trim());

            return (
              <fieldset
                key={field.id}
                aria-labelledby={titleId}
                className={cn(
                  "min-w-0 rounded-[4px] border border-border bg-surface-nested p-4 transition-colors duration-100 sm:p-5",
                  complete && "border-success/50",
                )}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-[4px] font-mono text-[12px] font-semibold transition-colors duration-100",
                        complete
                          ? "bg-success text-success-foreground"
                          : "bg-primary text-primary-foreground",
                      )}
                      aria-hidden
                    >
                      {complete ? <Check className="size-4" strokeWidth={3} /> : index + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 id={titleId} className="truncate text-base font-semibold">
                        {copy.title}
                      </h3>
                      {copy.hint && (
                        <p className="text-xs text-muted-foreground">{copy.hint}</p>
                      )}
                    </div>
                  </div>

                  {mandatory ? (
                    <Badge variant="outline" className="h-6 px-2.5 text-muted-foreground">
                      Required
                    </Badge>
                  ) : (
                    <RemovePairButton
                      label={copy.title}
                      hasContent={Boolean(current?.image || current?.prompt.trim())}
                      onRemove={() => remove(index)}
                    />
                  )}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <Field
                    id={promptId}
                    label={copy.promptLabel}
                    required
                    error={promptError}
                    aside={`${promptLength}/${FIELD_LIMITS.prompt}`}
                  >
                    <Textarea
                      {...controlProps(promptId, promptError)}
                      className="min-h-56 md:min-h-64"
                      placeholder={copy.promptPlaceholder}
                      maxLength={FIELD_LIMITS.prompt}
                      {...register(`items.${index}.prompt`)}
                    />
                  </Field>

                  <Controller
                    control={control}
                    name={`items.${index}.image`}
                    render={({ field: imageField }) => (
                      <ImageUploadField
                        id={imageId}
                        fieldKey={field.id}
                        label={copy.imageLabel}
                        required
                        segment={segmentId}
                        value={imageField.value}
                        onChange={imageField.onChange}
                        onBusyChange={setBusy}
                        error={imageError}
                        ref={imageField.ref}
                      />
                    )}
                  />
                </div>
              </fieldset>
            );
          })}

          {itemsError && <FieldError>{itemsError}</FieldError>}

          <Button
            type="button"
            variant="outline"
            size="xl"
            className="w-full border border-dashed border-border bg-transparent text-info hover:border-info/60 hover:bg-info/10"
            disabled={fields.length >= MAX_ITEMS}
            onClick={() => append(emptyItem())}
          >
            <Plus data-icon="inline-start" aria-hidden />
            {segment.addLabel}
          </Button>
          {fields.length >= MAX_ITEMS && (
            <p className="text-center text-xs text-muted-foreground">
              You&apos;ve reached the maximum of {MAX_ITEMS} items for one submission.
            </p>
          )}
        </div>
      </SectionCard>

      <div className="flex flex-col gap-3 rounded-[4px] border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          {uploading ? (
            <>
              <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden />
              Uploading {busyKeys.size === 1 ? "an image" : `${busyKeys.size} images`}… hang on
            </>
          ) : (
            <>
              <CircleCheck
                className={cn("size-4", imageCount > 0 ? "text-success" : "text-muted-foreground/60")}
                aria-hidden
              />
              {imageCount} of {fields.length} {fields.length === 1 ? "image" : "images"} uploaded
            </>
          )}
        </p>
        <Button
          type="submit"
          variant="brand"
          size="xl"
          disabled={submitting || uploading}
          className="w-full sm:w-auto"
        >
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden />
              Submitting…
            </>
          ) : (
            <>
              <Send data-icon="inline-start" aria-hidden />
              Submit entry
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
