import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { SOCIETY } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-6 text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Logo />
          <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden />
          <p className="text-[12px] text-muted-foreground">
            {SOCIETY.fullName} · {SOCIETY.university}
          </p>
        </div>

        <nav aria-label="Footer" className="flex items-center gap-5 text-[12px]">
          <Link
            href="/"
            className="transition-colors duration-100 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Home
          </Link>
          <Link
            href="/events"
            className="transition-colors duration-100 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Events
          </Link>
          <Link
            href="/#about"
            className="transition-colors duration-100 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            About
          </Link>
          <Link
            href="/admin"
            className="transition-colors duration-100 hover:text-info focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Admin
          </Link>
        </nav>
      </div>
    </footer>
  );
}
