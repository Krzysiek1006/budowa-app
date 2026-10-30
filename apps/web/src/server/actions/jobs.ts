"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { clients, jobs } from "@/db/schema";
import type { FormState } from "@/lib/form-state";
import { JOB_STATUSES, jobStatusLabel, PROPERTY_TYPES } from "@/lib/labels";
import { requireUser } from "@/server/auth";
import { newId, newPublicToken } from "@/server/ids";
import { logEvent, ownJobOr404 } from "@/server/job-access";
import { optionalEmail, optionalText, parseForm, text } from "@/server/validation";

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
