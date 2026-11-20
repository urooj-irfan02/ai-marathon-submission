import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  /** id of the control this field wraps; also derives the error/hint ids. */
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Right-aligned helper such as a character counter. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

export const errorId = (id: string) => `${id}-error`;
export const hintId = (id: string) => `${id}-hint`;

/** Describes which helper elements a control should reference via aria-describedby. */
export function describedBy(id: string, hasHint: boolean, hasError: boolean) {
  return (
    [hasHint && hintId(id), hasError && errorId(id)].filter(Boolean).join(" ") ||
    undefined
  );
}

export function Field({
  id,
  label,
  required,
  hint,
  error,
  aside,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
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
        {aside && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {aside}
          </span>
        )}
      </div>

      {children}

      {hint && !error && (
        <p id={hintId(id)} className="text-[0.8rem] text-muted-foreground">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId(id)}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-[0.8rem] font-medium text-destructive"
    >
      <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
