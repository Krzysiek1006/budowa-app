"use server";

import { and, eq, gte, lte, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { assignments, costs, crews, payments } from "@/db/schema";
import { formatDateRange, formatDayShort, workingDays, workingDaysLabel } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { COST_CATEGORIES, costCategoryLabel, PAYMENT_KINDS, PAYMENT_METHODS, paymentKindLabel, paymentMethodLabel } from "@/lib/labels";
import { formatPLN } from "@/lib/money";
import { requireUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { logEvent, ownJobOr404, touchJob } from "@/server/job-access";
import { isoDate, money, optionalText, parseForm, text } from "@/server/validation";

// ---------- Terminy ekip ----------

const assignmentSchema = z
  .object({
    jobId: z.string().min(1),
    crewId: z.string().min(1, "Wybierz ekipę."),
    startDate: isoDate("Wybierz dzień rozpoczęcia."),
    endDate: isoDate("Wybierz dzień zakończenia."),
    note: optionalText(500),
  })
  .refine((value) => value.endDate >= value.startDate, {
    path: ["endDate"],
    message: "Koniec nie może być przed początkiem.",
  });

export async function addAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(assignmentSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, crewId, startDate, endDate, note } = parsed.data;
  const companyId = user.company.id;
  await ownJobOr404(companyId, jobId);
  const db = await getDb();
  const [crew] = await db
    .select()
    .from(crews)
    .where(and(eq(crews.id, crewId), eq(crews.companyId, companyId)))
    .limit(1);
  if (!crew) return { ok: false, errors: { crewId: "Wybierz ekipę z listy." } };

  const overlapping = await db.query.assignments.findMany({
    where: and(
      eq(assignments.companyId, companyId),
      eq(assignments.crewId, crewId),
      ne(assignments.jobId, jobId),
      lte(assignments.startDate, endDate),
      gte(assignments.endDate, startDate),
    ),
    with: { job: { columns: { title: true } } },
  });

  await db.insert(assignments).values({ id: newId(), companyId, jobId, crewId, startDate, endDate, note });
  await logEvent(companyId, jobId, `Zaplanowano prace: ${crew.name}, ${formatDateRange(startDate, endDate)}.`, true);
  refresh();

  return {
    ok: true,
    message: `Zaplanowano: ${crew.name}, ${formatDateRange(startDate, endDate)} (${workingDaysLabel(workingDays(startDate, endDate))}).`,
    resetKey: newId(),
    warning: overlapping.length
      ? `${crew.name} ma w tym czasie też: ${overlapping
          .map((a) => `${a.job.title} (${formatDayShort(a.startDate)}–${formatDayShort(a.endDate)})`)
          .join(", ")}.`
      : undefined,
  };
}

export async function deleteAssignment(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const [removed] = await db
    .delete(assignments)
    .where(and(eq(assignments.id, String(formData.get("assignmentId") ?? "")), eq(assignments.companyId, user.company.id)))
    .returning();
  if (removed) await logEvent(user.company.id, removed.jobId, `Usunięto termin ${formatDateRange(removed.startDate, removed.endDate)}.`);
  refresh();
}

// ---------- Wpłaty ----------

const paymentSchema = z.object({
  jobId: z.string().min(1),
  kind: z.enum(PAYMENT_KINDS),
  method: z.enum(PAYMENT_METHODS),
  amount: money("Wpisz kwotę wpłaty, np. 1500."),
  paidOn: isoDate("Wybierz datę wpłaty."),
  note: optionalText(300),
});

export async function addPayment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(paymentSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, kind, method, amount, paidOn, note } = parsed.data;
  if (amount === 0) return { ok: false, errors: { amount: "Kwota musi być większa od zera." } };
  await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  await db.insert(payments).values({ id: newId(), companyId: user.company.id, jobId, kind, method, amountCents: amount, paidOn, note });
  await logEvent(
    user.company.id,
    jobId,
    `Odnotowano wpłatę: ${paymentKindLabel[kind].toLowerCase()} ${formatPLN(amount)} (${paymentMethodLabel[method]}).`,
    true,
  );
  refresh();
  return { ok: true, message: "Zapisano wpłatę.", resetKey: newId() };
}

export async function deletePayment(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const [removed] = await db
    .delete(payments)
    .where(and(eq(payments.id, String(formData.get("paymentId") ?? "")), eq(payments.companyId, user.company.id)))
    .returning();
  if (removed) await logEvent(user.company.id, removed.jobId, `Usunięto wpłatę ${formatPLN(removed.amountCents)}.`);
  refresh();
}

// ---------- Koszty ----------

const costSchema = z.object({
  jobId: z.string().min(1),
  name: text("Wpisz, za co jest koszt."),
  category: z.enum(COST_CATEGORIES),
  amount: money("Wpisz kwotę netto, np. 340."),
  incurredOn: isoDate("Wybierz datę."),
});

export async function addCost(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(costSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, name, category, amount, incurredOn } = parsed.data;
  await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  await db.insert(costs).values({ id: newId(), companyId: user.company.id, jobId, name, category, amountCents: amount, incurredOn });
  await touchJob(jobId);
  refresh();
  return { ok: true, message: `Dodano koszt: ${costCategoryLabel[category].toLowerCase()}, ${formatPLN(amount)}.`, resetKey: newId() };
}

export async function deleteCost(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  const [removed] = await db
    .delete(costs)
    .where(and(eq(costs.id, String(formData.get("costId") ?? "")), eq(costs.companyId, user.company.id)))
    .returning();
  if (removed) await touchJob(removed.jobId);
  refresh();
}
