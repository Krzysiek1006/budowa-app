"use server";

import { and, eq, gte } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { assignments, companies, crews, priceItems } from "@/db/schema";
import type { FormState } from "@/lib/form-state";
import { UNITS } from "@/lib/labels";
import { planInfo, PLANS } from "@/lib/plans";
import { DEMO_EMAIL, requireUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { planBlock } from "@/server/plan-guard";
import { money, optionalEmail, optionalNip, optionalText, parseForm, text } from "@/server/validation";
import { isoInPoland } from "@/lib/dates";

// ---------- Katalog stawek ----------

const priceItemSchema = z.object({
  name: text("Wpisz nazwę pozycji."),
  unit: z.enum(UNITS),
  price: money("Wpisz cenę netto, np. 24 albo 24,50."),
});

export async function addPriceItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(priceItemSchema, formData);
  if (!parsed.success) return parsed.state;
  const db = await getDb();
  await db.insert(priceItems).values({
    id: newId(),
    companyId: user.company.id,
    name: parsed.data.name,
    unit: parsed.data.unit,
    priceCents: parsed.data.price,
  });
  refresh();
  return { ok: true, message: `Dodano „${parsed.data.name}”.`, resetKey: newId() };
}

export async function updatePriceItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(priceItemSchema.extend({ itemId: z.string() }), formData);
  if (!parsed.success) return parsed.state;
  const db = await getDb();
  await db
    .update(priceItems)
    .set({ name: parsed.data.name, unit: parsed.data.unit, priceCents: parsed.data.price })
    .where(and(eq(priceItems.id, parsed.data.itemId), eq(priceItems.companyId, user.company.id)));
  refresh();
  return { ok: true, message: "Zapisano." };
}

export async function deletePriceItem(formData: FormData) {
  const user = await requireUser();
  const db = await getDb();
  await db
    .delete(priceItems)
    .where(and(eq(priceItems.id, String(formData.get("itemId") ?? "")), eq(priceItems.companyId, user.company.id)));
  refresh();
}

// ---------- Ekipy ----------

const crewSchema = z.object({
  name: text("Wpisz nazwę ekipy, np. Ekipa 1."),
  members: optionalText(300),
  phone: optionalText(50),
});

export async function addCrew(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "crews");
  if (blocked) return blocked;
  const parsed = parseForm(crewSchema, formData);
  if (!parsed.success) return parsed.state;
  const db = await getDb();
  await db.insert(crews).values({ id: newId(), companyId: user.company.id, ...parsed.data });
  refresh();
  return { ok: true, message: `Dodano ekipę „${parsed.data.name}”.`, resetKey: newId() };
}

export async function updateCrew(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const blocked = planBlock(user, "crews");
  if (blocked) return blocked;
  const parsed = parseForm(crewSchema.extend({ crewId: z.string() }), formData);
  if (!parsed.success) return parsed.state;
  const { crewId, ...data } = parsed.data;
  const db = await getDb();
  await db.update(crews).set(data).where(and(eq(crews.id, crewId), eq(crews.companyId, user.company.id)));
  refresh();
  return { ok: true, message: "Zapisano." };
}

export async function deleteCrew(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const crewId = String(formData.get("crewId") ?? "");
  const db = await getDb();
  const upcoming = await db
    .select({ id: assignments.id })
    .from(assignments)
    .where(
      and(eq(assignments.crewId, crewId), eq(assignments.companyId, user.company.id), gte(assignments.endDate, isoInPoland(new Date()))),
    )
    .limit(1);
  if (upcoming.length) {
    return { ok: false, message: "Ta ekipa ma zaplanowane prace. Najpierw usuń albo przenieś jej terminy." };
  }
  await db.delete(assignments).where(and(eq(assignments.crewId, crewId), eq(assignments.companyId, user.company.id)));
  await db.delete(crews).where(and(eq(crews.id, crewId), eq(crews.companyId, user.company.id)));
  refresh();
  return { ok: true, message: "Usunięto ekipę." };
}

// ---------- Dane firmy ----------

const companySchema = z.object({
  name: text("Wpisz nazwę firmy."),
  nip: optionalNip,
  address: optionalText(300),
  phone: optionalText(50),
  email: optionalEmail,
});

export async function updateCompany(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.role !== "owner") return { ok: false, message: "Dane firmy zmienia właściciel konta." };
  if (user.email === DEMO_EMAIL) return { ok: false, message: "W koncie demo nie zmienisz danych firmy: demo jest wspólne dla wszystkich odwiedzających." };
  const parsed = parseForm(companySchema, formData);
  if (!parsed.success) return parsed.state;
  const db = await getDb();
  await db.update(companies).set(parsed.data).where(eq(companies.id, user.company.id));
  refresh();
  return { ok: true, message: "Zapisano dane firmy. Pojawią się na ofertach i stronie klienta." };
}

// ---------- Pakiet ----------

export async function updatePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.role !== "owner") return { ok: false, message: "Pakiet zmienia właściciel konta." };
  if (user.email === DEMO_EMAIL) return { ok: false, message: "W koncie demo nie zmienisz pakietu: demo jest wspólne dla wszystkich odwiedzających." };
  const parsed = parseForm(z.object({ plan: z.enum(PLANS) }), formData);
  if (!parsed.success) return { ok: false, message: "Wybierz pakiet." };
  const db = await getDb();
  await db.update(companies).set({ plan: parsed.data.plan }).where(eq(companies.id, user.company.id));
  refresh();
  return { ok: true, message: `Masz teraz pakiet ${planInfo[parsed.data.plan].name}.` };
}
