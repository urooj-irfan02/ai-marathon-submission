"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { deleteSubmissionAction } from "@/actions/admin";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface DeleteSubmissionButtonProps {
  id: string;
  referenceId: string;
  studentName: string;
  itemCount: number;
  /** "icon" for table rows, "button" for the detail page. */
  variant?: "icon" | "button";
  /** Where to go after deleting (the detail page returns to the list). */
  redirectTo?: string;
}

export function DeleteSubmissionButton({
  id,
  referenceId,
  studentName,
  itemCount,
  variant = "button",
  redirectTo,
}: DeleteSubmissionButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function confirmDelete() {
    setPending(true);
    try {
      const result = await deleteSubmissionAction(id);

      if (result.ok) {
        if (result.warning) {
          toast.warning(result.message, { description: result.warning, duration: 12_000 });
        } else {
          toast.success("Submission deleted", { description: result.message });
        }
        setOpen(false);
        if (redirectTo) router.push(redirectTo);
        router.refresh();
        return;
      }

      if (result.code === "unauthorized") {
        toast.error("Session expired", { description: result.message });
        router.push("/admin/login");
      } else if (result.code === "not_found") {
        toast.info("Already deleted", { description: result.message });
        setOpen(false);
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      } else {
        toast.error("Couldn't delete the submission", { description: result.message });
      }
    } catch {
      toast.error("Couldn't reach the server", {
        description: "Check your connection and try again.",
      });
    } finally {
      setPending(false);
    }
  }

  const label = `Delete submission ${referenceId}`;
  const imageWord = itemCount === 1 ? "prompt and image" : "prompts and images";

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        {variant === "icon" ? (
          // `relative z-10` keeps it clickable above the row's stretched link.
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title="Delete submission"
            className="relative z-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 aria-hidden />
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 data-icon="inline-start" aria-hidden />
            Delete submission
          </Button>
        )}
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <span className="mb-1 flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert className="size-5" aria-hidden />
          </span>
          <AlertDialogTitle>Delete this submission?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes{" "}
            <span className="font-mono font-medium text-foreground">{referenceId}</span> from{" "}
            <span className="font-medium text-foreground">{studentName}</span>, including{" "}
            {itemCount} {imageWord}. The images are also removed from Cloudinary. This
            can&apos;t be undone.
          </AlertDialogDescription>
          <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
            Deleting also frees their email, so they can submit again to this segment.
          </p>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          {/* A plain Button (not AlertDialogAction) so the dialog stays open while deleting. */}
          <Button
            type="button"
            size="lg"
            disabled={pending}
            onClick={confirmDelete}
            className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/40"
          >
            {pending ? (
              <>
                <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden />
                Deleting…
              </>
            ) : (
              <>
                <Trash2 data-icon="inline-start" aria-hidden />
                Delete permanently
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
