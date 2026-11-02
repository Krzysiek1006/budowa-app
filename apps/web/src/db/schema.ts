/**
 * Schemat bazy (SQLite / libSQL). Kwoty w groszach, ilości w tysięcznych, daty prac jako „RRRR-MM-DD”.
 * Każda tabela danych firmy ma company_id, a zapytania zawsze go filtrują.
 * Bez importów spoza drizzle-orm, bo czyta go też drizzle-kit.
 */
import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

const UNIT = ["m2", "mb", "szt", "h", "kpl", "ryczalt"] as const;
const VAT = ["23", "8", "5", "0", "zw"] as const;
const DECISION = ["draft", "sent", "accepted", "rejected"] as const;
const PLANS = ["solo", "zespol", "firma"] as const;

export const companies = sqliteTable("companies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nip: text("nip"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  nextOfferNumber: integer("next_offer_number").notNull().default(1),
  createdAt: createdAt(),
  /** Pakiet: solo (sam właściciel), zespol (pracownicy na godziny), firma (do tego ekipy i podwykonawcy). */
  plan: text("plan", { enum: PLANS }).notNull().default("zespol"),
});

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["owner", "worker"] }).notNull().default("owner"),
    /** Konto pracownika (rola worker): jego pozycja na liście płac. Wchodzi przez link, bez hasła. */
    workerId: text("worker_id").references(() => workers.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("users_email_unique").on(t.email),
    index("users_company_idx").on(t.companyId),
    uniqueIndex("users_worker_unique").on(t.workerId),
  ],
);

export const sessions = sqliteTable(
  "sessions",
  {
    /** Skrót SHA-256 tokenu z ciasteczka. Sam token nie trafia do bazy. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const clients = sqliteTable(
  "clients",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone"),
    email: text("email"),
    address: text("address"),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [index("clients_company_idx").on(t.companyId)],
);

export const jobs = sqliteTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    clientId: text("client_id")
      .notNull()
      .references(() => clients.id),
    title: text("title").notNull(),
    address: text("address"),
    status: text("status", {
      enum: ["new", "quoted", "accepted", "in_progress", "done", "settled", "cancelled"],
    })
      .notNull()
      .default("new"),
    propertyType: text("property_type", { enum: ["flat", "house", "commercial", "other"] })
      .notNull()
      .default("flat"),
    /** Powierzchnia użytkowa lokalu w m², ważna dla stawki VAT 8%. */
    usableArea: integer("usable_area"),
    notes: text("notes"),
    /** Token strony dla klienta (link bez logowania). */
    clientToken: text("client_token").notNull(),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index("jobs_company_idx").on(t.companyId),
    index("jobs_client_idx").on(t.clientId),
    uniqueIndex("jobs_client_token_unique").on(t.clientToken),
  ],
);

export const priceItems = sqliteTable(
  "price_items",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    unit: text("unit", { enum: UNIT }).notNull(),
    /** Cena netto za jednostkę. */
    priceCents: integer("price_cents").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("price_items_company_idx").on(t.companyId)],
);

export const quotes = sqliteTable(
  "quotes",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    vatRate: text("vat_rate", { enum: VAT }).notNull().default("8"),
    status: text("status", { enum: DECISION }).notNull().default("draft"),
    /** Ile dni oferta jest ważna od wysłania. */
    validDays: integer("valid_days").notNull().default(14),
    /** Zaliczka do wpłaty po akceptacji (brutto), opcjonalna. */
    depositCents: integer("deposit_cents"),
    /** Warunki widoczne dla klienta: termin, materiały, płatności. */
    terms: text("terms"),
    sentAt: integer("sent_at", { mode: "timestamp_ms" }),
    /** Ostatnie przypomnienie klientowi wysłane przez szefa z telefonu. */
    remindedAt: integer("reminded_at", { mode: "timestamp_ms" }),
    decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
    decidedName: text("decided_name"),
    decidedIp: text("decided_ip"),
    decidedUserAgent: text("decided_user_agent"),
    /** Klient zażądał rozpoczęcia prac przed upływem 14 dni na odstąpienie. */
    earlyStartRequested: integer("early_start_requested", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("quotes_job_unique").on(t.jobId), index("quotes_company_idx").on(t.companyId)],
);

export const quoteLines = sqliteTable(
  "quote_lines",
  {
    id: text("id").primaryKey(),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quotes.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    unit: text("unit", { enum: UNIT }).notNull(),
    quantityMilli: integer("quantity_milli").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (t) => [index("quote_lines_quote_idx").on(t.quoteId)],
);

/** Szablon wyceny: zestaw pozycji wstawiany do wyceny jednym kliknięciem, np. „Łazienka standard”. */
export const quoteTemplates = sqliteTable(
  "quote_templates",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("quote_templates_company_name_unique").on(t.companyId, t.name)],
);

