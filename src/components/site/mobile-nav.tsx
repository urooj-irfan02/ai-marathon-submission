"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/events/ideafest-2027", label: "IDEAFEST 2027" },
  { href: "/events/hackverse/ai-hackathon", label: "AI Hackathon" },
  { href: "/events/hackverse/prompt-forge", label: "Prompt Forge" },
  { href: "/#about", label: "About" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="sm:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
      >
        <Menu className="size-4" aria-hidden />
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 sm:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
          />
          <nav className="absolute top-0 right-0 flex h-full w-64 max-w-[82vw] flex-col border-l border-border bg-card shadow-modal">
            <div className="flex h-13 items-center justify-between border-b border-border px-4">
              <span className="panel-label">Navigation</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-foreground hover:bg-surface-floating"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex h-10 items-center rounded-[4px] px-3 text-[14px] font-semibold text-foreground transition-colors duration-100 hover:bg-surface-floating"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="border-t border-border p-3">
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex h-9 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-[13px] font-semibold text-muted-foreground hover:bg-surface-floating hover:text-foreground"
              >
                Admin Console
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
