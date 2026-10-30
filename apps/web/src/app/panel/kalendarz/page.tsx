import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AssigneeIcon, assigneeOf, type AssigneeKind } from "@/components/panel/people";
import { EmptyState, PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import {
  addDays,
  daysBetween,
  eachDay,
  formatDateRange,
  formatDayMonth,
  isISODate,
  isWeekend,
  mondayOf,
  polishHoliday,
  rangesOverlap,
  weekdayLong,
  weekdayShort,
  type ISODate,
} from "@/lib/dates";
import type { JobStatus } from "@/lib/labels";
import { planFeatures } from "@/lib/plans";
import { requireUser } from "@/server/auth";
import { getWeek, type AssignmentWithPeople } from "@/server/queries";
import { todayInPoland } from "@/server/today";

export const metadata: Metadata = { title: "Kalendarz" };

type SearchParams = Promise<{ tydzien?: string | string[] }>;

export default function CalendarPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <SkeletonBlock className="h-16" />
          <SkeletonBlock className="h-96" />
        </div>
      }
    >
      <Calendar searchParams={searchParams} />
    </Suspense>
  );
}

const blockTone: Record<JobStatus, string> = {
  new: "border-l-line-strong bg-surface",
  quoted: "border-l-warning bg-warning-soft",
  accepted: "border-l-info bg-info-soft",
  in_progress: "border-l-ink bg-accent",
  done: "border-l-success bg-success-soft",
  settled: "border-l-line-strong bg-muted",
  cancelled: "border-l-line bg-muted",
};

interface Block {
  id: string;
  jobId: string;
  title: string;
  address: string | null;
  status: JobStatus;
  start: number;
  span: number;
  lane: number;
  range: string;
  /** Ta sama osoba albo ekipa ma w tym czasie inne zlecenie. */
  conflict: boolean;
}

interface Row {
  key: string;
  kind: AssigneeKind;
  name: string;
  detail: string | null;
  items: AssignmentWithPeople[];
}

function assigneeKey(assignment: AssignmentWithPeople) {
  if (assignment.crewId) return `crew:${assignment.crewId}`;
  if (assignment.workerId) return `worker:${assignment.workerId}`;
  if (assignment.subcontractorId) return `sub:${assignment.subcontractorId}`;
  return "owner";
}

