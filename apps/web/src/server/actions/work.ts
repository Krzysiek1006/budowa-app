"use server";

import { and, eq, gte, isNull, lte, ne, type SQL } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { assignments, costs, crews, payments, subcontractors, workers } from "@/db/schema";
import { formatDateRange, formatDayShort, workingDays, workingDaysLabel } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { COST_CATEGORIES, costCategoryLabel, PAYMENT_KINDS, PAYMENT_METHODS, paymentKindLabel, paymentMethodLabel } from "@/lib/labels";
import { formatPLN } from "@/lib/money";
import { planFeatures } from "@/lib/plans";
import { requireUser, type CurrentUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { logEvent, ownJobOr404, touchJob } from "@/server/job-access";
import { isoDate, money, optionalText, parseForm, text } from "@/server/validation";

// ---------- Terminy prac ----------

const assignmentSchema = z
  .object({
    jobId: z.string().min(1),
    startDate: isoDate("Wybierz dzień rozpoczęcia."),
    endDate: isoDate("Wybierz dzień zakończenia."),
    note: optionalText(500),
  })
  .refine((value) => value.endDate >= value.startDate, {
    path: ["endDate"],
    message: "Koniec nie może być przed początkiem.",
  });

type Assignee = { kind: "crew" | "worker" | "sub"; id: string; name: string };

/**
 * Kto pracuje: pola „assignee” w formie „crew:ID”, „worker:ID” albo „sub:ID”.
 * Pusta lista oznacza właściciela. Zwraca null, gdy coś jest spoza firmy albo spoza pakietu.
 */
async function resolveAssignees(user: CurrentUser, values: string[]): Promise<Assignee[] | null> {
  const features = planFeatures(user.company.plan);
  const companyId = user.company.id;
  const db = await getDb();
  const resolved: Assignee[] = [];
  for (const value of new Set(values.filter(Boolean))) {
    const [kind, id] = value.split(":");
    let row: { id: string; name: string } | undefined;
    if (kind === "crew" && features.crews) {
      [row] = await db
        .select({ id: crews.id, name: crews.name })
        .from(crews)
        .where(and(eq(crews.id, id), eq(crews.companyId, companyId)))
        .limit(1);
    } else if (kind === "worker" && features.workers) {
      [row] = await db
        .select({ id: workers.id, name: workers.name })
        .from(workers)
        .where(and(eq(workers.id, id), eq(workers.companyId, companyId), eq(workers.active, true)))
        .limit(1);
    } else if (kind === "sub" && features.subcontractors) {
      [row] = await db
        .select({ id: subcontractors.id, name: subcontractors.name })
        .from(subcontractors)
        .where(and(eq(subcontractors.id, id), eq(subcontractors.companyId, companyId)))
        .limit(1);
    }
    if (!row) return null;
    resolved.push({ kind: kind as Assignee["kind"], id: row.id, name: row.name });
  }
  return resolved;
}

function assigneeColumn(kind: Assignee["kind"]) {
  if (kind === "crew") return assignments.crewId;
  if (kind === "worker") return assignments.workerId;
  return assignments.subcontractorId;
}

export async function addAssignment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(assignmentSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, startDate, endDate, note } = parsed.data;
  const companyId = user.company.id;
  await ownJobOr404(companyId, jobId);
  const people = await resolveAssignees(user, formData.getAll("assignee").map(String));
  if (!people) return { ok: false, errors: { assignee: "Wybierz osoby z listy." } };

  const db = await getDb();
  const overlapsWith = (personFilter: SQL | undefined) =>
    db.query.assignments.findMany({
      where: and(
        eq(assignments.companyId, companyId),
        personFilter,
        ne(assignments.jobId, jobId),
        lte(assignments.startDate, endDate),
        gte(assignments.endDate, startDate),
      ),
      with: { job: { columns: { title: true } } },
    });
  const describe = (list: Awaited<ReturnType<typeof overlapsWith>>) =>
    list.map((a) => `${a.job.title} (${formatDayShort(a.startDate)}–${formatDayShort(a.endDate)})`).join(", ");

  const warnings: string[] = [];
  if (people.length) {
    for (const person of people) {
      const overlapping = await overlapsWith(eq(assigneeColumn(person.kind), person.id));
      if (overlapping.length) warnings.push(`${person.name} ma w tym czasie też: ${describe(overlapping)}.`);
    }
  } else {
    const overlapping = await overlapsWith(
      and(isNull(assignments.crewId), isNull(assignments.workerId), isNull(assignments.subcontractorId)),
    );
    if (overlapping.length) warnings.push(`Masz w tym czasie też: ${describe(overlapping)}.`);
  }

  await db.insert(assignments).values(
    (people.length ? people : [null]).map((person) => ({
      id: newId(),
      companyId,
      jobId,
      crewId: person?.kind === "crew" ? person.id : null,
      workerId: person?.kind === "worker" ? person.id : null,
      subcontractorId: person?.kind === "sub" ? person.id : null,
      startDate,
      endDate,
      note,
    })),
  );
  // Klient widzi termin, ale nie nazwiska pracowników ani nazwy podwykonawców.
  await logEvent(companyId, jobId, `Zaplanowano prace: ${formatDateRange(startDate, endDate)}.`, true);
  refresh();

  const who = people.length ? people.map((person) => person.name).join(", ") : "Ty";
  return {
    ok: true,
    message: `Zaplanowano: ${who}, ${formatDateRange(startDate, endDate)} (${workingDaysLabel(workingDays(startDate, endDate))}).`,
    resetKey: newId(),
    warning: warnings.length ? warnings.join(" ") : undefined,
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
