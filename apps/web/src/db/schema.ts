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

export const companies = sqliteTable("companies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nip: text("nip"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  nextOfferNumber: integer("next_offer_number").notNull().default(1),
  createdAt: createdAt(),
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
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_unique").on(t.email), index("users_company_idx").on(t.companyId)],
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
    decidedAt: integer("decided_at", { mode: "timestamp_ms" }),
    decidedName: text("decided_name"),
    decidedIp: text("decided_ip"),
    createdAt: createdAt(),
  },
  (t) => [index("change_orders_job_idx").on(t.jobId), index("change_orders_company_idx").on(t.companyId)],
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
    crewId: text("crew_id")
      .notNull()
      .references(() => crews.id, { onDelete: "cascade" }),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [
    index("assignments_company_dates_idx").on(t.companyId, t.startDate),
    index("assignments_job_idx").on(t.jobId),
    index("assignments_crew_idx").on(t.crewId),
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
    createdAt: createdAt(),
  },
  (t) => [index("costs_job_idx").on(t.jobId)],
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
  changeOrders: many(changeOrders),
  assignments: many(assignments),
  costs: many(costs),
  payments: many(payments),
  events: many(jobEvents),
}));

export const quotesRelations = relations(quotes, ({ one, many }) => ({
  job: one(jobs, { fields: [quotes.jobId], references: [jobs.id] }),
  lines: many(quoteLines),
}));

export const quoteLinesRelations = relations(quoteLines, ({ one }) => ({
  quote: one(quotes, { fields: [quoteLines.quoteId], references: [quotes.id] }),
}));

export const changeOrdersRelations = relations(changeOrders, ({ one }) => ({
  job: one(jobs, { fields: [changeOrders.jobId], references: [jobs.id] }),
}));

export const crewsRelations = relations(crews, ({ many }) => ({
  assignments: many(assignments),
}));

export const assignmentsRelations = relations(assignments, ({ one }) => ({
  job: one(jobs, { fields: [assignments.jobId], references: [jobs.id] }),
  crew: one(crews, { fields: [assignments.crewId], references: [crews.id] }),
}));

export const costsRelations = relations(costs, ({ one }) => ({
  job: one(jobs, { fields: [costs.jobId], references: [jobs.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  job: one(jobs, { fields: [payments.jobId], references: [jobs.id] }),
}));

export const jobEventsRelations = relations(jobEvents, ({ one }) => ({
  job: one(jobs, { fields: [jobEvents.jobId], references: [jobs.id] }),
}));
