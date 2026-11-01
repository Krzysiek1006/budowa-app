"use server";

import { and, eq, gte, inArray, lte } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { crews, jobs, sessions, timeEntries, users, workerPayments, workers } from "@/db/schema";
import { formatDayShort, isoInPoland } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { formatPLN } from "@/lib/money";
import { formatHours, formatMonth, monthOf, monthRange, summarizeMonth } from "@/lib/payroll";
import { planFeatures } from "@/lib/plans";
import { hashPassword, requireUser, type CurrentUser } from "@/server/auth";
import { newId, newPublicToken } from "@/server/ids";
import { touchJob } from "@/server/job-access";
import { planBlock } from "@/server/plan-guard";
import { hours, isoDate, money, monthField, optionalId, optionalText, parseForm, text } from "@/server/validation";

// ---------- Pracownicy ----------

const workerSchema = z.object({
  name: text("Wpisz imię i nazwisko pracownika.", 120),
  phone: optionalText(50),
  trade: optionalText(80),
  rate: money("Wpisz stawkę za godzinę, np. 35."),
  crewId: optionalId,
});

/** Ekipa musi należeć do firmy i być w pakiecie. null = bez ekipy, false = nieprawidłowa. */
async function checkCrew(user: CurrentUser, crewId: string | null): Promise<string | null | false> {
  if (!crewId) return null;
  if (!planFeatures(user.company.plan).crews) return null;
  const db = await getDb();
  const [crew] = await db
    .select({ id: crews.id })
    .from(crews)
    .where(and(eq(crews.id, crewId), eq(crews.companyId, user.company.id)))
    .limit(1);
  return crew ? crew.id : false;
}

export async function addWorker(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "workers");
  if (blocked) return blocked;
  const parsed = parseForm(workerSchema, formData);
  if (!parsed.success) return parsed.state;
  const { name, phone, trade, rate, crewId } = parsed.data;
  const crew = await checkCrew(user, crewId);
  if (crew === false) return { ok: false, errors: { crewId: "Wybierz ekipę z listy." } };
  const db = await getDb();
  await db.insert(workers).values({
    id: newId(),
    companyId: user.company.id,
    name,
    phone,
    trade,
    hourlyRateCents: rate,
    crewId: crew,
  });
  refresh();
  return { ok: true, message: `Dodano: ${name}.`, resetKey: newId() };
}

export async function updateWorker(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "workers");
  if (blocked) return blocked;
  const parsed = parseForm(workerSchema.extend({ workerId: z.string().min(1) }), formData);
  if (!parsed.success) return parsed.state;
  const { workerId, name, phone, trade, rate, crewId } = parsed.data;
  const crew = await checkCrew(user, crewId);
  if (crew === false) return { ok: false, errors: { crewId: "Wybierz ekipę z listy." } };
  const db = await getDb();
  await db
    .update(workers)
    .set({ name, phone, trade, hourlyRateCents: rate, crewId: crew })
    .where(and(eq(workers.id, workerId), eq(workers.companyId, user.company.id)));
  refresh();
  return { ok: true, message: "Zapisano. Nowa stawka liczy się od kolejnych wpisów godzin." };
}

/** Zwolnienie albo przywrócenie. Godziny i wypłaty zostają w historii, a dostęp do aplikacji się wyłącza. */
export async function setWorkerActive(formData: FormData) {
  const user = await requireUser();
  const workerId = String(formData.get("workerId") ?? "");
  const active = formData.get("active") === "1";
  const db = await getDb();
  await db
    .update(workers)
    .set({ active })
    .where(and(eq(workers.id, workerId), eq(workers.companyId, user.company.id)));
  if (!active) await disableWorkerAccess(user.company.id, workerId);
  refresh();
}

// ---------- Dostęp pracownika do aplikacji ----------

