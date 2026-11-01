"use server";

import { and, count, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { changeOrders, companies, jobs, quoteLines, quotes, quoteTemplateLines, quoteTemplates } from "@/db/schema";
import type { FormState } from "@/lib/form-state";
import { UNITS } from "@/lib/labels";
import { formatPLN, VAT_RATES } from "@/lib/money";
import { requireUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { logEvent, ownJobOr404, touchJob } from "@/server/job-access";
import { checkbox, money, optionalText, parseForm, text } from "@/server/validation";

// ---------- Wycena ----------

const quoteLinesSchema = z
  .array(
    z.object({
      name: z.string().trim().min(1, "Każda pozycja musi mieć nazwę.").max(300),
      unit: z.enum(UNITS),
      quantityMilli: z.number().int().min(0).max(1_000_000_000),
      unitPriceCents: z.number().int().min(0).max(100_000_000_00),
    }),
  )
  .max(200, "Najwyżej 200 pozycji.");

const saveQuoteSchema = z.object({
  jobId: z.string().min(1),
  vatRate: z.enum(VAT_RATES),
  validDays: z.number().int().min(1).max(365),
  depositCents: z.number().int().min(0).max(100_000_000_00).nullable(),
  terms: z.string().trim().max(4000),
  lines: quoteLinesSchema,
});

export type SaveQuoteInput = z.input<typeof saveQuoteSchema>;
export type SaveQuoteResult = { ok: boolean; message: string };

export async function saveQuote(input: SaveQuoteInput): Promise<SaveQuoteResult> {
  const user = await requireUser();
  const parsed = saveQuoteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Nie udało się zapisać wyceny." };
  const data = parsed.data;
  const companyId = user.company.id;
  await ownJobOr404(companyId, data.jobId);
  const db = await getDb();

  let [quote] = await db.select().from(quotes).where(eq(quotes.jobId, data.jobId)).limit(1);
  if (quote?.status === "accepted") {
    return { ok: false, message: "Ta oferta jest już zaakceptowana przez klienta. Zmiany dodaj jako prace dodatkowe." };
  }

  const wasSent = quote?.status === "sent";
  await db.transaction(async (tx) => {
    if (!quote) {
      const [company] = await tx
        .select({ next: companies.nextOfferNumber })
        .from(companies)
        .where(eq(companies.id, companyId));
      await tx.update(companies).set({ nextOfferNumber: company.next + 1 }).where(eq(companies.id, companyId));
      [quote] = await tx
        .insert(quotes)
        .values({ id: newId(), companyId, jobId: data.jobId, number: company.next })
        .returning();
    }
    await tx
      .update(quotes)
      .set({
        vatRate: data.vatRate,
        validDays: data.validDays,
        depositCents: data.depositCents,
        terms: data.terms || null,
        status: "draft",
        sentAt: wasSent ? null : quote.sentAt,
        updatedAt: new Date(),
      })
      .where(eq(quotes.id, quote.id));
    await tx.delete(quoteLines).where(eq(quoteLines.quoteId, quote.id));
    if (data.lines.length) {
      await tx.insert(quoteLines).values(
        data.lines.map((line, position) => ({ id: newId(), quoteId: quote!.id, position, ...line })),
      );
    }
  });

  if (wasSent) {
    await logEvent(companyId, data.jobId, "Wycena zmieniona po wysłaniu. Trzeba ją wysłać ponownie.");
  } else {
    await touchJob(data.jobId);
  }
  refresh();
  return {
    ok: true,
    message: wasSent ? "Zapisano. Oferta wróciła do szkicu, wyślij ją klientowi ponownie." : "Zapisano wycenę.",
  };
}

export async function sendQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const jobId = String(formData.get("jobId") ?? "");
  const job = await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  const quote = await db.query.quotes.findFirst({ where: eq(quotes.jobId, jobId), with: { lines: true } });
  if (!quote || quote.lines.length === 0) return { ok: false, message: "Dodaj do wyceny co najmniej jedną pozycję." };
  if (quote.status !== "draft") return { ok: true, message: "Oferta jest już u klienta." };
  await db.update(quotes).set({ status: "sent", sentAt: new Date() }).where(eq(quotes.id, quote.id));
  if (job.status === "new") await db.update(jobs).set({ status: "quoted" }).where(eq(jobs.id, jobId));
  await logEvent(user.company.id, jobId, `Oferta nr ${quote.number} udostępniona klientowi.`, true);
  refresh();
  return { ok: true, message: "Oferta jest gotowa dla klienta. Wyślij link poniżej." };
}

export async function withdrawQuote(formData: FormData) {
  const user = await requireUser();
  const jobId = String(formData.get("jobId") ?? "");
  await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  const result = await db
    .update(quotes)
    .set({ status: "draft", sentAt: null })
    .where(and(eq(quotes.jobId, jobId), eq(quotes.status, "sent")))
    .returning({ id: quotes.id });
  if (result.length) await logEvent(user.company.id, jobId, "Oferta wycofana do poprawek.", true);
  refresh();
}

// ---------- Szablony wycen ----------

const MAX_TEMPLATES = 100;

const saveTemplateSchema = z.object({
  name: z.string().trim().min(1, "Wpisz nazwę szablonu.").max(120, "Nazwa szablonu może mieć najwyżej 120 znaków."),
  lines: quoteLinesSchema.min(1, "Dodaj do wyceny co najmniej jedną pozycję."),
});

export type SaveTemplateInput = z.input<typeof saveTemplateSchema>;

/** Pozycje z wyceny zapisane pod nazwą. Ta sama nazwa podmienia pozycje istniejącego szablonu. */
export async function saveQuoteTemplate(input: SaveTemplateInput): Promise<SaveQuoteResult> {
  const user = await requireUser();
  const parsed = saveTemplateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Nie udało się zapisać szablonu." };
  const { name, lines } = parsed.data;
  const companyId = user.company.id;
  const db = await getDb();

  const [[existing], [{ total }]] = await Promise.all([
    db
      .select({ id: quoteTemplates.id })
      .from(quoteTemplates)
      .where(and(eq(quoteTemplates.companyId, companyId), eq(quoteTemplates.name, name)))
      .limit(1),
    db.select({ total: count() }).from(quoteTemplates).where(eq(quoteTemplates.companyId, companyId)),
  ]);
  if (!existing && total >= MAX_TEMPLATES) {
    return { ok: false, message: `Masz już ${MAX_TEMPLATES} szablonów. Usuń nieużywane w katalogu stawek albo zapisz pod nazwą istniejącego.` };
  }

  await db.transaction(async (tx) => {
    // Wstawienie albo istniejący szablon o tej nazwie, bez wyścigu przy dwóch zapisach naraz.
    const [template] = await tx
      .insert(quoteTemplates)
      .values({ id: newId(), companyId, name })
      .onConflictDoUpdate({ target: [quoteTemplates.companyId, quoteTemplates.name], set: { name } })
      .returning({ id: quoteTemplates.id });
    await tx.delete(quoteTemplateLines).where(eq(quoteTemplateLines.templateId, template.id));
    await tx.insert(quoteTemplateLines).values(lines.map((line, position) => ({ id: newId(), templateId: template.id, position, ...line })));
  });
  refresh();
  return {
    ok: true,
    message: existing
      ? `Szablon „${name}” ma teraz pozycje z tej wyceny.`
      : `Zapisano szablon „${name}”. Wstawisz go w każdej wycenie przez „Wstaw szablon…”.`,
  };
}

export async function deleteQuoteTemplate(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  // Pozycje szablonu usuwa baza razem z nim.
  await db
    .delete(quoteTemplates)
    .where(and(eq(quoteTemplates.id, String(formData.get("templateId") ?? "")), eq(quoteTemplates.companyId, user.company.id)));
  refresh();
}

// ---------- Prace dodatkowe ----------

const changeOrderSchema = z.object({
  jobId: z.string().min(1),
  title: text("Wpisz, jaka to praca."),
  description: optionalText(4000),
  amount: money("Wpisz kwotę netto, np. 380."),
  sendNow: checkbox,
});

export async function addChangeOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(changeOrderSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, title, description, amount, sendNow } = parsed.data;
  await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  await db.insert(changeOrders).values({
    id: newId(),
    companyId: user.company.id,
    jobId,
    title,
    description,
    amountCents: amount,
    status: sendNow ? "sent" : "draft",
    sentAt: sendNow ? new Date() : null,
  });
  await logEvent(
    user.company.id,
    jobId,
    sendNow ? `Praca dodatkowa do potwierdzenia: ${title}, ${formatPLN(amount)} netto.` : `Dodano pracę dodatkową: ${title}.`,
    sendNow,
  );
  refresh();
  return {
    ok: true,
    message: sendNow ? "Zapisano i udostępniono klientowi do potwierdzenia." : "Zapisano jako szkic.",
    resetKey: newId(),
  };
}

