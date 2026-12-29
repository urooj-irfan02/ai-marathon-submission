import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Images,
  Inbox,
  Layers,
  PenLine,
  Search,
  Users,
  X,
} from "lucide-react";
import { DeleteSubmissionButton } from "@/components/admin/delete-submission-button";
import { LocalTime } from "@/components/admin/local-time";
import { CloudinaryImage } from "@/components/cloudinary-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/admin-auth";
import {
  PAGE_SIZE,
  adminHref,
  parseFilters,
  parsePage,
} from "@/lib/admin-filters";
import type { SegmentId } from "@/lib/config";
import {
  getDashboardStats,
  listSubmissions,
  type DashboardStats,
} from "@/lib/db/submissions";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage({ searchParams }: PageProps<"/admin">) {
  // Cookies, search params and the database are all request-time data, so the
  // page shell renders instantly and the dashboard streams in behind it.
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({
  searchParams,
}: {
  searchParams: PageProps<"/admin">["searchParams"];
}) {
  await requireAdmin();

  const params = await searchParams;
  const filters = parseFilters(params);
  const requestedPage = parsePage(params.page);

  const [stats, { rows, total }] = await Promise.all([
    getDashboardStats(),
    listSubmissions(filters, requestedPage, PAGE_SIZE),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // e.g. the last row of the last page was just deleted: go to the new last page.
  if (requestedPage > pageCount) redirect(adminHref(filters, pageCount));
  const page = requestedPage;
  const exportHref = adminHref(filters, 1, "/api/admin/export");
  const filtered = Boolean(filters.segment || filters.query);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="panel-label">AI Computing · AI Marathon (Completed)</span>
          <h1 className="mt-1.5 text-[24px] font-bold text-foreground">Submissions</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Recorded entries for Prompt Engineering and AI Image Creation &amp; Iteration.
          </p>
        </div>
        <Button asChild variant="brand" size="lg">
          <a href={exportHref} download>
            <Download className="size-4" data-icon="inline-start" aria-hidden />
            Export CSV{filtered ? " (filtered)" : ""}
          </a>
        </Button>
      </div>

      <StatsRow stats={stats} />

      <section aria-labelledby="list-heading" className="space-y-4">
        <h2 id="list-heading" className="sr-only">
          Submission list
        </h2>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <nav
            aria-label="Filter by segment"
            className="flex w-fit items-center gap-0.5 rounded-[4px] border border-border bg-surface-nested p-0.5"
          >
            {(
              [
                [null, "All", stats.total],
                [2, "1. Prompt Eng.", stats.segment2],
                [3, "2. Image Creation", stats.segment3],
              ] as [SegmentId | null, string, number][]
            ).map(([segment, label, count]) => {
              const active = filters.segment === segment;
              return (
                <Link
                  key={label}
                  href={adminHref({ ...filters, segment })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-[2px] px-2.5 py-1 text-[12px] font-semibold transition-colors duration-100",
                    active
                      ? "bg-info/20 text-info"
                      : "text-muted-foreground hover:bg-surface-floating hover:text-foreground",
                  )}
                >
                  {label}
                  <span className="ml-1.5 font-mono text-[11px] opacity-80 tabular-nums">
                    {count}
                  </span>
                </Link>
              );
            })}
          </nav>

          <form action="/admin" method="get" role="search" className="flex items-center gap-2">
            {filters.segment && (
              <input type="hidden" name="segment" value={filters.segment} />
            )}
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                name="q"
                type="search"
                defaultValue={filters.query ?? ""}
                placeholder="Search name, email or ID"
                aria-label="Search submissions"
                className="w-full pl-9 sm:w-80"
              />
            </div>
            <Button type="submit" variant="secondary" size="lg">
              Search
            </Button>
            {filters.query && (
              <Button asChild variant="ghost" size="lg">
                <Link href={adminHref({ ...filters, query: null })}>
                  <X data-icon="inline-start" aria-hidden />
                  Clear
                </Link>
              </Button>
            )}
          </form>
        </div>

        {rows.length === 0 ? (
          <EmptyState filtered={filtered} />
        ) : (
          <div className="overflow-hidden rounded-[4px] border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-nested hover:bg-surface-nested">
                  <TableHead className="w-16 pl-4">Preview</TableHead>
                  <TableHead>Participant</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead className="hidden lg:table-cell">Student ID</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Items</TableHead>
                  <TableHead className="text-right">Submitted</TableHead>
                  <TableHead className="w-14 pr-4 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="relative cursor-pointer transition-colors duration-100 hover:bg-surface-floating"
                  >
                    <TableCell className="pl-4">
                      {row.thumbnail ? (
                        <CloudinaryImage
                          square
                          src={row.thumbnail.url}
                          width={row.thumbnail.width}
                          height={row.thumbnail.height}
                          alt=""
                          sizes="48px"
                          className="size-10 rounded-[2px] border border-border object-cover"
                        />
                      ) : (
                        <div className="flex size-10 items-center justify-center rounded-[2px] border border-border bg-surface-nested text-muted-foreground">
                          <Images className="size-4" aria-hidden />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/admin/submissions/${row.id}`}
                        className="font-semibold text-foreground outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring"
                      >
                        {row.studentName}
                      </Link>
                      <p className="max-w-[14rem] truncate text-xs text-muted-foreground">
                        {row.email}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{row.referenceId}</TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {row.studentId}
                    </TableCell>
                    <TableCell>
                      <Badge variant="info">
                        {row.segment === 2 ? "01 Prompt" : "02 Image"}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">
                      {row.itemCount}
                    </TableCell>
                    <TableCell className="text-right text-xs whitespace-nowrap text-muted-foreground">
                      <LocalTime iso={row.createdAt} />
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <DeleteSubmissionButton
                        variant="icon"
                        id={row.id}
                        referenceId={row.referenceId}
                        studentName={row.studentName}
                        itemCount={row.itemCount}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex items-center justify-between gap-4 border-t px-4 py-3 text-sm">
              <p className="text-xs text-muted-foreground tabular-nums sm:text-sm">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  asChild={page > 1}
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                >
                  {page > 1 ? (
                    <Link href={adminHref(filters, page - 1)}>
                      <ChevronLeft data-icon="inline-start" aria-hidden />
                      Previous
                    </Link>
                  ) : (
                    <>
                      <ChevronLeft data-icon="inline-start" aria-hidden />
                      Previous
                    </>
                  )}
                </Button>
                <span className="whitespace-nowrap text-muted-foreground tabular-nums">
                  {page} / {pageCount}
                </span>
                <Button
                  asChild={page < pageCount}
                  variant="outline"
                  size="sm"
                  disabled={page >= pageCount}
                >
                  {page < pageCount ? (
                    <Link href={adminHref(filters, page + 1)}>
                      Next
                      <ChevronRight data-icon="inline-end" aria-hidden />
                    </Link>
                  ) : (
                    <>
                      Next
                      <ChevronRight data-icon="inline-end" aria-hidden />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StatsRow({ stats }: { stats: DashboardStats }) {
  const cards = [
    { label: "Total submissions", value: stats.total, icon: Inbox },
    { label: "Prompt Engineering", value: stats.segment2, icon: PenLine },
    { label: "Image Creation", value: stats.segment3, icon: Layers },
    { label: "Participants", value: stats.participants, icon: Users },
    { label: "Images uploaded", value: stats.images, icon: Images },
    { label: "Last 24 hours", value: stats.last24Hours, icon: Clock },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {cards.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="rounded-[4px] border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <dt className="panel-label">{label}</dt>
            <Icon className="size-3.5 shrink-0 text-info" aria-hidden />
          </div>
          <dd className="mt-2.5 font-mono text-[24px] font-bold tracking-tight text-foreground tabular-nums">
            {value.toLocaleString("en-US")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-[4px] border border-dashed border-border bg-card px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-[4px] border border-border bg-surface-nested text-info">
        <Inbox className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 text-[16px] font-bold text-foreground">
        {filtered ? "No matching submissions" : "No submissions yet"}
      </h3>
      <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">
        {filtered
          ? "Try a different search term or clear the segment filter."
          : "Entries will appear here as soon as participants start submitting."}
      </p>
      {filtered && (
        <Button asChild variant="outline" className="mt-5">
          <Link href="/admin">Clear filters</Link>
        </Button>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading submissions">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-[4px]" />
        ))}
      </div>
      <Skeleton className="h-[28rem] rounded-[4px]" />
    </div>
  );
}