/** Konto pracownika (rola worker) do wchodzenia przez link. Hasło jest losowe i nikt go nie zna. */
async function ensureWorkerAccount(companyId: string, worker: { id: string; name: string }) {
  const db = await getDb();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.workerId, worker.id)).limit(1);
  if (existing) {
    await db.update(users).set({ name: worker.name }).where(eq(users.id, existing.id));
    return existing.id;
  }
  const id = newId();
  await db.insert(users).values({
    id,
    companyId,
    // Adres tylko wewnętrzny (domena .invalid nie istnieje): pracownik nie loguje się e-mailem.
    email: `pracownik-${worker.id}@konto.invalid`,
    name: worker.name,
    role: "worker",
    workerId: worker.id,
    passwordHash: await hashPassword(newId() + newId()),
  });
  return id;
}

/** Wyłącza link i wylogowuje pracownika ze wszystkich telefonów. */
async function disableWorkerAccess(companyId: string, workerId: string) {
  const db = await getDb();
  const [worker] = await db
    .select({ id: workers.id })
    .from(workers)
    .where(and(eq(workers.id, workerId), eq(workers.companyId, companyId)))
    .limit(1);
  if (!worker) return;
  await db.update(workers).set({ accessToken: null }).where(eq(workers.id, worker.id));
  await db.delete(sessions).where(inArray(sessions.userId, db.select({ id: users.id }).from(users).where(eq(users.workerId, worker.id))));
}

/** Nowy link dla pracownika. Poprzedni przestaje działać, a telefony, na których był zalogowany, są wylogowane. */
export async function createWorkerAccess(formData: FormData) {
  const user = await requireUser();
  if (planBlock(user, "workers")) return;
  const db = await getDb();
  const [worker] = await db
    .select({ id: workers.id, name: workers.name, active: workers.active })
    .from(workers)
    .where(and(eq(workers.id, String(formData.get("workerId") ?? "")), eq(workers.companyId, user.company.id)))
    .limit(1);
  if (!worker?.active) return;
  const accountId = await ensureWorkerAccount(user.company.id, worker);
  await db.delete(sessions).where(eq(sessions.userId, accountId));
  await db.update(workers).set({ accessToken: newPublicToken() }).where(eq(workers.id, worker.id));
  refresh();
}

export async function revokeWorkerAccess(formData: FormData) {
  const user = await requireUser();
  await disableWorkerAccess(user.company.id, String(formData.get("workerId") ?? ""));
  refresh();
}

// ---------- Godziny ----------

const timeEntrySchema = z.object({
  workerId: z.string().min(1, "Wybierz pracownika."),
  jobId: optionalId,
  workDate: isoDate("Wybierz dzień."),
  hours,
  note: optionalText(300),
});

export async function addTimeEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "workers");
  if (blocked) return blocked;
  const parsed = parseForm(timeEntrySchema, formData);
  if (!parsed.success) return parsed.state;
  const { workerId, jobId, workDate, hours: minutes, note } = parsed.data;
  const companyId = user.company.id;
  const db = await getDb();
  const [worker] = await db
    .select({ id: workers.id, name: workers.name, hourlyRateCents: workers.hourlyRateCents })
    .from(workers)
    .where(and(eq(workers.id, workerId), eq(workers.companyId, companyId)))
    .limit(1);
  if (!worker) return { ok: false, errors: { workerId: "Wybierz pracownika z listy." } };
  if (jobId) {
    const [job] = await db
      .select({ id: jobs.id })
      .from(jobs)
      .where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)))
      .limit(1);
    if (!job) return { ok: false, errors: { jobId: "Wybierz zlecenie z listy." } };
  }
  await db.insert(timeEntries).values({
    id: newId(),
    companyId,
    workerId,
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
    message: `Zapisano ${formatHours(minutes)}: ${worker.name}, ${formatDayShort(workDate)}.`,
    // Pracownik, zlecenie i dzień zostają w formularzu, żeby szybko wpisać kolejny dzień.
    values: { workerId, jobId: jobId ?? "", workDate },
    resetKey: newId(),
  };
}

