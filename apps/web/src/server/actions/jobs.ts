"use server";

import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import {
  assignments,
  changeOrders,
  clients,
  costs,
  handovers,
  jobEvents,
  jobs,
  payments,
  quoteLines,
  quotes,
  subcontracts,
  timeEntries,
} from "@/db/schema";
import type { FormState } from "@/lib/form-state";
import { JOB_STATUSES, jobStatusLabel, PROPERTY_TYPES } from "@/lib/labels";
import { DEMO_EMAIL, requireUser } from "@/server/auth";
import { newId, newPublicToken } from "@/server/ids";
import { logEvent, ownJobOr404 } from "@/server/job-access";
import { checkbox, optionalEmail, optionalText, parseForm, text } from "@/server/validation";

const area = z.string().transform((value, ctx) => {
  if (value.trim() === "") return null;
  const number = Number(value.replace(",", "."));
  if (!Number.isFinite(number) || number <= 0 || number > 100000) {
    ctx.addIssue({ code: "custom", message: "Wpisz powierzchnię w m², np. 62." });
    return z.NEVER;
  }
  return Math.round(number);
});

const jobFields = {
  title: text("Wpisz, czego dotyczy zlecenie."),
  address: optionalText(300),
  propertyType: z.enum(PROPERTY_TYPES),
  usableArea: area,
  notes: optionalText(4000),
};

const newJobSchema = z
  .object({
    ...jobFields,
    clientMode: z.enum(["existing", "new"]),
    clientId: z.string().optional(),
    clientName: z.string().trim().max(200).optional(),
    clientPhone: optionalText(50).optional(),
    clientEmail: optionalEmail.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.clientMode === "existing" && !value.clientId) {
      ctx.addIssue({ code: "custom", path: ["clientId"], message: "Wybierz klienta." });
    }
    if (value.clientMode === "new" && !value.clientName) {
      ctx.addIssue({ code: "custom", path: ["clientName"], message: "Wpisz imię i nazwisko albo nazwę klienta." });
    }
  });

export async function createJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(newJobSchema, formData);
  if (!parsed.success) return parsed.state;
  const data = parsed.data;
  const db = await getDb();
  const companyId = user.company.id;

  let clientId = data.clientId ?? "";
  if (data.clientMode === "existing") {
    const [client] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(eq(clients.id, clientId), eq(clients.companyId, companyId)))
      .limit(1);
    if (!client) return { ok: false, errors: { clientId: "Wybierz klienta z listy." } };
  } else {
    clientId = newId();
    await db.insert(clients).values({
      id: clientId,
      companyId,
      name: data.clientName ?? "",
      phone: data.clientPhone ?? null,
      email: data.clientEmail ?? null,
      address: data.address,
    });
  }

  const jobId = newId();
  await db.insert(jobs).values({
    id: jobId,
    companyId,
    clientId,
    title: data.title,
    address: data.address,
    propertyType: data.propertyType,
    usableArea: data.usableArea,
    notes: data.notes,
    clientToken: newPublicToken(),
  });
  await logEvent(companyId, jobId, "Utworzono zlecenie.");
  redirect(`/panel/zlecenia/${jobId}/wycena`);
}

const updateJobSchema = z.object({ jobId: z.string(), ...jobFields });

export async function updateJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(updateJobSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, ...data } = parsed.data;
  await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  await db.update(jobs).set({ ...data, updatedAt: new Date() }).where(eq(jobs.id, jobId));
  refresh();
  return { ok: true, message: "Zapisano dane zlecenia." };
}

export async function setJobStatus(formData: FormData) {
  const user = await requireUser();
  const jobId = String(formData.get("jobId") ?? "");
  const status = z.enum(JOB_STATUSES).safeParse(formData.get("status"));
  if (!status.success) return;
  const job = await ownJobOr404(user.company.id, jobId);
  if (job.status === status.data) return;
  const db = await getDb();
  await db.update(jobs).set({ status: status.data }).where(eq(jobs.id, jobId));
  await logEvent(user.company.id, jobId, `Zmieniono status na: ${jobStatusLabel[status.data]}.`, status.data === "in_progress" || status.data === "done");
  refresh();
}

// ---------- Klienci ----------

const clientSchema = z.object({
  name: text("Wpisz imię i nazwisko albo nazwę klienta."),
  phone: optionalText(50),
  email: optionalEmail,
  address: optionalText(300),
  notes: optionalText(4000),
});

const deleteJobSchema = z.object({
  jobId: z.string().min(1),
  confirm: checkbox.refine((value) => value, "Zaznacz, że wiesz, że usunięcia nie da się cofnąć."),
});

/**
 * Usuwa zlecenie z ofertą, pracami dodatkowymi, wpłatami, kosztami, terminami, protokołem i historią.
 * Godziny pracowników zostają bez zlecenia, bo liczą się do wypłat.
 * Wszystko jawnie, w jednej transakcji: w Turso każde zapytanie idzie osobnym połączeniem,
 * więc PRAGMA foreign_keys z otwarcia bazy nie musi tam obowiązywać i ON DELETE może nie zadziałać.
 */
export async function deleteJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.email === DEMO_EMAIL) {
    return { ok: false, message: "W koncie demo zleceń się nie usuwa: demo jest wspólne dla wszystkich odwiedzających." };
  }
  const parsed = parseForm(deleteJobSchema, formData);
  if (!parsed.success) return parsed.state;
  const job = await ownJobOr404(user.company.id, parsed.data.jobId);
  const db = await getDb();
  await db.batch([
    db.update(timeEntries).set({ jobId: null }).where(eq(timeEntries.jobId, job.id)),
    db.delete(quoteLines).where(inArray(quoteLines.quoteId, db.select({ id: quotes.id }).from(quotes).where(eq(quotes.jobId, job.id)))),
    db.delete(quotes).where(eq(quotes.jobId, job.id)),
    db.delete(changeOrders).where(eq(changeOrders.jobId, job.id)),
    db.delete(handovers).where(eq(handovers.jobId, job.id)),
    db.delete(costs).where(eq(costs.jobId, job.id)),
    db.delete(subcontracts).where(eq(subcontracts.jobId, job.id)),
    db.delete(assignments).where(eq(assignments.jobId, job.id)),
    db.delete(payments).where(eq(payments.jobId, job.id)),
    db.delete(jobEvents).where(eq(jobEvents.jobId, job.id)),
    db.delete(jobs).where(and(eq(jobs.id, job.id), eq(jobs.companyId, user.company.id))),
  ]);
  redirect("/panel/zlecenia?usunieto=1");
}

export async function createClientRecord(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(clientSchema, formData);
  if (!parsed.success) return parsed.state;
  const db = await getDb();
  const id = newId();
  await db.insert(clients).values({ id, companyId: user.company.id, ...parsed.data });
  redirect(`/panel/klienci/${id}`);
}

const updateClientSchema = clientSchema.extend({ clientId: z.string() });

export async function updateClientRecord(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(updateClientSchema, formData);
  if (!parsed.success) return parsed.state;
  const { clientId, ...data } = parsed.data;
  const db = await getDb();
  const result = await db
    .update(clients)
    .set(data)
    .where(and(eq(clients.id, clientId), eq(clients.companyId, user.company.id)))
    .returning({ id: clients.id });
  if (!result.length) return { ok: false, message: "Nie znaleziono klienta." };
  refresh();
  return { ok: true, message: "Zapisano dane klienta." };
}
