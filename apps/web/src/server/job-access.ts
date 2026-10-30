import "server-only";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { jobEvents, jobs } from "@/db/schema";
import { newId } from "./ids";

/** Zlecenie firmy albo 404. Chroni przed dostępem do cudzych zleceń przez podmianę id. */
export async function ownJobOr404(companyId: string, jobId: string) {
  const db = await getDb();
  const [job] = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)))
    .limit(1);
  if (!job) notFound();
  return job;
}

export async function touchJob(jobId: string) {
  const db = await getDb();
  await db.update(jobs).set({ updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

export async function logEvent(companyId: string, jobId: string, message: string, visibleToClient = false) {
  const db = await getDb();
  await db.insert(jobEvents).values({ id: newId(), companyId, jobId, message, visibleToClient });
  await touchJob(jobId);
}
