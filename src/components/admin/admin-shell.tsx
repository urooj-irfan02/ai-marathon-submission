"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Flame,
  LogOut,
  Menu,
  Rocket,
  Trophy,
  X,
} from "lucide-react";
import { logoutAction } from "@/actions/admin";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/admin/ideafest",
    label: "IDEAFEST 2027",
    tag: "OPEN",
    icon: Rocket,
    match: (path: string) => path.startsWith("/admin/ideafest"),
  },
  {
    href: "/admin/hackverse",
    label: "Hackverse",
    tag: "CLOSED",
    icon: Flame,
    match: (path: string) => path.startsWith("/admin/hackverse"),
  },
  {
    href: "/admin",
    label: "AI Marathon",
    tag: "CLOSED",
    icon: Trophy,
    match: (path: string) =>
      path === "/admin" || path.startsWith("/admin/submissions"),
  },
];

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <Logo showSubtitle />
        <Badge variant="info" className="text-[10px]">
          Admin
        </Badge>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="panel-label px-2.5 pb-2">Events</p>
        <nav aria-label="Admin sidebar" className="space-y-1">
          {NAV_ITEMS.map(({ href, label, tag, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-[4px] border px-2.5 py-2 text-[13px] font-semibold transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary/35 bg-primary/10 text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-surface-floating hover:text-foreground",
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      active ? "text-primary" : "text-muted-foreground",
                    )}
                    aria-hidden
                  />
                  <span className="truncate">{label}</span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-[2px] px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-none",
                    active
                      ? "bg-primary/15 text-primary-text"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {tag}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom utility actions */}
      <div className="space-y-2 border-t border-border p-3">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex h-8 w-full items-center gap-2 rounded-[4px] border border-border bg-card px-2.5 text-[12px] font-semibold text-foreground transition-colors duration-100 hover:bg-surface-floating"
        >
          <ExternalLink className="size-3.5 text-info" aria-hidden />
          View Public Site
        </Link>

        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-destructive-text hover:bg-destructive/12 hover:text-destructive-text"
          >
            <LogOut className="size-3.5" aria-hidden />
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );
}

function AdminShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const activeItem =
    NAV_ITEMS.find((item) => item.match(pathname)) ?? NAV_ITEMS[2];

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop fixed left sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-border bg-card lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-64 max-w-[82vw] flex-col border-r border-border bg-card shadow-modal">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-foreground hover:bg-surface-floating"
            >
              <X className="size-4" aria-hidden />
            </button>
            <SidebarContent
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean minimal top bar (no navigation links) */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="size-4" aria-hidden />
            </Button>
            <div className="min-w-0">
              <p className="panel-label truncate">Admin Console</p>
              <p className="truncate text-[14px] font-bold text-foreground">
                {activeItem.label}
              </p>
            </div>
          </div>

          <ThemeToggle />
        </header>

        <main className="mx-auto w-[95%] 2xl:max-w-[1440px] flex-1 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function AdminShellFallback({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-card lg:block">
        <SidebarContent pathname="/admin" />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 sm:px-6">
          <div>
            <p className="panel-label">Admin Console</p>
            <p className="text-[14px] font-bold text-foreground">Loading...</p>
          </div>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-[95%] 2xl:max-w-[1440px] flex-1 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminShellFallback>{children}</AdminShellFallback>}>
      <AdminShellInner>{children}</AdminShellInner>
    </Suspense>
  );
}
