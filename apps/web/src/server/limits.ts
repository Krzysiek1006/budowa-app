import "server-only";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { aiRequests, loginAttempts } from "@/db/schema";
import { plural } from "@/lib/labels";
import { newId } from "@/server/ids";

const DAY_MS = 24 * 60 * 60 * 1000;

function positiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Szkice wyceny AI w ciągu ostatnich 24 godzin: na jedną firmę i razem w całym serwisie.
 * Każdy szkic to płatne zapytanie do API, więc limity chronią rachunek właściciela klucza.
 */
export const AI_LIMITS = {
  perCompany: positiveInt(process.env.AI_DAILY_LIMIT, 20),
  total: positiveInt(process.env.AI_DAILY_LIMIT_TOTAL, 100),
};

export type AiReservation = { ok: true; remaining: number; limit: number } | { ok: false; message: string };

/** Zapisuje zapytanie do AI, jeśli mieści się w limitach. Liczy się każda próba wysłana do API. */
export async function reserveAiRequest(companyId: string, photos: number): Promise<AiReservation> {
  const db = await getDb();
  const since = new Date(Date.now() - DAY_MS);
  const [[company], [all]] = await Promise.all([
    db
      .select({ value: count() })
      .from(aiRequests)
      .where(and(eq(aiRequests.companyId, companyId), gt(aiRequests.createdAt, since))),
    db.select({ value: count() }).from(aiRequests).where(gt(aiRequests.createdAt, since)),
  ]);
  if (company.value >= AI_LIMITS.perCompany) {
    return {
      ok: false,
      message: `Wykorzystano limit szkiców AI na dobę (${plural(AI_LIMITS.perCompany, "szkic", "szkice", "szkiców")}). Spróbuj później albo dodaj pozycje ręcznie.`,
    };
  }
  if (all.value >= AI_LIMITS.total) {
    return {
      ok: false,
      message: "Wyceny AI są chwilowo wstrzymane, bo wyczerpał się dobowy limit całego serwisu. Spróbuj później albo dodaj pozycje ręcznie.",
    };
  }
  await db.insert(aiRequests).values({ id: newId(), companyId, photos });
  return { ok: true, remaining: AI_LIMITS.perCompany - company.value - 1, limit: AI_LIMITS.perCompany };
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_PER_EMAIL = 5;
const LOGIN_MAX_PER_IP = 20;

/** Adres IP z nagłówków serwera pośredniczącego (np. Vercel). Lokalnie bywa pusty. */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
}

/** Za dużo nieudanych logowań w ostatnich 15 minutach na ten adres e-mail albo z tego IP. */
export async function loginBlocked(email: string, ip: string | null): Promise<boolean> {
  const db = await getDb();
  const since = new Date(Date.now() - LOGIN_WINDOW_MS);
  const [byEmail] = await db
    .select({ value: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.email, email), gt(loginAttempts.createdAt, since)));
  if (byEmail.value >= LOGIN_MAX_PER_EMAIL) return true;
  if (!ip) return false;
  const [byIp] = await db
    .select({ value: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.ip, ip), gt(loginAttempts.createdAt, since)));
  return byIp.value >= LOGIN_MAX_PER_IP;
}

export async function recordFailedLogin(email: string, ip: string | null) {
  const db = await getDb();
  await db.insert(loginAttempts).values({ id: newId(), email, ip });
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, new Date(Date.now() - DAY_MS)));
}

/** Po udanym logowaniu wcześniejsze pomyłki z tym adresem już się nie liczą. */
export async function clearFailedLogins(email: string) {
  const db = await getDb();
  await db.delete(loginAttempts).where(eq(loginAttempts.email, email));
}
