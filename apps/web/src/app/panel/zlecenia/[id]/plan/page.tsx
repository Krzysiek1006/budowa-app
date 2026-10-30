import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { AssigneeIcon, assigneeOf } from "@/components/panel/people";
import { Card, EmptyState, LoadingList } from "@/components/panel/primitives";
import { eachDay, formatDateRange, formatDayShort, polishHoliday, workingDays, workingDaysLabel } from "@/lib/dates";
import { planFeatures } from "@/lib/plans";
import { deleteAssignment } from "@/server/actions/work";
import { requireUser } from "@/server/auth";
import { getJob, listCrews, listSubcontractors, listWorkers } from "@/server/queries";
import { todayInPoland } from "@/server/today";
import { AssignmentForm, type PersonOption } from "./assignment-form";

export const metadata: Metadata = { title: "Plan" };

type Params = Promise<{ id: string }>;

export default function PlanPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={3} />}>
      <Plan params={params} />
    </Suspense>
  );
}

async function Plan({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const features = planFeatures(user.company.plan);
  const companyId = user.company.id;
  const [job, crews, workers, subcontractors, today] = await Promise.all([
    getJob(companyId, id),
    features.crews ? listCrews(companyId) : Promise.resolve([]),
    features.workers ? listWorkers(companyId) : Promise.resolve([]),
    features.subcontractors ? listSubcontractors(companyId) : Promise.resolve([]),
    todayInPoland(),
  ]);
  if (!job) notFound();

  const people: PersonOption[] = [
    ...crews.map((crew) => ({
      value: `crew:${crew.id}`,
      kind: "crew" as const,
      name: crew.name,
      detail: crew.workers.length ? crew.workers.map((worker) => worker.name.split(" ")[0]).join(", ") : crew.members,
    })),
    ...workers.map((worker) => ({ value: `worker:${worker.id}`, kind: "worker" as const, name: worker.name, detail: worker.trade })),
    ...subcontractors.map((sub) => ({ value: `sub:${sub.id}`, kind: "sub" as const, name: sub.name, detail: sub.trade })),
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card
        id="plan-list"
        title="Terminy tego zlecenia"
        actions={
          <Link href="/panel/kalendarz" className="text-sm font-medium text-ink underline">
            Zobacz kalendarz
          </Link>
        }
        className="self-start"
      >
        {job.assignments.length ? (
          <ul className="divide-y divide-line">
            {job.assignments.map((assignment) => {
              const who = assigneeOf(assignment);
              const holidays = eachDay(assignment.startDate, assignment.endDate)
                .map((day) => ({ day, name: polishHoliday(day) }))
                .filter((entry) => entry.name);
              return (
                <li key={assignment.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 gap-3">
                    <AssigneeIcon kind={who.kind} name={who.name} />
                    <div className="min-w-0">
                      <p className="font-semibold">{who.name}</p>
                      <p className="text-sm">
                        {formatDateRange(assignment.startDate, assignment.endDate)}
                        <span className="text-ink-muted">, {workingDaysLabel(workingDays(assignment.startDate, assignment.endDate))}</span>
                      </p>
                      {holidays.length ? (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Święto w tym czasie: {holidays.map((entry) => `${entry.name} (${formatDayShort(entry.day)})`).join(", ")}.
                        </p>
                      ) : null}
                      {assignment.note ? <p className="mt-1 text-sm text-ink-muted">{assignment.note}</p> : null}
                    </div>
                  </div>
                  <ActionButton
                    action={deleteAssignment}
                    fields={{ assignmentId: assignment.id }}
                    label={`Usuń termin ${formatDateRange(assignment.startDate, assignment.endDate)}`}
                    confirmText="Usunąć ten termin?"
                    iconOnly
                  >
                    <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                  </ActionButton>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState title="Zlecenie nie ma jeszcze terminu.">
            {features.workers ? "Wybierz, kto pracuje, i daty." : "Ustaw daty prac."} Klient zobaczy termin na swojej stronie.
          </EmptyState>
        )}
      </Card>

      <Card id="plan-new" title="Dodaj termin" className="self-start">
        <AssignmentForm jobId={job.id} people={people} today={today} />
        {features.workers && !people.length ? (
          <p className="mt-4 text-sm text-ink-muted">
            Na liście pojawią się{" "}
            <Link href="/panel/pracownicy" className="text-ink underline">
              pracownicy
            </Link>
            {features.crews ? " i ekipy" : ""}, gdy ich dodasz.
          </p>
        ) : null}
      </Card>
    </div>
  );
}
