import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/app/admin/login/login-form";
import { LogoMark } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { SOCIETY } from "@/lib/config";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-background px-4 py-16">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div aria-hidden className="bg-grid mask-fade pointer-events-none absolute inset-0 -z-10 opacity-75" />

      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="size-11" />
          <span className="panel-label mt-4">
            {SOCIETY.university} · {SOCIETY.name}
          </span>
          <h1 className="mt-1.5 text-[22px] font-bold text-foreground">
            Admin sign in
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Review event registrations and completed hackathon submissions.
          </p>
        </div>

        <div className="rounded-[6px] border border-border bg-card p-6 shadow-lift">
          <LoginForm />
        </div>

        <p className="mt-5 text-center text-[13px]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors duration-100 hover:text-info"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to {SOCIETY.name} site
          </Link>
        </p>
      </div>
    </main>
  );
}