export const quoteTemplateLines = sqliteTable(
  "quote_template_lines",
  {
    id: text("id").primaryKey(),
    templateId: text("template_id")
      .notNull()
      .references(() => quoteTemplates.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    unit: text("unit", { enum: UNIT }).notNull(),
    quantityMilli: integer("quantity_milli").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (t) => [index("quote_template_lines_template_idx").on(t.templateId)],
);

export const changeOrders = sqliteTable(
  "change_orders",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    /** Kwota netto; VAT jak w ofercie. */
    amountCents: integer("amount_cents").notNull(),
    status: text("status", { enum: DECISION }).notNull().default("draft"),
    sentAt: integer("sent_at", { mode: "timestamp_ms" }),
    remindedAt: integer("reminded_at", { mode: "timestamp_ms" }),
    decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
    decidedName: text("decided_name"),
    decidedIp: text("decided_ip"),
    createdAt: createdAt(),
  },
  (t) => [index("change_orders_job_idx").on(t.jobId), index("change_orders_company_idx").on(t.companyId)],
);

/** Protokół odbioru prac, jeden na zlecenie. Klient potwierdza go na swojej stronie albo zgłasza uwagi. */
export const handovers = sqliteTable(
  "handovers",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    handoverDate: text("handover_date").notNull(),
    /** Usterki do poprawki, każda w osobnej linii. */
    defects: text("defects"),
    /** Termin usunięcia usterek. */
    fixBy: text("fix_by"),
    /** Uwagi wykonawcy dla klienta: gwarancja, materiały, pielęgnacja. */
    notes: text("notes"),
    status: text("status", { enum: DECISION }).notNull().default("draft"),
    sentAt: integer("sent_at", { mode: "timestamp_ms" }),
    remindedAt: integer("reminded_at", { mode: "timestamp_ms" }),
    decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
    decidedName: text("decided_name"),
    decidedIp: text("decided_ip"),
    decidedUserAgent: text("decided_user_agent"),
    /** Uwagi klienta, gdy nie potwierdził odbioru. */
    clientComment: text("client_comment"),
    createdAt: createdAt(),
    /** Wersja treści: klient potwierdza dokładnie tę, którą widział. */
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("handovers_job_unique").on(t.jobId), index("handovers_company_idx").on(t.companyId)],
);

export const crews = sqliteTable(
  "crews",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** Skład ekipy, np. „Marek, Tomasz”. */
    members: text("members"),
    phone: text("phone"),
    createdAt: createdAt(),
  },
  (t) => [index("crews_company_idx").on(t.companyId)],
);

export const workers = sqliteTable(
  "workers",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone"),
    /** Fach albo rola, np. „glazurnik”, „pomocnik”. */
    trade: text("trade"),
    /** Stawka za godzinę w groszach. */
    hourlyRateCents: integer("hourly_rate_cents").notNull().default(0),
    /** Ekipa, w której zwykle pracuje (pakiet Firma). */
    crewId: text("crew_id").references(() => crews.id, { onDelete: "set null" }),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    /** Token z linku, przez który pracownik wchodzi do swojego konta w telefonie. null = bez dostępu. */
    accessToken: text("access_token"),
    createdAt: createdAt(),
  },
  (t) => [
    index("workers_company_idx").on(t.companyId),
    index("workers_crew_idx").on(t.crewId),
    uniqueIndex("workers_access_token_unique").on(t.accessToken),
  ],
);

/** Przepracowane godziny. Stawka zapisana z dnia wpisu, żeby zmiana stawki nie zmieniała starych miesięcy. */
export const timeEntries = sqliteTable(
  "time_entries",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    workerId: text("worker_id")
      .notNull()
      .references(() => workers.id, { onDelete: "cascade" }),
    jobId: text("job_id").references(() => jobs.id, { onDelete: "set null" }),
    workDate: text("work_date").notNull(),
    minutes: integer("minutes").notNull(),
    hourlyRateCents: integer("hourly_rate_cents").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [
    index("time_entries_company_date_idx").on(t.companyId, t.workDate),
    index("time_entries_worker_idx").on(t.workerId),
    index("time_entries_job_idx").on(t.jobId),
  ],
);

