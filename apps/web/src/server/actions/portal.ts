"use server";

import { and, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { getDb } from "@/db";
import { changeOrders, handovers, jobs, quotes, users } from "@/db/schema";
import type { FormState } from "@/lib/form-state";
import { formatPLN } from "@/lib/money";
import { DEMO_EMAIL } from "@/server/auth";
import { logEvent } from "@/server/job-access";
import { checkbox, parseForm, text } from "@/server/validation";

/**
 * Akcje strony klienta. Bez logowania: dostęp daje tylko losowy token w linku,
 * więc każda akcja sprawdza token i stan oferty od nowa.
 */

/**
 * Adres IP i przeglądarka osoby, która decyduje. W publicznym demo ich nie zapisujemy:
 * panel demo ogląda każdy, więc prawdziwy adres byłby widoczny dla obcych.
 */
async function requestInfo(demo: boolean) {
  if (demo) return { ip: "ukryty w demo", userAgent: null };
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return {
    ip: forwarded || h.get("x-real-ip") || "nieznany",
    userAgent: (h.get("user-agent") ?? "").slice(0, 300),
  };
}

async function jobByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const db = await getDb();
  const [job] = await db
    .select({ id: jobs.id, companyId: jobs.companyId, status: jobs.status })
    .from(jobs)
    .where(and(eq(jobs.clientToken, token), ne(jobs.status, "cancelled")))
    .limit(1);
  if (!job) return null;
  // Demo po koncie właściciela: e-mail firmy w demo może zmienić każdy odwiedzający, adresu konta już nie.
  const [demoOwner] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.companyId, job.companyId), eq(users.email, DEMO_EMAIL)))
    .limit(1);
  return { ...job, demo: Boolean(demoOwner) };
}

const acceptSchema = z.object({
  token: z.string(),
  name: text("Wpisz imię i nazwisko.", 120),
  accept: checkbox.refine((value) => value, "Zaznacz, że akceptujesz ofertę."),
  earlyStart: checkbox,
});

export async function acceptQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(acceptSchema, formData);
  if (!parsed.success) return parsed.state;
  const { token, name, earlyStart } = parsed.data;
  const job = await jobByToken(token);
  if (!job) return { ok: false, message: "Ten link jest nieaktualny. Poproś wykonawcę o nowy." };

  const db = await getDb();
  const { ip, userAgent } = await requestInfo(job.demo);
  const updated = await db
    .update(quotes)
    .set({
      status: "accepted",
      decidedAt: new Date(),
      decidedName: name,
      decidedIp: ip,
      decidedUserAgent: userAgent,
      earlyStartRequested: earlyStart,
    })
    .where(and(eq(quotes.jobId, job.id), eq(quotes.status, "sent")))
    .returning({ number: quotes.number });
  if (!updated.length) return { ok: false, message: "Tej oferty nie można już zaakceptować. Odśwież stronę." };

  if (job.status === "new" || job.status === "quoted") {
    await db.update(jobs).set({ status: "accepted" }).where(eq(jobs.id, job.id));
  }
  await logEvent(
    job.companyId,
    job.id,
    `Oferta nr ${updated[0].number} zaakceptowana przez: ${name}${earlyStart ? ", z prośbą o rozpoczęcie prac przed upływem 14 dni" : ""}.`,
    true,
  );
  refresh();
  return { ok: true, message: "Dziękujemy. Oferta została zaakceptowana." };
}

const rejectSchema = z.object({
  token: z.string(),
  name: text("Wpisz imię i nazwisko.", 120),
});

export async function rejectQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(rejectSchema, formData);
  if (!parsed.success) return parsed.state;
  const job = await jobByToken(parsed.data.token);
  if (!job) return { ok: false, message: "Ten link jest nieaktualny." };
  const db = await getDb();
  const { ip, userAgent } = await requestInfo(job.demo);
  const updated = await db
    .update(quotes)
    .set({ status: "rejected", decidedAt: new Date(), decidedName: parsed.data.name, decidedIp: ip, decidedUserAgent: userAgent })
    .where(and(eq(quotes.jobId, job.id), eq(quotes.status, "sent")))
    .returning({ number: quotes.number });
  if (!updated.length) return { ok: false, message: "Tej oferty nie można już odrzucić. Odśwież stronę." };
  await logEvent(job.companyId, job.id, `Oferta nr ${updated[0].number} odrzucona przez: ${parsed.data.name}.`, true);
  refresh();
  return { ok: true, message: "Przekazaliśmy wykonawcy, że oferta nie została przyjęta." };
}

const decideSchema = z.object({
  token: z.string(),
  changeOrderId: z.string(),
  decision: z.enum(["accept", "reject"]),
  name: text("Wpisz imię i nazwisko.", 120),
});

