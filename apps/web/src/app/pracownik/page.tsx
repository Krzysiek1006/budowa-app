import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MapPin, Phone, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { SubmitButton } from "@/components/panel/forms";
import { Card, LoadingList, Money, Stat } from "@/components/panel/primitives";
import { addDays, formatDateRange, formatDayShort } from "@/lib/dates";
import { formatPLN } from "@/lib/money";
import { addMonths, formatHours, formatMonth, monthOf } from "@/lib/payroll";
import { assignmentsForWorker, earliestWorkDate } from "@/lib/worker-app";
import { deleteOwnTimeEntry, logoutWorker } from "@/server/actions/worker-app";
import { requireWorker } from "@/server/auth";
import { getWorker, listAssignmentsInRange, listOpenJobs } from "@/server/queries";
import { todayInPoland } from "@/server/today";
import { OwnTimeEntryForm } from "./worker-forms";

export const metadata: Metadata = { title: "Moje godziny" };

export default function WorkerHomePage() {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <WorkerHome />
    </Suspense>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

async function WorkerHome() {
  const { user, worker } = await requireWorker();
  const today = await todayInPoland();
  const month = monthOf(today);
  const previousMonth = addMonths(month, -1);
  const companyId = user.company.id;
  const [current, previous, jobs, assignments] = await Promise.all([
    getWorker(companyId, worker.id, month),
    getWorker(companyId, worker.id, previousMonth),
    listOpenJobs(companyId),
    listAssignmentsInRange(companyId, today, addDays(today, 6)),
  ]);
  if (!current || !previous) redirect("/pracownik/wyjscie");
  const upcoming = assignmentsForWorker(assignments, worker.id, worker.crewId);
  const earliest = earliestWorkDate(today);
  const { summary } = current;
  const paidOut = summary.advancesCents + summary.payoutsCents;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-ink-muted">{user.company.name}</p>
        <h1 className="heading text-3xl">Cześć, {worker.name.split(/\s+/)[0]}</h1>
      </div>

      <Card title="Wpisz godziny" description="Dzień, zlecenie i ile godzin. Szef od razu to widzi.">
        <OwnTimeEntryForm
          jobs={jobs.map((job) => ({ id: job.id, name: job.title, client: job.client.name }))}
          today={today}
          earliest={earliest}
        />
      </Card>

      <Card title="Najbliższe dni" flush>
        {upcoming.length ? (
          <ul className="divide-y divide-line">
            {upcoming.map((assignment) => (
              <li key={assignment.id} className="space-y-0.5 px-4 py-3 sm:px-5">
                <p className="text-sm text-ink-muted">
                  {formatDateRange(assignment.startDate, assignment.endDate)}
                  {assignment.crew ? `, ${assignment.crew.name}` : ""}
                </p>
                <p className="font-semibold">{assignment.job.title}</p>
                {assignment.job.address ? (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(assignment.job.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-ink"
                  >
                    <MapPin aria-hidden="true" size={14} strokeWidth={1.75} />
                    {assignment.job.address}
                  </a>
                ) : null}
                {assignment.note ? <p className="text-sm text-ink-muted">{assignment.note}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 pb-4 text-sm text-ink-muted sm:px-5">Na najbliższy tydzień nie masz jeszcze zaplanowanych prac.</p>
        )}
      </Card>

      <section aria-labelledby="month-title" className="space-y-3">
        <h2 id="month-title" className="heading text-lg">
          {capitalize(formatMonth(month))}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Godziny" value={formatHours(summary.minutes)} />
          <Stat
            label="Zostało do wypłaty"
            value={<Money cents={Math.max(0, summary.remainingCents)} />}
            tone={summary.remainingCents > 0 ? "accent" : "default"}
          />
        </div>
        <p className="text-sm text-ink-muted">
          Zarobek z godzin {formatPLN(summary.earnedCents)} przy stawce {formatPLN(worker.hourlyRateCents)} za godzinę. Zaliczki i
          wypłaty: {formatPLN(paidOut)}.
        </p>
        {previous.summary.remainingCents > 0 ? (
          <p className="rounded-md bg-accent-soft p-3 text-sm">
            Za {formatMonth(previousMonth)} zostało do wypłaty{" "}
            <span className="font-semibold tabular-nums">{formatPLN(previous.summary.remainingCents)}</span>.
          </p>
        ) : null}
      </section>

      <Card title="Twoje wpisy w tym miesiącu" flush>
        {current.entries.length ? (
          <ul className="divide-y divide-line">
            {current.entries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                <div className="min-w-0 text-sm">
                  <p className="font-medium">
                    {formatDayShort(entry.workDate)}
                    <span className="font-normal text-ink-muted">, {formatHours(entry.minutes)}</span>
                  </p>
                  <p className="truncate text-ink-muted">{entry.job?.title ?? entry.note ?? "Bez zlecenia"}</p>
                </div>
                {entry.workDate >= earliest ? (
                  <ActionButton
                    action={deleteOwnTimeEntry}
                    fields={{ entryId: entry.id }}
                    label={`Usuń godziny z ${formatDayShort(entry.workDate)}`}
                    confirmText="Usunąć ten wpis godzin?"
                    iconOnly
                  >
                    <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                  </ActionButton>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 pb-4 text-sm text-ink-muted sm:px-5">W tym miesiącu nie ma jeszcze wpisów.</p>
        )}
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        {user.company.phone ? (
          <a href={`tel:${user.company.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 text-sm text-ink">
            <Phone aria-hidden="true" size={16} strokeWidth={1.75} />
            Zadzwoń do szefa
          </a>
        ) : (
          <span />
        )}
        <form action={logoutWorker}>
          <SubmitButton variant="quiet" pendingLabel="Wylogowywanie…">
            Wyloguj
          </SubmitButton>
        </form>
      </div>
      <p className="text-xs text-ink-muted">
        <Link href="/polityka-prywatnosci" className="text-ink underline">
          Polityka prywatności
        </Link>
      </p>
    </div>
  );
}