/** Zaliczki w trakcie miesiąca i wypłata reszty na koniec. `month` to „RRRR-MM”, którego dotyczy. */
export const workerPayments = sqliteTable(
  "worker_payments",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    workerId: text("worker_id")
      .notNull()
      .references(() => workers.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["zaliczka", "wyplata"] }).notNull().default("zaliczka"),
    month: text("month").notNull(),
    amountCents: integer("amount_cents").notNull(),
    paidOn: text("paid_on").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("worker_payments_company_month_idx").on(t.companyId, t.month), index("worker_payments_worker_idx").on(t.workerId)],
);

export const subcontractors = sqliteTable(
  "subcontractors",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** Branża, np. „elektryka”, „hydraulika”. */
    trade: text("trade"),
    nip: text("nip"),
    phone: text("phone"),
    email: text("email"),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [index("subcontractors_company_idx").on(t.companyId)],
);

/** Część zlecenia oddana podwykonawcy: zakres i umówiona kwota. Płatności to koszty z subcontract_id. */
export const subcontracts = sqliteTable(
  "subcontracts",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    subcontractorId: text("subcontractor_id")
      .notNull()
      .references(() => subcontractors.id),
    scope: text("scope").notNull(),
    /** Umówiona kwota netto. */
    amountCents: integer("amount_cents").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("subcontracts_job_idx").on(t.jobId), index("subcontracts_subcontractor_idx").on(t.subcontractorId)],
);

/**
 * Termin prac przy zleceniu. Kto pracuje: ekipa, pracownik albo podwykonawca.
 * Bez żadnego z nich termin dotyczy samego właściciela (pakiet Solo albo „sam robię”).
 */
export const assignments = sqliteTable(
  "assignments",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    crewId: text("crew_id").references(() => crews.id, { onDelete: "cascade" }),
    workerId: text("worker_id").references(() => workers.id, { onDelete: "cascade" }),
    subcontractorId: text("subcontractor_id").references(() => subcontractors.id, { onDelete: "cascade" }),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [
    index("assignments_company_dates_idx").on(t.companyId, t.startDate),
    index("assignments_job_idx").on(t.jobId),
    index("assignments_crew_idx").on(t.crewId),
    index("assignments_worker_idx").on(t.workerId),
    index("assignments_subcontractor_idx").on(t.subcontractorId),
  ],
);

export const costs = sqliteTable(
  "costs",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    category: text("category", { enum: ["materialy", "robocizna", "podwykonawca", "transport", "inne"] })
      .notNull()
      .default("materialy"),
    /** Kwota netto. */
    amountCents: integer("amount_cents").notNull(),
    incurredOn: text("incurred_on").notNull(),
    /** Płatność dla podwykonawcy w ramach umówionej pracy. */
    subcontractId: text("subcontract_id").references(() => subcontracts.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("costs_job_idx").on(t.jobId), index("costs_subcontract_idx").on(t.subcontractId)],
);

export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["zaliczka", "zadatek", "platnosc"] })
      .notNull()
      .default("platnosc"),
    method: text("method", { enum: ["przelew", "gotowka", "blik", "karta"] })
      .notNull()
      .default("przelew"),
    /** Kwota brutto, którą wpłacił klient. */
    amountCents: integer("amount_cents").notNull(),
    paidOn: text("paid_on").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("payments_job_idx").on(t.jobId)],
);

/** Historia zlecenia: kto i kiedy coś zrobił (oferta wysłana, klient zaakceptował itd.). */
export const jobEvents = sqliteTable(
  "job_events",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    message: text("message").notNull(),
    /** Czy zdarzenie widzi też klient na swojej stronie. */
    visibleToClient: integer("visible_to_client", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("job_events_job_idx").on(t.jobId)],
);

// ---------- Relacje (do zapytań db.query) ----------

export const companiesRelations = relations(companies, ({ many }) => ({
  users: many(users),
  clients: many(clients),
  jobs: many(jobs),
}));

export const usersRelations = relations(users, ({ one }) => ({
  company: one(companies, { fields: [users.companyId], references: [companies.id] }),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  company: one(companies, { fields: [clients.companyId], references: [companies.id] }),
  jobs: many(jobs),
}));

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  company: one(companies, { fields: [jobs.companyId], references: [companies.id] }),
  client: one(clients, { fields: [jobs.clientId], references: [clients.id] }),
  quote: one(quotes, { fields: [jobs.id], references: [quotes.jobId] }),
  handover: one(handovers, { fields: [jobs.id], references: [handovers.jobId] }),
  changeOrders: many(changeOrders),
  assignments: many(assignments),
  costs: many(costs),
  payments: many(payments),
  events: many(jobEvents),
  timeEntries: many(timeEntries),
  subcontracts: many(subcontracts),
}));

