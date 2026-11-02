import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companies, users, workers } from "@/db/schema";
import { planFeatures } from "@/lib/plans";

/** Pracownik z działającym linkiem: konto do zalogowania i nazwa firmy. null, gdy link nie działa. */
export async function findWorkerAccess(token: string) {
  if (!token || token.length > 64) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      workerId: workers.id,
      workerName: workers.name,
      userId: users.id,
      companyId: workers.companyId,
      companyName: companies.name,
      plan: companies.plan,
    })
    .from(workers)
    .innerJoin(users, eq(users.workerId, workers.id))
    .innerJoin(companies, eq(companies.id, workers.companyId))
    .where(and(eq(workers.accessToken, token), eq(workers.active, true)))
    .limit(1);
  if (!row || !planFeatures(row.plan).workers) return null;
  return row;
}
