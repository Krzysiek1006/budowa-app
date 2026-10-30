import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, gte, inArray, lte, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { assignments, changeOrders, clients, crews, jobEvents, jobs, priceItems, quotes } from "@/db/schema";
import { addDays, type ISODate } from "@/lib/dates";
import { jobFinancials } from "@/lib/job-math";

/**
 * Warstwa dostępu do danych. Każda funkcja przyjmuje companyId z sesji
 * i filtruje po nim, więc firma nigdy nie zobaczy danych innej firmy.
 */

export async function listJobs(companyId: string) {
  const db = await getDb();
  const rows = await db.query.jobs.findMany({
    where: eq(jobs.companyId, companyId),
    orderBy: desc(jobs.updatedAt),
    with: {
      client: { columns: { id: true, name: true } },
      quote: { columns: { status: true, vatRate: true, number: true }, with: { lines: true } },
      changeOrders: { columns: { amountCents: true, status: true } },
      payments: { columns: { amountCents: true } },
      assignments: { columns: { startDate: true, endDate: true }, orderBy: asc(assignments.startDate) },
    },
  });
  return rows.map((job) => ({
    ...job,
    financials: jobFinancials({
      quote: job.quote,
      changeOrders: job.changeOrders,
      payments: job.payments,
      costs: [],
    }),
  }));
}

export type JobListItem = Awaited<ReturnType<typeof listJobs>>[number];

/** Pełne dane zlecenia. cache(): układ i strona zlecenia dzielą jedno zapytanie na żądanie. */
export const getJob = cache(async (companyId: string, jobId: string) => {
  const db = await getDb();
  const job = await db.query.jobs.findFirst({
    where: and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)),
    with: {
      client: true,
      quote: { with: { lines: { orderBy: (line, { asc }) => asc(line.position) } } },
      changeOrders: { orderBy: (order, { asc }) => asc(order.createdAt) },
      assignments: { with: { crew: true }, orderBy: (a, { asc }) => asc(a.startDate) },
      costs: { orderBy: (cost, { desc }) => desc(cost.incurredOn) },
      payments: { orderBy: (payment, { desc }) => desc(payment.paidOn) },
      events: { orderBy: (event, { desc }) => desc(event.createdAt), limit: 30 },
    },
  });
  if (!job) return null;
  return {
    ...job,
    financials: jobFinancials({
      quote: job.quote ?? null,
      changeOrders: job.changeOrders,
      payments: job.payments,
      costs: job.costs,
    }),
  };
});

export type JobDetail = NonNullable<Awaited<ReturnType<typeof getJob>>>;

export async function listClients(companyId: string) {
  const db = await getDb();
  return db.query.clients.findMany({
    where: eq(clients.companyId, companyId),
    orderBy: asc(clients.name),
    with: { jobs: { columns: { id: true, status: true } } },
  });
}

export const getClient = cache(async (companyId: string, clientId: string) => {
  const db = await getDb();
  return db.query.clients.findFirst({
    where: and(eq(clients.id, clientId), eq(clients.companyId, companyId)),
    with: { jobs: { orderBy: desc(jobs.updatedAt), columns: { id: true, title: true, status: true, address: true } } },
  });
});

export async function listPriceItems(companyId: string) {
  const db = await getDb();
  return db.select().from(priceItems).where(eq(priceItems.companyId, companyId)).orderBy(asc(priceItems.name));
}

export async function listCrews(companyId: string) {
  const db = await getDb();
  return db.select().from(crews).where(eq(crews.companyId, companyId)).orderBy(asc(crews.name));
}

/** Terminy ekip, które nachodzą na przedział dat (włącznie). */
export async function listAssignmentsInRange(companyId: string, start: ISODate, end: ISODate) {
  const db = await getDb();
  return db.query.assignments.findMany({
    where: and(eq(assignments.companyId, companyId), lte(assignments.startDate, end), gte(assignments.endDate, start)),
    orderBy: asc(assignments.startDate),
    with: {
      job: { columns: { id: true, title: true, address: true, status: true } },
      crew: { columns: { id: true, name: true } },
    },
  });
}

export async function getWeek(companyId: string, monday: ISODate) {
  const [crewList, weekAssignments] = await Promise.all([
    listCrews(companyId),
    listAssignmentsInRange(companyId, monday, addDays(monday, 6)),
  ]);
  return { crews: crewList, assignments: weekAssignments };
}

export async function getDashboard(companyId: string, today: ISODate) {
  const db = await getDb();
  const [todayAssignments, waitingQuotes, pendingOrders, jobList, crewList] = await Promise.all([
    listAssignmentsInRange(companyId, today, today),
    db.query.quotes.findMany({
      where: and(eq(quotes.companyId, companyId), eq(quotes.status, "sent")),
      orderBy: asc(quotes.sentAt),
      with: { job: { columns: { id: true, title: true }, with: { client: { columns: { name: true } } } } },
    }),
    db.query.changeOrders.findMany({
      where: and(eq(changeOrders.companyId, companyId), eq(changeOrders.status, "sent")),
      orderBy: asc(changeOrders.sentAt),
      with: { job: { columns: { id: true, title: true }, with: { client: { columns: { name: true } } } } },
    }),
    listJobs(companyId),
    listCrews(companyId),
  ]);
  return {
    todayAssignments,
    waitingQuotes,
    pendingOrders,
    jobCount: jobList.length,
    crewCount: crewList.length,
    newJobs: jobList.filter((job) => job.status === "new"),
    unpaid: jobList.filter((job) => (job.status === "done" || job.status === "settled") && job.financials.remainingCents > 0),
  };
}

/** Strona dla klienta. Tylko to, co klient ma prawo zobaczyć. */
export async function getClientPortal(token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const db = await getDb();
  const job = await db.query.jobs.findFirst({
    where: and(eq(jobs.clientToken, token), ne(jobs.status, "cancelled")),
    columns: { id: true, title: true, address: true, status: true, companyId: true, clientToken: true },
    with: {
      company: { columns: { name: true, nip: true, address: true, phone: true, email: true } },
      client: { columns: { name: true } },
      quote: { with: { lines: { orderBy: (line, { asc }) => asc(line.position) } } },
      changeOrders: {
        where: inArray(changeOrders.status, ["sent", "accepted", "rejected"]),
        orderBy: (order, { asc }) => asc(order.createdAt),
      },
      payments: { columns: { amountCents: true, paidOn: true, kind: true } },
      assignments: { columns: { startDate: true, endDate: true }, orderBy: (a, { asc }) => asc(a.startDate) },
      events: {
        where: eq(jobEvents.visibleToClient, true),
        orderBy: (event, { desc }) => desc(event.createdAt),
        limit: 20,
      },
    },
  });
  if (!job) return null;
  const quote = job.quote && job.quote.status !== "draft" ? job.quote : null;
  return {
    ...job,
    quote,
    financials: jobFinancials({ quote, changeOrders: job.changeOrders, payments: job.payments, costs: [] }),
  };
}

export type ClientPortal = NonNullable<Awaited<ReturnType<typeof getClientPortal>>>;
