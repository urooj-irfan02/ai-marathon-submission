"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <span className="flex size-12 items-center justify-center rounded-[4px] border border-destructive/35 bg-destructive/12 text-destructive-text">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <h1 className="mt-5 text-xl font-semibold">Couldn&apos;t load this page</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The database or image service may be unreachable, or an environment
        variable (such as <code className="font-mono">DATABASE_URL</code>) may be
        missing. Check the server logs for details, then try again.
      </p>
      {error.digest && (
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Error ID: {error.digest}
        </p>
      )}
      <Button className="mt-6" size="lg" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
