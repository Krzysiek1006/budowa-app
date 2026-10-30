import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
import { requireUser } from "@/server/auth";
import { getWeek } from "@/server/queries";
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
  quoted: "border-l-line-strong bg-surface",
  accepted: "border-l-accent bg-accent-soft",
  in_progress: "border-l-ink bg-surface",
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
  /** Ta sama ekipa ma w tym czasie inne zlecenie. */
  conflict: boolean;
}

async function Calendar({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const [today, params] = await Promise.all([todayInPoland(), searchParams]);
  const requested = typeof params.tydzien === "string" && isISODate(params.tydzien) ? params.tydzien : today;
  const monday = mondayOf(requested);
  const sunday = addDays(monday, 6);
  const days = eachDay(monday, sunday);
  const { crews, assignments } = await getWeek(user.company.id, monday);

  const rows = crews.map((crew) => {
    const own = assignments
      .filter((assignment) => assignment.crew.id === crew.id)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const laneEnds: number[] = [];
    const blocks: Block[] = own.map((assignment) => {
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
        conflict: own.some(
          (other) =>
            other.id !== assignment.id && rangesOverlap(other.startDate, other.endDate, assignment.startDate, assignment.endDate),
        ),
      };
    });
    return { crew, blocks, lanes: Math.max(1, laneEnds.length), overlap: blocks.some((block) => block.conflict) };
  });

  const weekHref = (date: ISODate) => (mondayOf(date) === mondayOf(today) ? "/panel/kalendarz" : `/panel/kalendarz?tydzien=${mondayOf(date)}`);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kalendarz ekip"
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

      {!crews.length ? (
        <EmptyState
          title="Nie masz jeszcze ekip."
          action={
            <Link href="/panel/ekipy" className={buttonClasses("primary", "md", "no-underline")}>
              Dodaj ekipę
            </Link>
          }
        >
          Kalendarz pokazuje, która ekipa gdzie pracuje w danym tygodniu.
        </EmptyState>
      ) : (
        <>
          {/* Komputer i tablet: siatka ekipy × dni */}
          <div className="hidden overflow-hidden rounded-lg border border-line bg-surface md:block">
            <div className="grid grid-cols-[9.5rem_repeat(7,minmax(0,1fr))] border-b border-line bg-muted text-sm">
              <span className="px-3 py-2 font-semibold text-ink-muted">Ekipa</span>
              {days.map((day) => {
                const holiday = polishHoliday(day);
                const isToday = day === today;
                return (
                  <span key={day} className={`border-l border-line px-2 py-2 ${isToday ? "bg-accent-soft" : ""}`}>
                    <span className={`block font-semibold ${isWeekend(day) ? "text-ink-muted" : ""}`}>
                      {weekdayShort(day)} {formatDayMonth(day)}
                    </span>
                    <span className="block truncate text-xs text-ink-muted">{holiday ?? (isToday ? "dziś" : " ")}</span>
                  </span>
                );
              })}
            </div>
            {rows.map(({ crew, blocks, lanes, overlap }) => (
              <div
                key={crew.id}
                className="grid grid-cols-[9.5rem_repeat(7,minmax(0,1fr))] border-b border-line last:border-b-0"
                style={{ gridTemplateRows: `repeat(${lanes}, minmax(3.5rem, auto))` }}
              >
                <div className="px-3 py-2" style={{ gridColumn: 1, gridRow: "1 / -1" }}>
                  <p className="font-semibold">{crew.name}</p>
                  {crew.members ? <p className="text-xs text-ink-muted">{crew.members}</p> : null}
                  {overlap ? <p className="mt-1 text-xs font-semibold text-danger">nakładające się terminy</p> : null}
                </div>
                {days.map((day, index) => (
                  <div
                    key={day}
                    aria-hidden="true"
                    className={`border-l border-line ${isWeekend(day) || polishHoliday(day) ? "bg-muted/60" : ""} ${day === today ? "bg-accent-soft/50" : ""}`}
                    style={{ gridColumn: index + 2, gridRow: "1 / -1" }}
                  />
                ))}
                {blocks.map((block) => (
                  <Link
                    key={block.id}
                    href={`/panel/zlecenia/${block.jobId}/plan`}
                    title={`${block.title}, ${block.range}${block.conflict ? ". Termin nakłada się z innym zleceniem tej ekipy" : ""}`}
                    className={`z-10 m-1 min-w-0 rounded-sm border border-line border-l-[3px] px-2 py-1 no-underline transition-colors hover:border-line-strong ${blockTone[block.status]} ${
                      block.conflict ? "ring-1 ring-danger/60" : ""
                    }`}
                    style={{ gridColumn: `${block.start + 2} / span ${block.span}`, gridRow: block.lane + 1 }}
                  >
                    <span className="block truncate text-sm font-semibold text-ink">{block.title}</span>
                    <span className="block truncate text-xs text-ink-muted">{block.address ?? block.range}</span>
                  </Link>
                ))}
                {!blocks.length ? (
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
              const items = assignments.filter((assignment) => assignment.startDate <= day && assignment.endDate >= day);
              if (!items.length && isWeekend(day)) return null;
              const busyCrews = new Set(
                items
                  .map((assignment) => assignment.crew.id)
                  .filter((crewId, index, all) => all.indexOf(crewId) !== index),
              );
              return (
                <li key={day} className={`rounded-lg border bg-surface ${day === today ? "border-ink" : "border-line"}`}>
                  <p className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-2.5">
                    <span className="font-semibold">
                      {weekdayLong(day)} {formatDayMonth(day)}
                    </span>
                    <span className="text-xs text-ink-muted">{holiday ?? (day === today ? "dziś" : "")}</span>
                  </p>
                  {items.length ? (
                    <ul className="divide-y divide-line">
                      {items.map((assignment) => (
                        <li key={assignment.id}>
                          <Link href={`/panel/zlecenia/${assignment.job.id}/plan`} className="block px-4 py-2.5 no-underline">
                            <span className="block text-sm font-semibold text-ink">
                              {assignment.crew.name}: {assignment.job.title}
                            </span>
                            <span className="block text-xs text-ink-muted">
                              {[assignment.job.address, formatDateRange(assignment.startDate, assignment.endDate)].filter(Boolean).join(" · ")}
                            </span>
                            {busyCrews.has(assignment.crew.id) ? (
                              <span className="mt-0.5 block text-xs font-semibold text-danger">
                                {assignment.crew.name} ma tego dnia więcej niż jedno zlecenie
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-4 py-2.5 text-sm text-ink-muted">Brak zaplanowanych prac.</p>
                  )}
                </li>
              );
            })}
          </ol>

          <p className="text-sm text-ink-muted">
            Terminy dodajesz przy zleceniu, w zakładce „Plan”. Kolor bloku pokazuje status zlecenia: żółty to zaakceptowane, ciemna krawędź to w realizacji, zielony to zakończone. Czerwona obwódka oznacza, że ekipa ma w tym czasie inne zlecenie.
          </p>
        </>
      )}
    </div>
  );
}
