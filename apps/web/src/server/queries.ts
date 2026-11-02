import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, gte, inArray, lte, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  assignments,
  changeOrders,
  clients,
  crews,
  handovers,
  jobEvents,
  jobs,
  payments,
  priceItems,
  quotes,
  quoteTemplateLines,
  quoteTemplates,
  subcontractors,
  timeEntries,
  workerPayments,
  workers,
} from "@/db/schema";
import { addDays, type ISODate } from "@/lib/dates";
import { jobFinancials } from "@/lib/job-math";
import { addMonths, addMonthSummaries, earningsCents, monthOf, monthRange, summarizeMonth, ZERO_MONTH, type Month } from "@/lib/payroll";
import { planFeatures, type Plan } from "@/lib/plans";
import { isDemoCompany } from "@/server/auth";

/**
 * Warstwa dostępu do danych. Każda funkcja przyjmuje companyId z sesji
 * i filtruje po nim, więc firma nigdy nie zobaczy danych innej firmy.
 */

export const OPEN_JOB_STATUSES = ["new", "quoted", "accepted", "in_progress", "done"] as const;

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

/** Zlecenia, do których można jeszcze wpisać godziny albo koszty. */
export async function listOpenJobs(companyId: string) {
  const db = await getDb();
  return db.query.jobs.findMany({
    where: and(eq(jobs.companyId, companyId), inArray(jobs.status, [...OPEN_JOB_STATUSES])),
    columns: { id: true, title: true },
    with: { client: { columns: { name: true } } },
    orderBy: desc(jobs.updatedAt),
  });
}

