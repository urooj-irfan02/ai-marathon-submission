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
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Submissions</h1>
          <p className="mt-1 text-muted-foreground">
            Everything participants have submitted for Segments 2 and 3.
          </p>
        </div>
        <Button asChild variant="brand" size="lg">
          <a href={exportHref} download>
            <Download data-icon="inline-start" aria-hidden />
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
            className="flex w-fit items-center gap-1 rounded-xl bg-muted p-1"
          >
            {(
              [
                [null, "All", stats.total],
                [2, "Segment 2", stats.segment2],
                [3, "Segment 3", stats.segment3],
              ] as [SegmentId | null, string, number][]
            ).map(([segment, label, count]) => {
              const active = filters.segment === segment;
              return (
                <Link
                  key={label}
                  href={adminHref({ ...filters, segment })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                  <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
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
          <div className="overflow-hidden rounded-2xl bg-card shadow-soft ring-1 ring-foreground/8">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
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
                    className="relative cursor-pointer transition-colors hover:bg-accent/40"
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
                          className="size-12 rounded-lg object-cover ring-1 ring-foreground/10"
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <Images className="size-5" aria-hidden />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/admin/submissions/${row.id}`}
                        className="font-medium outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring"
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
                      <Badge variant="secondary">{`S${row.segment}`}</Badge>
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
    { label: "Segment 2", value: stats.segment2, icon: PenLine },
    { label: "Segment 3", value: stats.segment3, icon: Layers },
    { label: "Participants", value: stats.participants, icon: Users },
    { label: "Images uploaded", value: stats.images, icon: Images },
    { label: "Last 24 hours", value: stats.last24Hours, icon: Clock },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {cards.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/8"
        >
          <div className="flex items-center justify-between">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Icon className="size-4" aria-hidden />
            </span>
          </div>
          <dd className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
            {value.toLocaleString("en-US")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card/60 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Inbox className="size-7" aria-hidden />
      </span>
      <h3 className="mt-5 text-lg font-semibold">
        {filtered ? "No matching submissions" : "No submissions yet"}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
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
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-[28rem] rounded-2xl" />
    </div>
  );
}
