import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <p className="font-mono text-[56px] leading-none font-bold text-primary">
          404
        </p>
        <h1 className="mt-4 text-[22px] font-bold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 max-w-sm text-[14px] text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-7 flex items-center gap-2">
          <Button asChild variant="brand" size="lg">
            <Link href="/">
              <ArrowLeft className="size-3.5" data-icon="inline-start" aria-hidden />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/events">View Events</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