/** Pełne dane zlecenia. cache(): układ i strona zlecenia dzielą jedno zapytanie na żądanie. */
export const getJob = cache(async (companyId: string, jobId: string) => {
  const db = await getDb();
  const job = await db.query.jobs.findFirst({
    where: and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)),
    with: {
      client: true,
      quote: { with: { lines: { orderBy: (line, { asc }) => asc(line.position) } } },
      handover: true,
      changeOrders: { orderBy: (order, { asc }) => asc(order.createdAt) },
      assignments: {
        with: {
          crew: { columns: { id: true, name: true } },
          worker: { columns: { id: true, name: true } },
          subcontractor: { columns: { id: true, name: true } },
        },
        orderBy: (a, { asc }) => asc(a.startDate),
      },
      costs: { orderBy: (cost, { desc }) => desc(cost.incurredOn) },
      payments: { orderBy: (payment, { desc }) => desc(payment.paidOn) },
      events: { orderBy: (event, { desc }) => desc(event.createdAt), limit: 30 },
      timeEntries: {
        with: { worker: { columns: { id: true, name: true } } },
        orderBy: (entry, { desc }) => desc(entry.workDate),
      },
      subcontracts: {
        with: {
          subcontractor: { columns: { id: true, name: true, trade: true, phone: true } },
          payments: { orderBy: (cost, { desc }) => desc(cost.incurredOn) },
        },
        orderBy: (s, { asc }) => asc(s.createdAt),
      },
    },
  });
  if (!job) return null;
  const subcontractList = job.subcontracts.map((subcontract) => ({
    ...subcontract,
    paidCents: subcontract.payments.reduce((sum, payment) => sum + payment.amountCents, 0),
  }));
  const laborCents = earningsCents(job.timeEntries);
  return {
    ...job,
    subcontracts: subcontractList,
    laborCents,
    financials: jobFinancials({
      quote: job.quote ?? null,
      changeOrders: job.changeOrders,
      payments: job.payments,
      costs: job.costs,
      laborCents,
      subcontracts: subcontractList,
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

/** Szablony wycen z pozycjami, alfabetycznie po polsku (SQLite ustawiłby „Ł” za „Z”). */
export async function listQuoteTemplates(companyId: string) {
  const db = await getDb();
  const templates = await db.query.quoteTemplates.findMany({
    where: eq(quoteTemplates.companyId, companyId),
    with: { lines: { orderBy: asc(quoteTemplateLines.position) } },
  });
  return templates.sort((a, b) => a.name.localeCompare(b.name, "pl"));
}

// ---------- Ekipy, pracownicy, podwykonawcy ----------

export async function listCrews(companyId: string) {
  const db = await getDb();
  return db.query.crews.findMany({
    where: eq(crews.companyId, companyId),
    orderBy: asc(crews.name),
    with: { workers: { where: eq(workers.active, true), columns: { id: true, name: true }, orderBy: asc(workers.name) } },
  });
}

export async function listWorkers(companyId: string, options: { includeInactive?: boolean } = {}) {
  const db = await getDb();
  return db.query.workers.findMany({
    where: options.includeInactive
      ? eq(workers.companyId, companyId)
      : and(eq(workers.companyId, companyId), eq(workers.active, true)),
    orderBy: [desc(workers.active), asc(workers.name)],
    with: { crew: { columns: { id: true, name: true } } },
  });
}

/** Lista płac za miesiąc: każdy pracownik z godzinami, zarobkiem, zaliczkami i resztą do wypłaty. */
export async function getPayrollMonth(companyId: string, month: Month) {
  const db = await getDb();
  const { start, end } = monthRange(month);
  const [workerList, entries, monthPayments] = await Promise.all([
    listWorkers(companyId, { includeInactive: true }),
    db
      .select({ workerId: timeEntries.workerId, minutes: timeEntries.minutes, hourlyRateCents: timeEntries.hourlyRateCents })
      .from(timeEntries)
      .where(and(eq(timeEntries.companyId, companyId), gte(timeEntries.workDate, start), lte(timeEntries.workDate, end))),
    db
      .select({ workerId: workerPayments.workerId, kind: workerPayments.kind, amountCents: workerPayments.amountCents })
      .from(workerPayments)
      .where(and(eq(workerPayments.companyId, companyId), eq(workerPayments.month, month))),
  ]);
  const rows = workerList
    .map((worker) => ({
      worker,
      summary: summarizeMonth(
        entries.filter((entry) => entry.workerId === worker.id),
        monthPayments.filter((payment) => payment.workerId === worker.id),
      ),
    }))
    // Zwolnieni pracownicy znikają z listy, chyba że coś mają w tym miesiącu.
    .filter(({ worker, summary }) => worker.active || summary.minutes > 0 || summary.advancesCents > 0 || summary.payoutsCents > 0);
  return { rows, total: rows.reduce((sum, row) => addMonthSummaries(sum, row.summary), ZERO_MONTH) };
}

/** Lista płac do pobrania: podsumowanie oraz godziny i wpłaty pracownikom dzień po dniu. */
export async function getPayrollExport(companyId: string, month: Month) {
  const db = await getDb();
  const { start, end } = monthRange(month);
  const [payroll, entries, monthPayments] = await Promise.all([
    getPayrollMonth(companyId, month),
    db.query.timeEntries.findMany({
      where: and(eq(timeEntries.companyId, companyId), gte(timeEntries.workDate, start), lte(timeEntries.workDate, end)),
      with: { worker: { columns: { name: true } }, job: { columns: { title: true } } },
    }),
    db.query.workerPayments.findMany({
      where: and(eq(workerPayments.companyId, companyId), eq(workerPayments.month, month)),
      with: { worker: { columns: { name: true } } },
    }),
  ]);
  const byDateAndName = (a: { date: string; name: string }, b: { date: string; name: string }) =>
    a.date.localeCompare(b.date) || a.name.localeCompare(b.name, "pl");
  return {
    ...payroll,
    entries: entries.sort((a, b) => byDateAndName({ date: a.workDate, name: a.worker.name }, { date: b.workDate, name: b.worker.name })),
    payments: monthPayments.sort((a, b) => byDateAndName({ date: a.paidOn, name: a.worker.name }, { date: b.paidOn, name: b.worker.name })),
  };
}

export async function getWorker(companyId: string, workerId: string, month: Month) {
  const db = await getDb();
  const worker = await db.query.workers.findFirst({
    where: and(eq(workers.id, workerId), eq(workers.companyId, companyId)),
    with: { crew: { columns: { id: true, name: true } } },
  });
  if (!worker) return null;
  const { start, end } = monthRange(month);
  const [entries, monthPayments] = await Promise.all([
    db.query.timeEntries.findMany({
      where: and(eq(timeEntries.workerId, workerId), gte(timeEntries.workDate, start), lte(timeEntries.workDate, end)),
      orderBy: [desc(timeEntries.workDate), desc(timeEntries.createdAt)],
      with: { job: { columns: { id: true, title: true } } },
    }),
    db.query.workerPayments.findMany({
      where: and(eq(workerPayments.workerId, workerId), eq(workerPayments.month, month)),
      orderBy: [desc(workerPayments.paidOn), desc(workerPayments.createdAt)],
    }),
  ]);
  return { worker, entries, payments: monthPayments, summary: summarizeMonth(entries, monthPayments) };
}

export async function listSubcontractors(companyId: string) {
  const db = await getDb();
  const rows = await db.query.subcontractors.findMany({
    where: eq(subcontractors.companyId, companyId),
    orderBy: asc(subcontractors.name),
    with: {
      subcontracts: {
        columns: { id: true, amountCents: true },
        with: { payments: { columns: { amountCents: true } }, job: { columns: { status: true } } },
      },
    },
  });
  return rows.map((subcontractor) => {
    let agreedCents = 0;
    let paidCents = 0;
    let unpaidCents = 0;
    let openJobs = 0;
    for (const subcontract of subcontractor.subcontracts) {
      const paid = subcontract.payments.reduce((sum, payment) => sum + payment.amountCents, 0);
      agreedCents += subcontract.amountCents;
      paidCents += paid;
      unpaidCents += Math.max(0, subcontract.amountCents - paid);
      if (subcontract.job.status !== "settled" && subcontract.job.status !== "cancelled") openJobs += 1;
    }
    return { ...subcontractor, agreedCents, paidCents, unpaidCents, openJobs };
  });
}

export const getSubcontractor = cache(async (companyId: string, subcontractorId: string) => {
  const db = await getDb();
  const subcontractor = await db.query.subcontractors.findFirst({
    where: and(eq(subcontractors.id, subcontractorId), eq(subcontractors.companyId, companyId)),
    with: {
      subcontracts: {
        with: {
          job: { columns: { id: true, title: true, status: true } },
          payments: { orderBy: (cost, { desc }) => desc(cost.incurredOn) },
        },
        orderBy: (s, { desc }) => desc(s.createdAt),
      },
    },
  });
  if (!subcontractor) return null;
  return {
    ...subcontractor,
    subcontracts: subcontractor.subcontracts.map((subcontract) => ({
      ...subcontract,
      paidCents: subcontract.payments.reduce((sum, payment) => sum + payment.amountCents, 0),
    })),
  };
});

// ---------- Kalendarz ----------

/** Terminy, które nachodzą na przedział dat (włącznie), z tym, kto pracuje. */
export async function listAssignmentsInRange(companyId: string, start: ISODate, end: ISODate) {
  const db = await getDb();
  return db.query.assignments.findMany({
    where: and(eq(assignments.companyId, companyId), lte(assignments.startDate, end), gte(assignments.endDate, start)),
    orderBy: asc(assignments.startDate),
    with: {
      job: { columns: { id: true, title: true, address: true, status: true } },
      crew: { columns: { id: true, name: true } },
      worker: { columns: { id: true, name: true } },
      subcontractor: { columns: { id: true, name: true } },
    },
  });
}

export type AssignmentWithPeople = Awaited<ReturnType<typeof listAssignmentsInRange>>[number];

export async function getWeek(companyId: string, plan: Plan, monday: ISODate) {
  const features = planFeatures(plan);
  const [crewList, workerList, weekAssignments] = await Promise.all([
    features.crews ? listCrews(companyId) : Promise.resolve([]),
    features.workers ? listWorkers(companyId) : Promise.resolve([]),
    listAssignmentsInRange(companyId, monday, addDays(monday, 6)),
  ]);
  return { crews: crewList, workers: workerList, assignments: weekAssignments };
}

// ---------- Pulpit ----------

export async function getDashboard(companyId: string, plan: Plan, today: ISODate) {
  const db = await getDb();
  const month = monthOf(today);
  const firstChartMonth = addMonths(month, -5);
  const monthExpr = sql<string>`substr(${payments.paidOn}, 1, 7)`;
  const [todayAssignments, waitingQuotes, pendingOrders, openHandovers, jobList, crewCount, workerCount, revenueByMonth, payrolls] =
    await Promise.all([
      listAssignmentsInRange(companyId, today, today),
      db.query.quotes.findMany({
        where: and(eq(quotes.companyId, companyId), eq(quotes.status, "sent")),
        orderBy: asc(quotes.sentAt),
        with: { job: { columns: { id: true, title: true, clientToken: true }, with: { client: { columns: { name: true, phone: true, email: true } } } } },
      }),
      db.query.changeOrders.findMany({
        where: and(eq(changeOrders.companyId, companyId), eq(changeOrders.status, "sent")),
        orderBy: asc(changeOrders.sentAt),
        with: { job: { columns: { id: true, title: true, clientToken: true }, with: { client: { columns: { name: true, phone: true, email: true } } } } },
      }),
      // Protokoły u klienta i te, do których klient zgłosił uwagi.
      db.query.handovers.findMany({
        where: and(eq(handovers.companyId, companyId), inArray(handovers.status, ["sent", "rejected"])),
        orderBy: asc(handovers.updatedAt),
        with: { job: { columns: { id: true, title: true, clientToken: true }, with: { client: { columns: { name: true, phone: true, email: true } } } } },
      }),
      listJobs(companyId),
      db.$count(crews, eq(crews.companyId, companyId)),
      db.$count(workers, and(eq(workers.companyId, companyId), eq(workers.active, true))),
      db
        .select({ month: monthExpr, cents: sql<number>`sum(${payments.amountCents})` })
        .from(payments)
        .where(and(eq(payments.companyId, companyId), gte(payments.paidOn, monthRange(firstChartMonth).start)))
        .groupBy(monthExpr),
      planFeatures(plan).workers
        ? Promise.all([getPayrollMonth(companyId, addMonths(month, -1)), getPayrollMonth(companyId, month)])
        : Promise.resolve(null),
    ]);

  // Na początku miesiąca najważniejsze jest, ile zostało do wypłaty za poprzedni. Gdy wszystko wypłacone, bieżący.
  const payroll = payrolls
    ? payrolls[0].total.remainingCents > 0
      ? { month: addMonths(month, -1), data: payrolls[0] }
      : { month, data: payrolls[1] }
    : null;

  const chartMonths = Array.from({ length: 6 }, (_, index) => addMonths(firstChartMonth, index));
  const revenue = chartMonths.map((m) => ({
    month: m,
    cents: Number(revenueByMonth.find((row) => row.month === m)?.cents ?? 0),
  }));

  // Do zebrania: zaakceptowane i dalsze zlecenia, za które klient jeszcze nie zapłacił całości.
  const collectable = jobList.filter(
    (job) => ["accepted", "in_progress", "done", "settled"].includes(job.status) && job.financials.remainingCents > 0,
  );

  return {
    month,
    todayAssignments,
    waitingQuotes,
    pendingOrders,
    openHandovers,
    waitingQuotesCents: jobList
      .filter((job) => job.quote?.status === "sent")
      .reduce((sum, job) => sum + job.financials.quote.grossCents, 0),
    jobCount: jobList.length,
    crewCount,
    workerCount,
    inProgressCount: jobList.filter((job) => job.status === "in_progress").length,
    newJobs: jobList.filter((job) => job.status === "new"),
    unpaid: jobList.filter((job) => (job.status === "done" || job.status === "settled") && job.financials.remainingCents > 0),
    collectableCents: collectable.reduce((sum, job) => sum + job.financials.remainingCents, 0),
    collectableJobs: collectable.length,
    revenue,
    payrollMonth: payroll?.month ?? month,
    payrollRemainingCents: payroll ? Math.max(0, payroll.data.total.remainingCents) : null,
    payrollWorkers: payroll ? payroll.data.rows.filter((row) => row.summary.remainingCents > 0).length : 0,
  };
}

// ---------- Strona klienta ----------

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
      handover: true,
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
  // Szkic protokołu klient zobaczy dopiero po udostępnieniu.
  const handover = job.handover && job.handover.status !== "draft" ? job.handover : null;
  return {
    ...job,
    quote,
    handover,
    financials: jobFinancials({ quote, changeOrders: job.changeOrders, payments: job.payments, costs: [] }),
    /** Zlecenie z konta demo: klient widzi prośbę o zmyślone imię i nazwisko. */
    demo: await isDemoCompany(job.companyId),
  };
}

export type ClientPortal = NonNullable<Awaited<ReturnType<typeof getClientPortal>>>;

/** Koszty materiałów i inne bez płatności dla podwykonawców (te są przy podwykonawcach). */
export function ownCosts<T extends { subcontractId: string | null }>(list: T[]): T[] {
  return list.filter((cost) => cost.subcontractId === null);
}
