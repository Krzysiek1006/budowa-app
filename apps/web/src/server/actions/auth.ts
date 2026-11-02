"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { companies, quoteTemplates, users } from "@/db/schema";
import { isoInPoland } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import {
  DEMO_EMAIL,
  demoLoginEnabled,
  endSession,
  hashPassword,
  startSession,
  verifyAgainstDummy,
  verifyPassword,
} from "@/server/auth";
import { PLANS } from "@/lib/plans";
import { newId } from "@/server/ids";
import { clearFailedLogins, clientIp, loginBlocked, recordFailedLogin } from "@/server/limits";
import { registrationOpen } from "@/server/registration";
import { addSampleData, addStarterCatalog, addStarterTemplates } from "@/server/sample-data";
import { checkbox, email, parseForm, text } from "@/server/validation";

/** Błąd unikalności z SQLite, także opakowany przez Drizzle (pole `cause`). */
function isUniqueViolation(error: unknown): boolean {
  for (let current = error; current instanceof Error; current = current.cause) {
    if (current.message.includes("UNIQUE constraint failed")) return true;
  }
  return false;
}

const registerSchema = z.object({
  companyName: text("Wpisz nazwę firmy."),
  name: text("Wpisz swoje imię."),
  email,
  password: z.string().min(8, "Hasło musi mieć co najmniej 8 znaków.").max(200),
  plan: z.enum(PLANS, { message: "Wybierz pakiet." }),
  sampleData: checkbox,
});

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!registrationOpen()) return { ok: false, message: "Zakładanie kont jest na razie wyłączone. Program można obejrzeć na koncie demo." };
  const parsed = parseForm(registerSchema, formData);
  if (!parsed.success) return parsed.state;
  const { companyName, name, email: address, password, plan, sampleData } = parsed.data;

  const accountExists: FormState = {
    ok: false,
    errors: { email: "Konto z tym adresem już istnieje. Zaloguj się." },
    values: { companyName, name, email: address, plan, sampleData: sampleData ? "on" : "" },
  };
  // Adres konta demo jest zarezerwowany: inaczej przycisk demo logowałby do cudzego konta.
  if (address === DEMO_EMAIL) return accountExists;
  const db = await getDb();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, address)).limit(1);
  if (existing.length) return accountExists;

  const companyId = newId();
  const userId = newId();
  const passwordHash = await hashPassword(password);
  try {
    // Firma i właściciel razem albo wcale: przy dwóch rejestracjach naraz nie zostaje firma bez konta.
    await db.transaction(async (tx) => {
      await tx.insert(companies).values({ id: companyId, name: companyName, email: address, plan });
      await tx.insert(users).values({ id: userId, companyId, email: address, name, role: "owner", passwordHash });
    });
  } catch (error) {
    if (isUniqueViolation(error)) return accountExists;
    throw error;
  }
  await addStarterCatalog(companyId);
  if (sampleData) await addSampleData(companyId, plan);

  await startSession(userId);
  redirect("/panel");
}

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Wpisz hasło.").max(200),
  remember: checkbox,
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.success) return parsed.state;
  const { email: address, password, remember } = parsed.data;
  const values = { email: address, remember: remember ? "on" : "" };

  const ip = await clientIp();
  if (await loginBlocked(address, ip)) {
    return {
      ok: false,
      message: "Za dużo nieudanych prób logowania. Odczekaj 15 minut i spróbuj ponownie.",
      values,
    };
  }

  const db = await getDb();
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, address))
    .limit(1);
  const valid = user ? await verifyPassword(password, user.passwordHash) : await verifyAgainstDummy(password);
  if (!user || !valid) {
    await recordFailedLogin(address, ip);
    return { ok: false, message: "Nieprawidłowy e-mail lub hasło.", values };
  }

  await clearFailedLogins(address);
  await startSession(user.id, { remember });
  redirect("/panel");
}

export async function logout() {
  await endSession();
  redirect("/logowanie");
}

/**
 * Konto demo z przykładowymi danymi. Działa tylko lokalnie albo z DEMO_LOGIN=1.
 * Daty w przykładach liczą się od dnia założenia, więc konto powstaje od nowa przy pierwszym wejściu każdego dnia.
 * Do demo wchodzi się bez „Zapamiętaj mnie”: ciasteczko sesyjne i najwyżej 12 godzin.
 */
export async function demoLogin() {
  if (!demoLoginEnabled()) redirect("/logowanie");
  const db = await getDb();
  const [existing] = await db
    .select({ id: users.id, companyId: users.companyId, createdAt: companies.createdAt })
    .from(users)
    .innerJoin(companies, eq(companies.id, users.companyId))
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1);
  let user = existing ? { id: existing.id } : undefined;
  if (existing && isoInPoland(existing.createdAt) !== isoInPoland(new Date())) {
    // Usunięcie firmy usuwa też jej konta, sesje i wszystkie dane.
    await db.delete(companies).where(eq(companies.id, existing.companyId));
    user = undefined;
  }
  if (!user) {
    const companyId = newId();
    user = { id: newId() };
    await db.insert(companies).values({
      id: companyId,
      name: "Firma demo",
      phone: "000 000 000",
      email: DEMO_EMAIL,
      address: "ul. Przykładowa 1, Wrocław",
      plan: "firma",
    });
    await db.insert(users).values({
      id: user.id,
      companyId,
      email: DEMO_EMAIL,
      name: "Właściciel",
      role: "owner",
      // Losowe hasło, którego nikt nie zna: do demo wchodzi się tylko tym przyciskiem.
      passwordHash: await hashPassword(newId() + newId()),
    });
    await addStarterCatalog(companyId);
    await addSampleData(companyId, "firma");
  } else if (existing) {
    // Demo bez szablonów (założone przed ich wprowadzeniem albo ktoś usunął wszystkie) dostaje startowe.
    const [template] = await db
      .select({ id: quoteTemplates.id })
      .from(quoteTemplates)
      .where(eq(quoteTemplates.companyId, existing.companyId))
      .limit(1);
    if (!template) await addStarterTemplates(existing.companyId);
  }
  await startSession(user.id);
  redirect("/panel");
}
