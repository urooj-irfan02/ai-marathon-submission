import Link from "next/link";
import { COMPETITION } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p>
          {COMPETITION.name} · {COMPETITION.title}
        </p>
        <nav aria-label="Footer" className="flex items-center gap-5">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <Link
            href="/admin"
            className="transition-colors hover:text-foreground"
          >
            Admin
          </Link>
        </nav>
      </div>
    </footer>
  );
}
