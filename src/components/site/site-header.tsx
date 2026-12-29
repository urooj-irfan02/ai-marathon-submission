import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { MobileNav } from "@/components/site/mobile-nav";
import { ThemeToggle } from "@/components/site/theme-toggle";

export function SiteHeader({
  children,
  showNav = true,
}: {
  children?: ReactNode;
  showNav?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 h-13 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full w-[95%] 2xl:max-w-[1440px] items-center justify-between gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-6">
          <Logo showSubtitle />
          {showNav && (
            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 sm:flex"
            >
              <Link
                href="/"
                className="rounded-[4px] px-2.5 py-1 text-[13px] font-semibold text-muted-foreground transition-colors duration-100 hover:bg-surface-floating hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Home
              </Link>
              <Link
                href="/events"
                className="rounded-[4px] px-2.5 py-1 text-[13px] font-semibold text-muted-foreground transition-colors duration-100 hover:bg-surface-floating hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Events
              </Link>
              <Link
                href="/#about"
                className="rounded-[4px] px-2.5 py-1 text-[13px] font-semibold text-muted-foreground transition-colors duration-100 hover:bg-surface-floating hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                About
              </Link>
            </nav>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {children && <div className="hidden sm:flex sm:items-center">{children}</div>}
          {showNav && <MobileNav />}
        </div>
      </div>
    </header>
  );
}