async function ownChangeOrder(companyId: string, id: string) {
  const db = await getDb();
  const [order] = await db
    .select()
    .from(changeOrders)
    .where(and(eq(changeOrders.id, id), eq(changeOrders.companyId, companyId)))
    .limit(1);
  return order ?? null;
}

export async function sendChangeOrder(formData: FormData) {
  const user = await requireUser();
  const order = await ownChangeOrder(user.company.id, String(formData.get("changeOrderId") ?? ""));
  if (!order || order.status !== "draft") return;
  const db = await getDb();
  await db.update(changeOrders).set({ status: "sent", sentAt: new Date() }).where(eq(changeOrders.id, order.id));
  await logEvent(user.company.id, order.jobId, `Praca dodatkowa do potwierdzenia: ${order.title}, ${formatPLN(order.amountCents)} netto.`, true);
  refresh();
}

export async function deleteChangeOrder(formData: FormData) {
  const user = await requireUser();
  const order = await ownChangeOrder(user.company.id, String(formData.get("changeOrderId") ?? ""));
  if (!order) return;
  const db = await getDb();
  await db
    .delete(changeOrders)
    .where(and(eq(changeOrders.id, order.id), inArray(changeOrders.status, ["draft", "rejected"])));
  await touchJob(order.jobId);
  refresh();
}