export const quotesRelations = relations(quotes, ({ one, many }) => ({
  job: one(jobs, { fields: [quotes.jobId], references: [jobs.id] }),
  lines: many(quoteLines),
}));

export const quoteLinesRelations = relations(quoteLines, ({ one }) => ({
  quote: one(quotes, { fields: [quoteLines.quoteId], references: [quotes.id] }),
}));

export const quoteTemplatesRelations = relations(quoteTemplates, ({ many }) => ({
  lines: many(quoteTemplateLines),
}));

export const quoteTemplateLinesRelations = relations(quoteTemplateLines, ({ one }) => ({
  template: one(quoteTemplates, { fields: [quoteTemplateLines.templateId], references: [quoteTemplates.id] }),
}));

export const changeOrdersRelations = relations(changeOrders, ({ one }) => ({
  job: one(jobs, { fields: [changeOrders.jobId], references: [jobs.id] }),
}));

export const handoversRelations = relations(handovers, ({ one }) => ({
  job: one(jobs, { fields: [handovers.jobId], references: [jobs.id] }),
}));

export const crewsRelations = relations(crews, ({ many }) => ({
  assignments: many(assignments),
  workers: many(workers),
}));

export const workersRelations = relations(workers, ({ one, many }) => ({
  crew: one(crews, { fields: [workers.crewId], references: [crews.id] }),
  timeEntries: many(timeEntries),
  payments: many(workerPayments),
  assignments: many(assignments),
}));

export const timeEntriesRelations = relations(timeEntries, ({ one }) => ({
  worker: one(workers, { fields: [timeEntries.workerId], references: [workers.id] }),
  job: one(jobs, { fields: [timeEntries.jobId], references: [jobs.id] }),
}));

export const workerPaymentsRelations = relations(workerPayments, ({ one }) => ({
  worker: one(workers, { fields: [workerPayments.workerId], references: [workers.id] }),
}));

export const subcontractorsRelations = relations(subcontractors, ({ many }) => ({
  subcontracts: many(subcontracts),
  assignments: many(assignments),
}));

export const subcontractsRelations = relations(subcontracts, ({ one, many }) => ({
  job: one(jobs, { fields: [subcontracts.jobId], references: [jobs.id] }),
  subcontractor: one(subcontractors, { fields: [subcontracts.subcontractorId], references: [subcontractors.id] }),
  payments: many(costs),
}));

export const assignmentsRelations = relations(assignments, ({ one }) => ({
  job: one(jobs, { fields: [assignments.jobId], references: [jobs.id] }),
  crew: one(crews, { fields: [assignments.crewId], references: [crews.id] }),
  worker: one(workers, { fields: [assignments.workerId], references: [workers.id] }),
  subcontractor: one(subcontractors, { fields: [assignments.subcontractorId], references: [subcontractors.id] }),
}));

export const costsRelations = relations(costs, ({ one }) => ({
  job: one(jobs, { fields: [costs.jobId], references: [jobs.id] }),
  subcontract: one(subcontracts, { fields: [costs.subcontractId], references: [subcontracts.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  job: one(jobs, { fields: [payments.jobId], references: [jobs.id] }),
}));

export const jobEventsRelations = relations(jobEvents, ({ one }) => ({
  job: one(jobs, { fields: [jobEvents.jobId], references: [jobs.id] }),
}));

/** Zapytania o szkic wyceny AI: do limitu na dobę dla firmy i dla całego serwisu (koszt płaci właściciel klucza API). */
export const aiRequests = sqliteTable(
  "ai_requests",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    photos: integer("photos").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("ai_requests_company_created_idx").on(t.companyId, t.createdAt), index("ai_requests_created_idx").on(t.createdAt)],
);

/**
 * Nieudane logowania z ostatnich 15 minut: blokada zgadywania haseł. Bez samego adresu e-mail i IP:
 * kolumny email i ip trzymają ich skrót HMAC z kluczem spoza bazy (server/limits.ts). Starsze wpisy są usuwane.
 */
export const loginAttempts = sqliteTable(
  "login_attempts",
  {
    id: text("id").primaryKey(),
    emailHash: text("email").notNull(),
    ipHash: text("ip"),
    createdAt: createdAt(),
  },
  (t) => [index("login_attempts_email_idx").on(t.emailHash, t.createdAt), index("login_attempts_ip_idx").on(t.ipHash, t.createdAt)],
);
