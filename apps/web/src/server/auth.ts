import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { companies, sessions, users } from "@/db/schema";
import type { Plan } from "@/lib/plans";

export const SESSION_COOKIE = "budowa_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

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

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const db = await getDb();
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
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

/** Użytkownik albo przekierowanie do logowania. Używać w każdej stronie panelu i każdej akcji. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/logowanie");
  return user;
}

/** Czy pokazywać logowanie do konta demo (lokalnie zawsze, w produkcji tylko z DEMO_LOGIN=1). */
export function demoLoginEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.DEMO_LOGIN === "1";
}