export async function decideChangeOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(decideSchema, formData);
  if (!parsed.success) return parsed.state;
  const { token, changeOrderId, decision, name } = parsed.data;
  const job = await jobByToken(token);
  if (!job) return { ok: false, message: "Ten link jest nieaktualny." };
  const db = await getDb();
  const { ip } = await requestInfo(job.demo);
  const [order] = await db
    .update(changeOrders)
    .set({ status: decision === "accept" ? "accepted" : "rejected", decidedAt: new Date(), decidedName: name, decidedIp: ip })
    .where(and(eq(changeOrders.id, changeOrderId), eq(changeOrders.jobId, job.id), eq(changeOrders.status, "sent")))
    .returning();
  if (!order) return { ok: false, message: "Ta praca została już rozpatrzona. Odśwież stronę." };
  await logEvent(
    job.companyId,
    job.id,
    `Praca dodatkowa „${order.title}” (${formatPLN(order.amountCents)} netto) ${decision === "accept" ? "potwierdzona" : "odrzucona"} przez: ${name}.`,
    true,
  );
  refresh();
  return { ok: true, message: decision === "accept" ? "Potwierdzono pracę dodatkową." : "Odrzucono pracę dodatkową." };
}

// ---------- Protokół odbioru ----------

const confirmHandoverSchema = z.object({
  token: z.string(),
  /** Wersja protokołu, którą klient widział. Po zmianie u wykonawcy trzeba go przeczytać jeszcze raz. */
  version: z.string().regex(/^\d{1,15}$/).transform(Number),
  name: text("Wpisz imię i nazwisko.", 120),
  confirm: checkbox.refine((value) => value, "Zaznacz, że potwierdzasz odbiór."),
});

export async function confirmHandover(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(confirmHandoverSchema, formData);
  if (!parsed.success) return parsed.state;
  const { token, version, name } = parsed.data;
  const job = await jobByToken(token);
  if (!job) return { ok: false, message: "Ten link jest nieaktualny. Poproś wykonawcę o nowy." };
  const db = await getDb();
  const { ip, userAgent } = await requestInfo(job.demo);
  const [handover] = await db
    .update(handovers)
    .set({ status: "accepted", decidedAt: new Date(), decidedName: name, decidedIp: ip, decidedUserAgent: userAgent, clientComment: null })
    .where(and(eq(handovers.jobId, job.id), eq(handovers.status, "sent"), eq(handovers.updatedAt, new Date(version))))
    .returning({ defects: handovers.defects });
  if (!handover) {
    // Strona od razu pokaże aktualną wersję; zaznaczenie trzeba dać jeszcze raz, po przeczytaniu.
    refresh();
    return {
      ok: false,
      message: "Wykonawca zmienił protokół albo odbiór jest już potwierdzony. Sprawdź protokół jeszcze raz.",
      values: { name },
    };
  }
  if (["new", "quoted", "accepted", "in_progress"].includes(job.status)) {
    await db.update(jobs).set({ status: "done" }).where(eq(jobs.id, job.id));
  }
  await logEvent(job.companyId, job.id, `Odbiór prac potwierdzony przez: ${name}${handover.defects ? ", z usterkami do poprawki" : ""}.`, true);
  refresh();
  return { ok: true, message: "Dziękujemy. Odbiór prac jest potwierdzony." };
}

const handoverRemarksSchema = z.object({
  token: z.string(),
  comment: text("Napisz, co trzeba poprawić.", 2000),
  name: text("Wpisz imię i nazwisko.", 120),
});

export async function rejectHandover(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(handoverRemarksSchema, formData);
  if (!parsed.success) return parsed.state;
  const { token, comment, name } = parsed.data;
  const job = await jobByToken(token);
  if (!job) return { ok: false, message: "Ten link jest nieaktualny." };
  const db = await getDb();
  const { ip, userAgent } = await requestInfo(job.demo);
  const updated = await db
    .update(handovers)
    .set({ status: "rejected", decidedAt: new Date(), decidedName: name, decidedIp: ip, decidedUserAgent: userAgent, clientComment: comment })
    .where(and(eq(handovers.jobId, job.id), eq(handovers.status, "sent")))
    .returning({ id: handovers.id });
  if (!updated.length) return { ok: false, message: "Ten protokół jest już rozpatrzony. Odśwież stronę." };
  await logEvent(job.companyId, job.id, `Uwagi do odbioru prac od: ${name}.`, true);
  refresh();
  return { ok: true, message: "Przekazaliśmy uwagi wykonawcy. Poprawiony protokół zobaczysz na tej stronie." };
}
