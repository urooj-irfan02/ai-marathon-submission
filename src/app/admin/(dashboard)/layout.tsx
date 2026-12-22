import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/actions/admin";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-40 h-13 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo showSubtitle />
            <Badge variant="info" className="hidden sm:inline-flex">
              Admin
            </Badge>
          </div>

          <nav className="flex items-center gap-1.5" aria-label="Admin">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/hackverse">Hackverse</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin">AI Marathon</Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/" target="_blank" rel="noreferrer">
                <ExternalLink className="size-3.5" data-icon="inline-start" aria-hidden />
                View site
              </Link>
            </Button>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="size-3.5" data-icon="inline-start" aria-hidden />
                Sign out
              </Button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </>
  );
}
