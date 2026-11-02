import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { and, eq, lt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { companies, sessions, users, workers } from "@/db/schema";
import { planFeatures, type Plan } from "@/lib/plans";

export const SESSION_COOKIE = "budowa_session";
/** Bez „Zapamiętaj mnie” ciasteczko jest sesyjne (przeglądarka zwykle usuwa je po zamknięciu), a sesja w bazie wygasa po 12 godzinach. */
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
/** Z „Zapamiętaj mnie” ciasteczko i sesja działają 30 dni. Trwałe ciasteczko logowania wymaga zgody, stąd osobne pole. */
const REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// ---------- Hasła (scrypt z losową solą) ----------

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

function scryptAsync(password: string, salt: Buffer, N: number, r: number, p: number, keylen: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, keylen, { N, r, p, maxmem: 128 * N * r * 2 }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, SCRYPT.N, SCRYPT.r, SCRYPT.p, SCRYPT.keylen);
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, n, r, p, salt, expected] = stored.split("$");
  if (algorithm !== "scrypt" || !salt || !expected) return false;
  const expectedKey = Buffer.from(expected, "base64url");
  const key = await scryptAsync(password, Buffer.from(salt, "base64url"), Number(n), Number(r), Number(p), expectedKey.length);
  return key.length === expectedKey.length && timingSafeEqual(key, expectedKey);
}

/** Do porównań, gdy konto nie istnieje: zajmuje tyle samo czasu co prawdziwa weryfikacja. */
export async function verifyAgainstDummy(password: string): Promise<false> {
  await scryptAsync(password, randomBytes(16), SCRYPT.N, SCRYPT.r, SCRYPT.p, SCRYPT.keylen);
  return false;
}

// ---------- Sesje ----------

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("base64url");
}

/** Loguje na tym urządzeniu. `remember` tylko wtedy, gdy ktoś sam zaznaczył „Zapamiętaj mnie”. */
export async function startSession(userId: string, { remember = false }: { remember?: boolean } = {}) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + (remember ? REMEMBER_TTL_MS : SESSION_TTL_MS));
  const db = await getDb();
  // Wygasłe sesje już nic nie dają, więc nie trzymamy ich w bazie (polityka prywatności to obiecuje).
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Bez daty ważności przeglądarka zwykle usuwa ciasteczko po zamknięciu; sesja w bazie i tak wygasa po 12 godzinach.
    ...(remember ? { expires: expiresAt } : {}),
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  store.delete(SESSION_COOKIE);
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: "owner" | "worker";
  /** Tylko konto pracownika: jego pozycja na liście płac. */
  workerId: string | null;
  company: {
    id: string;
    name: string;
    nip: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    plan: Plan;
  };
}

/** Zalogowany użytkownik z firmą albo null. Jedno zapytanie na żądanie. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      workerId: users.workerId,
      companyId: companies.id,
      companyName: companies.name,
      nip: companies.nip,
      address: companies.address,
      phone: companies.phone,
      companyEmail: companies.email,
      plan: companies.plan,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .innerJoin(companies, eq(companies.id, users.companyId))
    // Czas bierzemy z bazy, nie z `new Date()`: przy prefetchu Next renderuje to bez żądania użytkownika.
    .where(and(eq(sessions.id, hashToken(token)), sql`${sessions.expiresAt} > CAST(strftime('%s', 'now') AS INTEGER) * 1000`))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    workerId: row.workerId,
    company: {
      id: row.companyId,
      name: row.companyName,
      nip: row.nip,
      address: row.address,
      phone: row.phone,
      email: row.companyEmail,
      plan: row.plan,
    },
  };
});

/** Właściciel firmy albo przekierowanie do logowania. Używać w każdej stronie panelu i każdej akcji. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/logowanie");
  // Pracownik ma tylko swój ekran: do stron i akcji panelu szefa nie wchodzi.
  if (user.role === "worker") redirect("/pracownik");
  return user;
}

/** Właściciel firmy albo null, bez przekierowania (np. w generateMetadata). */
export async function getCurrentOwner(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  return user && user.role !== "worker" ? user : null;
}

/**
 * Pracownik zalogowany przez swój link, z pozycją na liście płac.
 * Gdy dostęp wyłączono (pracownik nie pracuje, nowy link, mniejszy pakiet), strona z informacją.
 */
export async function requireWorker() {
  const user = await getCurrentUser();
  if (user && user.role !== "worker") redirect("/panel");
  if (!user?.workerId) redirect("/pracownik/wyjscie");
  const db = await getDb();
  const worker = await db.query.workers.findFirst({
    where: and(eq(workers.id, user.workerId), eq(workers.companyId, user.company.id)),
    with: { crew: { columns: { id: true, name: true } } },
  });
  if (!worker || !worker.active || !worker.accessToken || !planFeatures(user.company.plan).workers) {
    redirect("/pracownik/wyjscie");
  }
  return { user, worker };
}

/**
 * Konto demo jest wspólne dla wszystkich odwiedzających. Powstaje od nowa przy pierwszym wejściu do demo
 * każdego dnia (czasu polskiego). Adresu nie da się zarejestrować.
 */
export const DEMO_EMAIL = "demo@ekipo.local";

/** Czy firma to konto demo. Po koncie właściciela: e-mail firmy w demo mógł kiedyś zmienić każdy, adresu konta nie. */
export async function isDemoCompany(companyId: string): Promise<boolean> {
  const db = await getDb();
  const [owner] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.email, DEMO_EMAIL)))
    .limit(1);
  return Boolean(owner);
}

/** Czy pokazywać logowanie do konta demo (lokalnie zawsze, w produkcji tylko z DEMO_LOGIN=1). */
export function demoLoginEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.DEMO_LOGIN === "1";
}
