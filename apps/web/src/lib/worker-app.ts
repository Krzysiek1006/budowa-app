import { addDays, type ISODate } from "./dates.ts";

/** Ile dni wstecz pracownik sam wpisuje albo usuwa swoje godziny. Starsze wpisy poprawia szef. */
export const WORK_DATE_WINDOW_DAYS = 31;

export function earliestWorkDate(today: ISODate): ISODate {
  return addDays(today, -WORK_DATE_WINDOW_DAYS);
}

/** Dzień, który pracownik może sam wpisać: nie z przyszłości i nie starszy niż okno. */
export function workDateAllowed(date: ISODate, today: ISODate): boolean {
  return date <= today && date >= earliestWorkDate(today);
}

/** Terminy pracownika: przypisane jemu albo ekipie, w której jest. */
export function assignmentsForWorker<T extends { workerId: string | null; crewId: string | null }>(
  assignments: T[],
  workerId: string,
  crewId: string | null,
): T[] {
  return assignments.filter((assignment) => assignment.workerId === workerId || (crewId !== null && assignment.crewId === crewId));
}
