"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { assignments, costs, jobs, subcontractors, subcontracts } from "@/db/schema";
import type { FormState } from "@/lib/form-state";
import { formatPLN } from "@/lib/money";
import { requireUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { logEvent, touchJob } from "@/server/job-access";
import { planBlock } from "@/server/plan-guard";
import { isoDate, money, optionalEmail, optionalNip, optionalText, parseForm, text } from "@/server/validation";

// ---------- Podwykonawcy ----------

const subcontractorSchema = z.object({
  name: text("Wpisz nazwę firmy albo imię i nazwisko.", 160),
  trade: optionalText(80),
  nip: optionalNip,
  phone: optionalText(50),
  email: optionalEmail,
  notes: optionalText(2000),
});

export async function addSubcontractor(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "subcontractors");
  if (blocked) return blocked;
  const parsed = parseForm(subcontractorSchema, formData);
  if (!parsed.success) return parsed.state;
  const db = await getDb();
  await db.insert(subcontractors).values({ id: newId(), companyId: user.company.id, ...parsed.data });
  refresh();
  return { ok: true, message: `Dodano podwykonawcę: ${parsed.data.name}.`, resetKey: newId() };
}

export async function updateSubcontractor(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "subcontractors");
  if (blocked) return blocked;
  const parsed = parseForm(subcontractorSchema.extend({ subcontractorId: z.string().min(1) }), formData);
  if (!parsed.success) return parsed.state;
  const { subcontractorId, ...data } = parsed.data;
  const db = await getDb();
  await db
    .update(subcontractors)
    .set(data)
    .where(and(eq(subcontractors.id, subcontractorId), eq(subcontractors.companyId, user.company.id)));
  refresh();
  return { ok: true, message: "Zapisano dane podwykonawcy." };
}

export async function deleteSubcontractor(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const subcontractorId = String(formData.get("subcontractorId") ?? "");
  const db = await getDb();
  const [used] = await db
    .select({ id: subcontracts.id })
    .from(subcontracts)
    .where(and(eq(subcontracts.subcontractorId, subcontractorId), eq(subcontracts.companyId, user.company.id)))
    .limit(1);
  if (used) return { ok: false, message: "Ten podwykonawca ma prace przy zleceniach. Usuń je najpierw ze zleceń." };
  await db
    .delete(assignments)
    .where(and(eq(assignments.subcontractorId, subcontractorId), eq(assignments.companyId, user.company.id)));
  await db
    .delete(subcontractors)
    .where(and(eq(subcontractors.id, subcontractorId), eq(subcontractors.companyId, user.company.id)));
  refresh();
  redirect("/panel/podwykonawcy");
}

// ---------- Prace podwykonawców przy zleceniu ----------

const subcontractSchema = z.object({
  jobId: z.string().min(1),
  subcontractorId: z.string().min(1, "Wybierz podwykonawcę."),
  scope: text("Opisz zakres, np. instalacja elektryczna.", 300),
  amount: money("Wpisz umówioną kwotę netto, np. 4500."),
});

export async function addSubcontract(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "subcontractors");
  if (blocked) return blocked;
  const parsed = parseForm(subcontractSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, subcontractorId, scope, amount } = parsed.data;
  const companyId = user.company.id;
  const db = await getDb();
  const [[job], [subcontractor]] = await Promise.all([
    db.select({ id: jobs.id }).from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1),
    db
      .select({ id: subcontractors.id, name: subcontractors.name })
      .from(subcontractors)
      .where(and(eq(subcontractors.id, subcontractorId), eq(subcontractors.companyId, companyId)))
      .limit(1),
  ]);
  if (!job) return { ok: false, message: "Nie ma takiego zlecenia." };
  if (!subcontractor) return { ok: false, errors: { subcontractorId: "Wybierz podwykonawcę z listy." } };
  await db.insert(subcontracts).values({ id: newId(), companyId, jobId, subcontractorId, scope, amountCents: amount });
  await logEvent(companyId, jobId, `Podwykonawca ${subcontractor.name}: ${scope}, ${formatPLN(amount)} netto.`);
  refresh();
  return { ok: true, message: `Dodano: ${subcontractor.name}, ${formatPLN(amount)} netto.`, resetKey: newId() };
}

export async function deleteSubcontract(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const subcontractId = String(formData.get("subcontractId") ?? "");
  const db = await getDb();
  const [paid] = await db
    .select({ id: costs.id })
    .from(costs)
    .where(and(eq(costs.subcontractId, subcontractId), eq(costs.companyId, user.company.id)))
    .limit(1);
  if (paid) return { ok: false, message: "Ta praca ma już zapisane płatności. Najpierw je usuń." };
  const [removed] = await db
    .delete(subcontracts)
    .where(and(eq(subcontracts.id, subcontractId), eq(subcontracts.companyId, user.company.id)))
    .returning();
  if (removed) await touchJob(removed.jobId);
  refresh();
  return { ok: true, message: "Usunięto pracę podwykonawcy." };
}

const subcontractPaymentSchema = z.object({
  subcontractId: z.string().min(1),
  amount: money("Wpisz kwotę netto, np. 2000."),
  paidOn: isoDate("Wybierz datę."),
});

/** Płatność dla podwykonawcy zapisujemy jako koszt zlecenia powiązany z jego pracą. */
export async function paySubcontract(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "subcontractors");
  if (blocked) return blocked;
  const parsed = parseForm(subcontractPaymentSchema, formData);
  if (!parsed.success) return parsed.state;
  const { subcontractId, amount, paidOn } = parsed.data;
  if (amount === 0) return { ok: false, errors: { amount: "Kwota musi być większa od zera." } };
  const db = await getDb();
  const subcontract = await db.query.subcontracts.findFirst({
    where: and(eq(subcontracts.id, subcontractId), eq(subcontracts.companyId, user.company.id)),
    with: { subcontractor: { columns: { name: true } } },
  });
  if (!subcontract) return { ok: false, message: "Nie ma takiej pracy podwykonawcy." };
  await db.insert(costs).values({
    id: newId(),
    companyId: user.company.id,
    jobId: subcontract.jobId,
    name: `${subcontract.subcontractor.name}: ${subcontract.scope}`,
    category: "podwykonawca",
    amountCents: amount,
    incurredOn: paidOn,
    subcontractId,
  });
  await touchJob(subcontract.jobId);
  refresh();
  return { ok: true, message: `Zapisano płatność ${formatPLN(amount)} dla: ${subcontract.subcontractor.name}.`, resetKey: newId() };
}
