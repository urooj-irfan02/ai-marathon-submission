import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Hash,
  Mail,
  ScrollText,
  UserRound,
} from "lucide-react";
import { CopyButton } from "@/components/admin/copy-button";
import { DeleteSubmissionButton } from "@/components/admin/delete-submission-button";
import { LocalTime } from "@/components/admin/local-time";
import { CloudinaryImage } from "@/components/cloudinary-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/admin-auth";
import { SEGMENTS } from "@/lib/config";
import { getSubmission } from "@/lib/db/submissions";
import { formatBytes } from "@/lib/upload-client";

export default function SubmissionDetailPage({
  params,
}: PageProps<"/admin/submissions/[id]">) {
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/admin">
          <ArrowLeft data-icon="inline-start" aria-hidden />
          All submissions
        </Link>
      </Button>
      <Suspense fallback={<DetailSkeleton />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}

async function Detail({
  params,
}: {
  params: PageProps<"/admin/submissions/[id]">["params"];
}) {
  await requireAdmin();
  const { id } = await params;
  const submission = await getSubmission(id);
  if (!submission) notFound();

  const segment = SEGMENTS[submission.segment];

  return (
    <article className="space-y-6">
      <header className="rounded-[4px] border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="info" className="h-6 px-2.5">
              AI Marathon · {segment.title}
            </Badge>
            <h1 className="mt-3 text-[24px] font-bold text-foreground">{submission.studentName}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              <span className="font-mono">{submission.referenceId}</span>
              <span aria-hidden>·</span>
              <LocalTime iso={submission.createdAt} />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton value={submission.referenceId} label="Copy reference" />
            <DeleteSubmissionButton
              id={submission.id}
              referenceId={submission.referenceId}
              studentName={submission.studentName}
              itemCount={submission.items.length}
              redirectTo="/admin"
            />
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-3">
          <InfoRow icon={UserRound} label="Student name">
            {submission.studentName}
          </InfoRow>
          <InfoRow icon={Mail} label="Email">
            <a
              href={`mailto:${submission.email}`}
              className="underline-offset-4 hover:underline"
            >
              {submission.email}
            </a>
          </InfoRow>
          <InfoRow icon={Hash} label="Student ID">
            {submission.studentId}
          </InfoRow>
        </dl>
      </header>

      <section
        aria-labelledby="scenario-heading"
        className="rounded-[4px] border border-border bg-card p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
            <ScrollText className="size-4" aria-hidden />
          </span>
          <h2 id="scenario-heading" className="text-[16px] font-bold text-foreground">
            Scenario
          </h2>
        </div>
        <p className="mt-4 leading-relaxed whitespace-pre-wrap">{submission.scenario}</p>
      </section>

      <section aria-labelledby="items-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="items-heading" className="text-[16px] font-bold text-foreground">
            {submission.segment === 2 ? "Prompts & images" : "Iterations"}
            <span className="ml-2 font-mono text-[13px] font-normal text-muted-foreground">
              {submission.items.length}
            </span>
          </h2>
        </div>

        {submission.items.map((item, index) => {
          const copy = segment.itemCopy(index);
          return (
            <div
              key={item.position}
              className="grid gap-0 overflow-hidden rounded-[4px] border border-border bg-card lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
            >
              <div className="relative bg-surface-nested p-4 sm:p-5">
                <a
                  href={item.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group block overflow-hidden rounded-[4px] border border-border transition-colors duration-100 hover:border-info"
                  aria-label={`Open ${copy.imageLabel.toLowerCase()} at full size`}
                >
                  <CloudinaryImage
                    src={item.imageUrl}
                    width={item.imageWidth}
                    height={item.imageHeight}
                    alt={`${copy.imageLabel} submitted by ${submission.studentName}`}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="h-auto w-full bg-card object-contain"
                  />
                </a>
                <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-mono tabular-nums">
                    {item.imageWidth}×{item.imageHeight} ·{" "}
                    {item.imageFormat.toUpperCase()} · {formatBytes(item.imageBytes)}
                  </span>
                  <a
                    href={item.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-info hover:underline"
                  >
                    Open original
                    <ExternalLink className="size-3" aria-hidden />
                  </a>
                </p>
              </div>

              <div className="flex flex-col p-6 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      {submission.segment === 2 ? `Pair ${index + 1}` : copy.title}
                    </p>
                    <h3 className="mt-1 text-base font-semibold">{copy.promptLabel}</h3>
                  </div>
                  <CopyButton value={item.prompt} label="Copy prompt" size="xs" />
                </div>
                <p className="mt-4 flex-1 leading-relaxed whitespace-pre-wrap">
                  {item.prompt}
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </article>
  );
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-medium break-words">{children}</dd>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading submission">
      <Skeleton className="h-52 rounded-[4px]" />
      <Skeleton className="h-40 rounded-[4px]" />
      <Skeleton className="h-96 rounded-[4px]" />
    </div>
  );
}
