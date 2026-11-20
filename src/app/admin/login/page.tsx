import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/app/admin/login/login-form";
import { LogoMark } from "@/components/site/logo";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden className="bg-grid mask-fade absolute inset-0 -z-10 opacity-60" />
      <div
        aria-hidden
        className="absolute top-10 left-1/2 -z-10 size-80 -translate-x-1/2 rounded-full bg-brand-from/15 blur-3xl"
      />

      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="size-12" />
          <h1 className="mt-5 text-2xl font-semibold">Admin sign in</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Review every competition submission in one place.
          </p>
        </div>

        <div className="rounded-3xl bg-card p-6 shadow-lift ring-1 ring-foreground/8 sm:p-8">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to the competition site
          </Link>
        </p>
      </div>
    </main>
  );
}
