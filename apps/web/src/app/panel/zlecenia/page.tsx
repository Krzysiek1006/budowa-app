import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, Plus } from "lucide-react";
import { EmptyState, JobStatusChip, LoadingList, Money, PageHeader, PaidBar } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { formatDayShort } from "@/lib/dates";
import { JOB_STATUSES, jobStatusLabel, type JobStatus } from "@/lib/labels";
import { requireUser } from "@/server/auth";
import { listJobs } from "@/server/queries";

export const metadata: Metadata = { title: "Zlecenia" };

type SearchParams = Promise<{ status?: string | string[]; usunieto?: string | string[] }>;

export default function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Zlecenia"
        actions={
          <Link href="/panel/zlecenia/nowe" className={buttonClasses("primary", "md", "no-underline")}>
            <Plus aria-hidden="true" size={18} strokeWidth={2} />
            Nowe zlecenie
          </Link>
        }
      />
      <Suspense fallback={<LoadingList rows={5} />}>
        <JobsList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function JobsList({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const requested = typeof params.status === "string" ? params.status : undefined;
  const status = JOB_STATUSES.find((value) => value === requested);
  const jobs = await listJobs(user.company.id);
  const visible = status ? jobs.filter((job) => job.status === status) : jobs;
  // Po usunięciu zlecenia akcja przekierowuje tutaj z ?usunieto=1.
  const notice =
    params.usunieto === "1" ? (
      <p role="status" className="flex gap-2 rounded-md bg-success-soft p-3 text-sm">
        <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
        Zlecenie usunięte.
      </p>
    ) : null;
  const counts = new Map<JobStatus, number>();
  for (const job of jobs) counts.set(job.status, (counts.get(job.status) ?? 0) + 1);

  if (!jobs.length) {
    return (
      <div className="space-y-4">
        {notice}
        <EmptyState
          title="Nie masz jeszcze zleceń."
          action={
            <Link href="/panel/zlecenia/nowe" className={buttonClasses("primary", "md", "no-underline")}>
              Dodaj pierwsze zlecenie
            </Link>
          }
        >
          Zlecenie łączy klienta, wycenę, terminy ekipy i rozliczenie.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notice}
      <nav aria-label="Filtr statusu" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex min-w-max gap-2">
          <FilterChip href="/panel/zlecenia" active={!status} label="Wszystkie" count={jobs.length} />
          {JOB_STATUSES.filter((value) => counts.has(value)).map((value) => (
            <FilterChip
              key={value}
              href={`/panel/zlecenia?status=${value}`}
              active={status === value}
              label={jobStatusLabel[value]}
              count={counts.get(value) ?? 0}
            />
          ))}
        </ul>
      </nav>

      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {visible.map((job) => {
          const next = job.assignments.find(() => true);
          const value = job.financials.value.grossCents;
          return (
            <li key={job.id}>
              <Link
                href={`/panel/zlecenia/${job.id}`}
                className="grid gap-2 px-4 py-3.5 no-underline transition-colors hover:bg-page sm:grid-cols-[minmax(0,1fr)_9rem_9rem] sm:items-center sm:gap-4 sm:px-5"
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{job.title}</span>
                    <span className="sm:hidden">
                      <JobStatusChip status={job.status} />
                    </span>
                  </span>
                  <span className="block truncate text-sm text-ink-muted">
                    {[job.client.name, job.address].filter(Boolean).join(", ")}
                  </span>
                  {next ? (
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      Termin: {formatDayShort(next.startDate)}
                      {next.endDate !== next.startDate ? `–${formatDayShort(next.endDate)}` : ""}
                    </span>
                  ) : null}
                </span>
                <span className="hidden sm:block">
                  <JobStatusChip status={job.status} />
                </span>
                <span className="flex items-baseline justify-between gap-3 text-sm sm:block sm:text-right">
                  {value ? (
                    <>
                      <Money cents={value} className="font-semibold text-ink tabular-nums" />
                      {job.financials.paidCents > 0 ? (
                        <span className="block text-xs text-ink-muted">
                          {job.financials.remainingCents > 0 ? (
                            <>
                              zostało <Money cents={job.financials.remainingCents} />
                            </>
                          ) : (
                            "zapłacone"
                          )}
                          <PaidBar paidCents={job.financials.paidCents} totalCents={value} className="mt-1 hidden sm:block" />
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-ink-muted">bez wyceny</span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!visible.length ? <p className="text-sm text-ink-muted">Brak zleceń o tym statusie.</p> : null}
    </div>
  );
}

function FilterChip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium no-underline transition-colors ${
          active ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink hover:border-line-strong/60"
        }`}
      >
        {label}
        <span className={`tabular-nums ${active ? "text-white/75" : "text-ink-muted"}`}>{count}</span>
      </Link>
    </li>
  );
}