async function Calendar({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const [today, params] = await Promise.all([todayInPoland(), searchParams]);
  const requested = typeof params.tydzien === "string" && isISODate(params.tydzien) ? params.tydzien : today;
  const monday = mondayOf(requested);
  const sunday = addDays(monday, 6);
  const days = eachDay(monday, sunday);
  const features = planFeatures(user.company.plan);
  const week = await getWeek(user.company.id, user.company.plan, monday);

  // Wiersze: ekipy (Firma), pracownicy (Zespół: wszyscy, Firma: tylko z osobnymi terminami),
  // podwykonawcy z terminami w tym tygodniu i właściciel, jeśli coś robi sam.
  const byKey = new Map<string, AssignmentWithPeople[]>();
  for (const assignment of week.assignments) {
    const key = assigneeKey(assignment);
    byKey.set(key, [...(byKey.get(key) ?? []), assignment]);
  }
  const rows: Row[] = [];
  for (const crew of week.crews) {
    rows.push({
      key: `crew:${crew.id}`,
      kind: "crew",
      name: crew.name,
      detail: crew.workers.length ? crew.workers.map((worker) => worker.name.split(" ")[0]).join(", ") : crew.members,
      items: byKey.get(`crew:${crew.id}`) ?? [],
    });
  }
  for (const worker of week.workers) {
    const items = byKey.get(`worker:${worker.id}`) ?? [];
    if (features.crews && !items.length) continue;
    rows.push({ key: `worker:${worker.id}`, kind: "worker", name: worker.name, detail: worker.trade, items });
  }
  for (const [key, items] of byKey) {
    if (key.startsWith("sub:")) {
      rows.push({ key, kind: "sub", name: items[0].subcontractor?.name ?? "Podwykonawca", detail: "podwykonawca", items });
    }
  }
  const ownerItems = byKey.get("owner") ?? [];
  if (!features.workers || ownerItems.length) {
    rows.push({ key: "owner", kind: "owner", name: features.workers ? "Ty" : "Twoje zlecenia", detail: null, items: ownerItems });
  }

  const laidOut = rows.map((row) => {
    const sorted = [...row.items].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const laneEnds: number[] = [];
    const blocks: Block[] = sorted.map((assignment) => {
      const start = Math.max(0, daysBetween(monday, assignment.startDate));
      const end = Math.min(6, daysBetween(monday, assignment.endDate));
      let lane = laneEnds.findIndex((laneEnd) => laneEnd < start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(end);
      } else {
        laneEnds[lane] = end;
      }
      return {
        id: assignment.id,
        jobId: assignment.job.id,
        title: assignment.job.title,
        address: assignment.job.address,
        status: assignment.job.status,
        start,
        span: end - start + 1,
        lane,
        range: formatDateRange(assignment.startDate, assignment.endDate),
        conflict: sorted.some(
          (other) =>
            other.id !== assignment.id && rangesOverlap(other.startDate, other.endDate, assignment.startDate, assignment.endDate),
        ),
      };
    });
    return { ...row, blocks, lanes: Math.max(1, laneEnds.length), overlap: blocks.some((block) => block.conflict) };
  });

  const weekHref = (date: ISODate) => (mondayOf(date) === mondayOf(today) ? "/panel/kalendarz" : `/panel/kalendarz?tydzien=${mondayOf(date)}`);
  const peopleLink = features.crews ? "/panel/ekipy" : features.workers ? "/panel/pracownicy" : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kalendarz"
        description={formatDateRange(monday, sunday)}
        actions={
          <nav aria-label="Tygodnie" className="flex gap-2">
            <Link href={weekHref(addDays(monday, -7))} className={buttonClasses("secondary", "md", "no-underline")}>
              <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} />
              <span className="sr-only sm:not-sr-only">Poprzedni</span>
            </Link>
            <Link href="/panel/kalendarz" className={buttonClasses("secondary", "md", "no-underline")}>
              Ten tydzień
            </Link>
            <Link href={weekHref(addDays(monday, 7))} className={buttonClasses("secondary", "md", "no-underline")}>
              <span className="sr-only sm:not-sr-only">Następny</span>
              <ChevronRight aria-hidden="true" size={16} strokeWidth={2} />
            </Link>
          </nav>
        }
      />

      {!laidOut.length ? (
        <EmptyState
          title={features.crews ? "Nie masz jeszcze ekip ani pracowników." : "Nie masz jeszcze pracowników."}
          action={
            peopleLink ? (
              <Link href={peopleLink} className={buttonClasses("primary", "md", "no-underline")}>
                {features.crews ? "Dodaj ekipę" : "Dodaj pracownika"}
              </Link>
            ) : null
          }
        >
          Kalendarz pokazuje, kto gdzie pracuje w danym tygodniu.
        </EmptyState>
      ) : (
        <>
          {/* Komputer i tablet: siatka osoby × dni */}
          <div className="hidden overflow-hidden rounded-lg border border-line bg-surface md:block">
            <div className="grid grid-cols-[11rem_repeat(7,minmax(0,1fr))] border-b border-line bg-page text-sm">
              <span className="px-3 py-2.5 font-medium text-ink-muted">Kto</span>
              {days.map((day) => {
                const holiday = polishHoliday(day);
                const isToday = day === today;
                return (
                  <span key={day} className={`border-l border-line px-2 py-2.5 ${isToday ? "bg-accent-soft" : ""}`}>
                    <span className={`block font-semibold ${isWeekend(day) ? "text-ink-muted" : ""}`}>
                      {weekdayShort(day)} {formatDayMonth(day)}
                    </span>
                    <span className="block truncate text-xs text-ink-muted">{holiday ?? (isToday ? "dziś" : " ")}</span>
                  </span>
                );
              })}
            </div>
            {laidOut.map((row) => (
              <div
                key={row.key}
                className="grid grid-cols-[11rem_repeat(7,minmax(0,1fr))] border-b border-line last:border-b-0"
                style={{ gridTemplateRows: `repeat(${row.lanes}, minmax(3.75rem, auto))` }}
              >
                <div className="flex items-start gap-2.5 px-3 py-2.5" style={{ gridColumn: 1, gridRow: "1 / -1" }}>
                  <AssigneeIcon kind={row.kind} name={row.name} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{row.name}</p>
                    {row.detail ? <p className="truncate text-xs text-ink-muted">{row.detail}</p> : null}
                    {row.overlap ? <p className="mt-0.5 text-xs font-semibold text-danger">nakładające się terminy</p> : null}
                  </div>
                </div>
                {days.map((day, index) => (
                  <div
                    key={day}
                    aria-hidden="true"
                    className={`border-l border-line ${isWeekend(day) || polishHoliday(day) ? "bg-page/70" : ""} ${day === today ? "bg-accent-soft/60" : ""}`}
                    style={{ gridColumn: index + 2, gridRow: "1 / -1" }}
                  />
                ))}
                {row.blocks.map((block) => (
                  <Link
                    key={block.id}
                    href={`/panel/zlecenia/${block.jobId}/plan`}
                    title={`${block.title}, ${block.range}${block.conflict ? ". Termin nakłada się z innym zleceniem" : ""}`}
                    className={`z-10 m-1 min-w-0 rounded-sm border-l-[3px] px-2 py-1.5 no-underline transition-shadow hover:shadow-pop ${blockTone[block.status]} ${
                      block.conflict ? "ring-2 ring-danger/70" : ""
                    }`}
                    style={{ gridColumn: `${block.start + 2} / span ${block.span}`, gridRow: block.lane + 1 }}
                  >
                    <span className="block truncate text-sm font-semibold text-ink">{block.title}</span>
                    <span className="block truncate text-xs text-ink-muted">{block.address ?? block.range}</span>
                  </Link>
                ))}
                {!row.blocks.length ? (
                  <span className="self-center px-3 text-sm text-ink-muted" style={{ gridColumn: "2 / span 7", gridRow: 1 }}>
                    Wolne w tym tygodniu
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          {/* Telefon: lista dzień po dniu */}
          <ol className="space-y-3 md:hidden">
            {days.map((day) => {
              const holiday = polishHoliday(day);
              const items = week.assignments.filter((assignment) => assignment.startDate <= day && assignment.endDate >= day);
              if (!items.length && isWeekend(day)) return null;
              const keys = items.map(assigneeKey);
              const busy = new Set(keys.filter((key, index) => keys.indexOf(key) !== index));
              return (
                <li key={day} className={`overflow-hidden rounded-lg border bg-surface ${day === today ? "border-ink" : "border-line"}`}>
                  <p className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-2.5">
                    <span className="font-semibold">
                      {weekdayLong(day)} {formatDayMonth(day)}
                    </span>
                    <span className="text-xs text-ink-muted">{holiday ?? (day === today ? "dziś" : "")}</span>
                  </p>
                  {items.length ? (
                    <ul className="divide-y divide-line">
                      {items.map((assignment) => {
                        const who = assigneeOf(assignment);
                        return (
                          <li key={assignment.id}>
                            <Link href={`/panel/zlecenia/${assignment.job.id}/plan`} className="flex gap-3 px-4 py-3 no-underline">
                              <AssigneeIcon kind={who.kind} name={who.name} />
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold text-ink">{assignment.job.title}</span>
                                <span className="block text-xs text-ink-muted">
                                  {who.name}
                                  {assignment.job.address ? `, ${assignment.job.address}` : ""}
                                </span>
                                {busy.has(assigneeKey(assignment)) ? (
                                  <span className="mt-0.5 block text-xs font-semibold text-danger">
                                    {who.name} ma tego dnia więcej niż jedno zlecenie
                                  </span>
                                ) : null}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="px-4 py-2.5 text-sm text-ink-muted">Brak zaplanowanych prac.</p>
                  )}
                </li>
              );
            })}
          </ol>

          <p className="text-sm text-ink-muted">
            Terminy dodajesz przy zleceniu, w zakładce „Plan”. Kolor pokazuje status zlecenia: żółty to oferta u klienta, niebieski
            to zaakceptowane, odblaskowy to w realizacji, zielony to zakończone. Czerwona obwódka: ta sama osoba ma w tym czasie
            inne zlecenie.
          </p>
        </>
      )}
    </div>
  );
}
