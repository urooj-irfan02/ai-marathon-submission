import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-[4px] border border-border bg-card px-2.5 py-2 text-[16px] text-foreground transition-colors duration-100 outline-none placeholder:text-muted-foreground/70 focus-visible:border-2 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/25 md:text-[14px]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