export async function deleteTimeEntry(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const [removed] = await db
    .delete(timeEntries)
    .where(and(eq(timeEntries.id, String(formData.get("entryId") ?? "")), eq(timeEntries.companyId, user.company.id)))
    .returning();
  if (removed?.jobId) await touchJob(removed.jobId);
  refresh();
}

// ---------- Zaliczki i wypłaty ----------

const workerPaymentSchema = z.object({
  workerId: z.string().min(1, "Wybierz pracownika."),
  kind: z.enum(["zaliczka", "wyplata"]),
  amount: money("Wpisz kwotę, np. 500."),
  paidOn: isoDate("Wybierz datę."),
  month: monthField.optional(),
  note: optionalText(300),
});

export async function addWorkerPayment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "workers");
  if (blocked) return blocked;
  const parsed = parseForm(workerPaymentSchema, formData);
  if (!parsed.success) return parsed.state;
  const { workerId, kind, amount, paidOn, month, note } = parsed.data;
  if (amount === 0) return { ok: false, errors: { amount: "Kwota musi być większa od zera." } };
  const db = await getDb();
  const [worker] = await db
    .select({ id: workers.id, name: workers.name })
    .from(workers)
    .where(and(eq(workers.id, workerId), eq(workers.companyId, user.company.id)))
    .limit(1);
  if (!worker) return { ok: false, errors: { workerId: "Wybierz pracownika z listy." } };
  const forMonth = month ?? monthOf(paidOn);
  await db.insert(workerPayments).values({
    id: newId(),
    companyId: user.company.id,
    workerId,
    kind,
    month: forMonth,
    amountCents: amount,
    paidOn,
    note,
  });
  refresh();
  return {
    ok: true,
    message: `${kind === "zaliczka" ? "Zaliczka" : "Wypłata"} ${formatPLN(amount)} za ${formatMonth(forMonth)}: ${worker.name}.`,
    resetKey: newId(),
  };
}

/** Wypłata reszty za miesiąc: zarobek z godzin minus zaliczki i wcześniejsze wypłaty. */
export async function payOutRemaining(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "workers");
  if (blocked) return blocked;
  const parsed = parseForm(z.object({ workerId: z.string().min(1), month: monthField }), formData);
  if (!parsed.success) return { ok: false, message: "Nie udało się odczytać miesiąca. Odśwież stronę." };
  const { workerId, month } = parsed.data;
  const companyId = user.company.id;
  const db = await getDb();
  const [worker] = await db
    .select({ id: workers.id, name: workers.name })
    .from(workers)
    .where(and(eq(workers.id, workerId), eq(workers.companyId, companyId)))
    .limit(1);
  if (!worker) return { ok: false, message: "Nie ma takiego pracownika." };
  const { start, end } = monthRange(month);
  const [entries, paid] = await Promise.all([
    db
      .select({ minutes: timeEntries.minutes, hourlyRateCents: timeEntries.hourlyRateCents })
      .from(timeEntries)
      .where(and(eq(timeEntries.workerId, workerId), gte(timeEntries.workDate, start), lte(timeEntries.workDate, end))),
    db
      .select({ kind: workerPayments.kind, amountCents: workerPayments.amountCents })
      .from(workerPayments)
      .where(and(eq(workerPayments.workerId, workerId), eq(workerPayments.month, month))),
  ]);
  const summary = summarizeMonth(entries, paid);
  if (summary.remainingCents <= 0) return { ok: false, message: `Za ${formatMonth(month)} nie ma już nic do wypłaty.` };
  await db.insert(workerPayments).values({
    id: newId(),
    companyId,
    workerId,
    kind: "wyplata",
    month,
    amountCents: summary.remainingCents,
    paidOn: isoInPoland(new Date()),
  });
  refresh();
  return { ok: true, message: `Zapisano wypłatę ${formatPLN(summary.remainingCents)} za ${formatMonth(month)}: ${worker.name}.` };
}

export async function deleteWorkerPayment(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  await db
    .delete(workerPayments)
    .where(and(eq(workerPayments.id, String(formData.get("paymentId") ?? "")), eq(workerPayments.companyId, user.company.id)));
  refresh();
}
