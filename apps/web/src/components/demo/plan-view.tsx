"use client";

import type { Dispatch, ReactNode } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import {
  BOOKINGS,
  JOB,
  OUTPUT_M2_PER_PERSON_DAY,
  TEAMS,
  VISIBLE_DAYS,
  bookingFor,
  dayMonth,
  durationDays,
  firstFreeStart,
  formatDayLong,
  formatDayShort,
  formatNumber,
  peopleLabel,
  weekdayShort,
  workingDaysLabel,
  type Booking,
  type CalendarDay,
  type DemoAction,
  type DemoState,
  type Derived,
  type Team,
} from "./model";
import { Notice } from "./parts";

interface PlanViewProps {
  state: DemoState;
  derived: Derived;
  calendar: CalendarDay[];
  dispatch: Dispatch<DemoAction>;
  onNext: () => void;
}

const WEEKS = [0, 1];

export function PlanView({ state, derived, calendar, dispatch, onNext }: PlanViewProps) {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="min-w-0 space-y-7">
        <fieldset>
          <legend className="text-lg font-semibold">Ekipa</legend>
          <p className="mt-1 text-sm text-ink-muted">
            Czas pracy wynika z metrażu w wycenie: {formatNumber(derived.totalAreaM2)} m², ok.{" "}
            {OUTPUT_M2_PER_PERSON_DAY} m² na osobę dziennie.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
            {TEAMS.map((team) => {
              const checked = team.id === state.teamId;
              const days = durationDays(derived.totalAreaM2, team.members.length);
              return (
                <label
                  key={team.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${
                    checked ? "border-ink bg-accent-soft" : "border-line-strong bg-surface hover:bg-muted"
                  }`}
                >
                  <input
                    type="radio"
                    name="demo-team"
                    value={team.id}
                    checked={checked}
                    onChange={() => dispatch({ type: "setTeam", teamId: team.id })}
                    className="mt-1 size-4 shrink-0 accent-ink outline-none"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold">{team.name}</span>
                    <span className="block text-sm text-ink-muted">{team.members.join(", ")}</span>
                    <span className="mt-1 block text-sm">
                      {peopleLabel(team.members.length)} · {workingDaysLabel(days)}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">Początek prac</legend>
          <p className="mt-1 text-sm text-ink-muted">
            Najbliższe dwa tygodnie. Kreska pod dniem: {derived.team.name} ma wtedy inne zlecenie.
          </p>
          <div className="mt-3 space-y-2">
            {WEEKS.map((week) => (
              <div key={week} className="grid grid-cols-5 gap-1.5">
                {calendar.slice(week * 5, week * 5 + 5).map((day) => (
                  <DayButton
                    key={day.index}
                    day={day}
                    team={derived.team}
                    busy={bookingFor(derived.team.id, day.index, calendar)}
                    selected={day.index === state.startDay}
                    onSelect={() => dispatch({ type: "setStartDay", day: day.index })}
                  />
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        <ScheduleSummary state={state} derived={derived} calendar={calendar} dispatch={dispatch} />
      </div>

      <TeamCalendar state={state} derived={derived} calendar={calendar} dispatch={dispatch} />

      <div className="flex justify-end xl:col-span-2">
        <button type="button" onClick={onNext} className={buttonClasses("secondary", "md")}>
          Dalej: rozliczenie
          <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

function DayButton({
  day,
  team,
  busy,
  selected,
  onSelect,
}: {
  day: CalendarDay;
  team: Team;
  busy: Booking | null;
  selected: boolean;
  onSelect: () => void;
}) {
  const holiday = day.holiday;
  const description = holiday
    ? `, święto: ${holiday}`
    : busy
      ? `, ${team.name} ma inne zlecenie: ${busy.title}`
      : ", wolne";

  return (
    <button
      type="button"
      disabled={holiday !== null}
      aria-pressed={selected}
      aria-label={`${formatDayLong(day)}${description}`}
      onClick={onSelect}
      className={`relative flex h-14 flex-col items-center justify-center rounded-md border text-sm transition-colors ${
        selected
          ? "border-ink bg-accent font-semibold text-ink"
          : holiday
            ? "cursor-not-allowed border-dashed border-line-strong bg-muted text-ink-muted"
            : "border-line-strong bg-surface text-ink hover:bg-muted"
      }`}
    >
      <span className="text-xs">{weekdayShort(day)}</span>
      <span className="font-semibold tabular-nums">{dayMonth(day) || " "}</span>
      {holiday ? <span className="text-[0.625rem] leading-none">święto</span> : null}
      {busy && !holiday ? (
        <span aria-hidden="true" className="absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-ink" />
      ) : null}
    </button>
  );
}

function groupBookings(bookings: Booking[], calendar: CalendarDay[]) {
  const groups = new Map<string, { title: string; place: string; days: string[] }>();
  for (const booking of bookings) {
    const key = `${booking.title}|${booking.place}`;
    const group = groups.get(key) ?? { title: booking.title, place: booking.place, days: [] };
    group.days.push(formatDayShort(calendar[booking.day]));
    groups.set(key, group);
  }
  return [...groups.values()];
}

function ScheduleSummary({ state, derived, calendar, dispatch }: Omit<PlanViewProps, "onNext">) {
  const free = derived.conflicts.length ? firstFreeStart(state.teamId, derived.duration, calendar) : null;
  const conflicts = groupBookings(derived.conflicts, calendar);
  const lastDay = derived.days[derived.days.length - 1] ?? state.startDay;

  return (
    <div className="rounded-md border border-line bg-page p-4" aria-live="polite">
      <p className="text-sm text-ink-muted">Termin</p>
      <p className="mt-0.5 font-semibold">
        {derived.team.name}: {workingDaysLabel(derived.duration)}
      </p>
      <p className="text-sm tabular-nums">
        {formatDayShort(derived.startDay)}
        {derived.endDay && derived.endDay.index !== derived.startDay.index ? ` – ${formatDayShort(derived.endDay)}` : ""}
      </p>

      {derived.holidaysInRange.length ? (
        <p className="mt-2 text-sm text-ink-muted">
          W tym czasie wypada święto ({derived.holidaysInRange.map((day) => `${day.holiday}, ${formatDayShort(day)}`).join("; ")}),
          więc ten dzień nie liczy się do pracy.
        </p>
      ) : null}

      {lastDay >= VISIBLE_DAYS ? (
        <p className="mt-2 text-sm text-ink-muted">Część prac wypada już po widocznych dwóch tygodniach.</p>
      ) : null}

      {conflicts.length ? (
        <Notice tone="danger" className="mt-3">
          <p>
            {derived.team.name} ma w tym czasie inne zlecenie:{" "}
            {conflicts.map((group) => `${group.title}, ${group.place} (${group.days.join(", ")})`).join("; ")}. Wybierz
            inny dzień albo inną ekipę.
          </p>
          {free !== null ? (
            <button
              type="button"
              className={buttonClasses("secondary", "md", "mt-3")}
              onClick={() => dispatch({ type: "setStartDay", day: free })}
            >
              Wybierz pierwszy wolny termin: {formatDayShort(calendar[free])}
            </button>
          ) : (
            <p className="mt-2">W najbliższych dwóch tygodniach ta ekipa nie ma tylu wolnych dni.</p>
          )}
        </Notice>
      ) : (
        <p className="mt-3 flex items-center gap-2 text-sm text-success">
          <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} />
          Ekipa jest wolna w tym terminie.
        </p>
      )}
    </div>
  );
}

function TeamCalendar({ state, derived, calendar, dispatch }: Omit<PlanViewProps, "onNext">) {
  const jobDays = new Set(derived.days);

  return (
    <section aria-labelledby="demo-calendar-title" className="min-w-0">
      <h3 id="demo-calendar-title" className="text-lg font-semibold">
        Kalendarz ekip
      </h3>
      <p className="mt-1 text-sm text-ink-muted">Możesz też kliknąć dzień w kolumnie ekipy, żeby od niego zacząć prace.</p>

      <ul aria-hidden="true" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-accent" /> {JOB.short}, to zlecenie
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-line-strong bg-muted" /> inne zlecenie
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-danger bg-danger-soft" /> konflikt
        </li>
      </ul>

      <div aria-hidden="true" className="mt-3 overflow-hidden rounded-md border border-line bg-surface">
        <div className="grid grid-cols-[3.75rem_repeat(3,minmax(0,1fr))] sm:grid-cols-[4.25rem_repeat(3,minmax(0,1fr))] bg-muted text-xs font-semibold">
          <span className="px-2 py-2 text-ink-muted">Dzień</span>
          {TEAMS.map((team) => (
            <span key={team.id} className={`truncate px-2 py-2 ${team.id === state.teamId ? "text-ink" : "text-ink-muted"}`}>
              {team.name}
            </span>
          ))}
        </div>

        {WEEKS.map((week) => (
          <div key={week} className={week === 1 ? "border-t-2 border-line-strong" : ""}>
            {calendar.slice(week * 5, week * 5 + 5).map((day) => (
              <div key={day.index} className="grid grid-cols-[3.75rem_repeat(3,minmax(0,1fr))] sm:grid-cols-[4.25rem_repeat(3,minmax(0,1fr))] border-t border-line first:border-t-0">
                <div className="px-2 py-1.5 text-xs leading-4">
                  <span className="block font-semibold">{weekdayShort(day)}</span>
                  <span className="block text-ink-muted tabular-nums">{dayMonth(day) || " "}</span>
                </div>
                {day.holiday ? (
                  <div className="col-span-3 flex items-center bg-muted px-2 text-xs text-ink-muted">{day.holiday}, dzień wolny</div>
                ) : (
                  TEAMS.map((team) => {
                    const booking = bookingFor(team.id, day.index, calendar);
                    const isJob = team.id === state.teamId && jobDays.has(day.index);
                    return (
                      <CalendarCell
                        key={team.id}
                        booking={booking}
                        isJob={isJob}
                        onPick={() => dispatch({ type: "schedule", teamId: team.id, day: day.index })}
                      />
                    );
                  })
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="sr-only">
        <p>Inne zlecenia ekip w najbliższych dwóch tygodniach:</p>
        <ul>
          {TEAMS.map((team) => {
            const groups = groupBookings(
              BOOKINGS.filter((booking) => booking.teamId === team.id && !calendar[booking.day]?.holiday),
              calendar,
            );
            return (
              <li key={team.id}>
                {team.name}: {groups.map((group) => `${group.title}, ${group.place}, ${group.days.join(", ")}`).join("; ")}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function CalendarCell({ booking, isJob, onPick }: { booking: Booking | null; isJob: boolean; onPick: () => void }) {
  let content: ReactNode = null;
  let className = "hover:bg-muted";

  if (isJob && booking) {
    className = "bg-danger-soft ring-1 ring-inset ring-danger";
    content = (
      <>
        <span className="block truncate font-semibold text-danger">Konflikt</span>
        <span className="block truncate text-ink">{booking.short}</span>
      </>
    );
  } else if (isJob) {
    className = "bg-accent";
    content = <span className="block truncate font-semibold text-ink">{JOB.short}</span>;
  } else if (booking) {
    className = "bg-muted hover:bg-line";
    content = <span className="block truncate text-ink">{booking.short}</span>;
  }

  return (
    <div
      onClick={onPick}
      className={`m-0.5 flex min-h-10 cursor-pointer flex-col justify-center rounded-sm px-1.5 text-xs leading-4 transition-colors sm:px-2 ${className}`}
    >
      {content}
    </div>
  );
}
