import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { Card, EmptyState, LoadingList } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { eachDay, formatDateRange, formatDayShort, polishHoliday, workingDays, workingDaysLabel } from "@/lib/dates";
import { deleteAssignment } from "@/server/actions/work";
import { requireUser } from "@/server/auth";
import { getJob, listCrews } from "@/server/queries";
import { todayInPoland } from "@/server/today";
import { AssignmentForm } from "./assignment-form";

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
  const [job, crews, today] = await Promise.all([getJob(user.company.id, id), listCrews(user.company.id), todayInPoland()]);
  if (!job) notFound();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card
        id="plan-list"
        title="Terminy tego zlecenia"
        actions={
          <Link href="/panel/kalendarz" className="text-sm font-medium text-ink underline">
            Kalendarz wszystkich ekip
          </Link>
        }
        className="self-start"
      >
        {job.assignments.length ? (
          <ul className="divide-y divide-line">
            {job.assignments.map((assignment) => {
              const holidays = eachDay(assignment.startDate, assignment.endDate)
                .map((day) => ({ day, name: polishHoliday(day) }))
                .filter((entry) => entry.name);
              return (
                <li key={assignment.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-semibold">{assignment.crew.name}</p>
                    <p className="text-sm">
                      {formatDateRange(assignment.startDate, assignment.endDate)}
                      <span className="text-ink-muted"> · {workingDaysLabel(workingDays(assignment.startDate, assignment.endDate))}</span>
                    </p>
                    {holidays.length ? (
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Święto w tym czasie: {holidays.map((entry) => `${entry.name} (${formatDayShort(entry.day)})`).join(", ")}.
                      </p>
                    ) : null}
                    {assignment.note ? <p className="mt-1 text-sm text-ink-muted">{assignment.note}</p> : null}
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
            Wybierz ekipę i daty. Klient zobaczy planowany termin na swojej stronie.
          </EmptyState>
        )}
      </Card>

      <Card id="plan-new" title="Dodaj termin" className="self-start">
        {crews.length ? (
          <AssignmentForm
            jobId={job.id}
            crews={crews.map((crew) => ({ id: crew.id, name: crew.name, members: crew.members }))}
            today={today}
          />
        ) : (
          <EmptyState
            title="Najpierw dodaj ekipę."
            action={
              <Link href="/panel/ekipy" className={buttonClasses("secondary", "md", "no-underline")}>
                Przejdź do ekip
              </Link>
            }
          />
        )}
      </Card>
    </div>
  );
}
