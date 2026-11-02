"use server";

import { and, eq, gte, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { jobs, timeEntries } from "@/db/schema";
import { formatDayShort, isoInPoland } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { formatHours } from "@/lib/payroll";
import { earliestWorkDate, workDateAllowed, WORK_DATE_WINDOW_DAYS } from "@/lib/worker-app";
import { endSession, getCurrentUser, isDemoCompany, requireWorker, startSession } from "@/server/auth";
import { newId } from "@/server/ids";
import { touchJob } from "@/server/job-access";
import { OPEN_JOB_STATUSES } from "@/server/queries";
import { hours, isoDate, optionalId, optionalText, parseForm } from "@/server/validation";
import { findWorkerAccess } from "@/server/worker-access";

/** Wejście z linku od szefa: token sprawdzamy jeszcze raz i logujemy pracownika na tym telefonie. */
export async function enterAsWorker(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const access = await findWorkerAccess(token);
  if (!access) redirect("/pracownik/wyjscie");
  // Szef, który otworzy link u siebie, nie zostaje przez przypadek wylogowany z panelu.
  const current = await getCurrentUser();
  if (current && current.role !== "worker") redirect("/panel");
  // Telefon zapamiętujemy na 30 dni tylko wtedy, gdy pracownik sam to zaznaczył. W demo nigdy: konto zniknie następnego dnia.
  const remember = formData.get("remember") === "on" && !(await isDemoCompany(access.companyId));
  await startSession(access.userId, { remember });
  redirect("/pracownik");
}

export async function logoutWorker() {
  await endSession();
  redirect("/pracownik/wyjscie");
}

const ownEntrySchema = z.object({
  jobId: optionalId,
  workDate: isoDate("Wybierz dzień."),
  hours,
  note: optionalText(300),
});

/** Pracownik wpisuje swoje godziny. Kto i za jaką stawkę: zawsze z sesji, nigdy z formularza. */
export async function addOwnTimeEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, worker } = await requireWorker();
  const parsed = parseForm(ownEntrySchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, workDate, hours: minutes, note } = parsed.data;
  const today = isoInPoland(new Date());
  if (!workDateAllowed(workDate, today)) {
    return {
      ok: false,
      errors: {
        workDate:
          workDate > today
            ? "Godziny wpisuje się po pracy. Wybierz dzisiejszy albo wcześniejszy dzień."
            : `Wybierz dzień z ostatnich ${WORK_DATE_WINDOW_DAYS} dni. Starsze godziny wpisuje szef.`,
      },
      values: { jobId: jobId ?? "", workDate, hours: String(formData.get("hours") ?? ""), note: note ?? "" },
    };
  }
  const db = await getDb();
  if (jobId) {
    const [job] = await db
      .select({ id: jobs.id })
      .from(jobs)
      .where(and(eq(jobs.id, jobId), eq(jobs.companyId, user.company.id), inArray(jobs.status, [...OPEN_JOB_STATUSES])))
      .limit(1);
    if (!job) return { ok: false, errors: { jobId: "Wybierz zlecenie z listy." } };
  }
  await db.insert(timeEntries).values({
    id: newId(),
    companyId: user.company.id,
    workerId: worker.id,
    jobId,
    workDate,
    minutes,
    hourlyRateCents: worker.hourlyRateCents,
    note,
  });
  if (jobId) await touchJob(jobId);
  refresh();
  return {
    ok: true,
    message: `Zapisano ${formatHours(minutes)} za ${formatDayShort(workDate)}.`,
    // Zlecenie i dzień zostają w formularzu, żeby szybko wpisać kolejny dzień.
    values: { jobId: jobId ?? "", workDate },
    resetKey: newId(),
  };
}

/** Pracownik usuwa swój wpis, tylko z tego samego okna dni, w którym może wpisywać. */
export async function deleteOwnTimeEntry(formData: FormData) {
  const { worker } = await requireWorker();
  const db = await getDb();
  const [removed] = await db
    .delete(timeEntries)
    .where(
      and(
        eq(timeEntries.id, String(formData.get("entryId") ?? "")),
        eq(timeEntries.workerId, worker.id),
        gte(timeEntries.workDate, earliestWorkDate(isoInPoland(new Date()))),
      ),
    )
    .returning();
  if (removed?.jobId) await touchJob(removed.jobId);
  refresh();
}
