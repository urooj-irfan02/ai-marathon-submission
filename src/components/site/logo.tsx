import Link from "next/link";
import { cn } from "@/lib/utils";
import { SOCIETY } from "@/lib/config";

/**
 * Geometric AI Computing emblem designed for the Creative Crimson palette:
 * structured Carbon Gray frame, precision-cut "A" letterform, Crimson compute
 * core diamond, and subtle Spectrum Blue circuit corner bracket.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-7 shrink-0", className)}
      aria-hidden="true"
    >
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="6"
        fill="#171514"
        stroke="#2E2A27"
        strokeWidth="1.5"
      />
      <path
        d="M16 6L24.5 25H21.2L19.4 20.6H12.6L10.8 25H7.5L16 6Z"
        fill="#FFFFFF"
      />
      <path d="M16 11.4L18.3 17.8H13.7L16 11.4Z" fill="#171514" />
      <rect
        x="14.2"
        y="14.2"
        width="3.6"
        height="3.6"
        rx="0.75"
        transform="rotate(45 16 16)"
        fill="#E02826"
      />
      <path
        d="M22.5 7.5H25V10"
        stroke="#E5A952"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <circle cx="7.5" cy="9" r="1.25" fill="#E02826" />
    </svg>
  );
}

export function Logo({
  className,
  showSubtitle = false,
}: {
  className?: string;
  showSubtitle?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <LogoMark className="transition-transform duration-100 group-hover:scale-[1.04]" />
      <span className="flex flex-col leading-none">
        <span className="text-[14px] font-bold tracking-tight text-foreground">
          {SOCIETY.name}
        </span>
        {showSubtitle && (
          <span className="mt-0.5 hidden text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase min-[360px]:block">
            {SOCIETY.university}
          </span>
        )}
      </span>
    </Link>
  );
}
