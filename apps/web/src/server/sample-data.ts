import "server-only";
import { getDb } from "@/db";
import {
  assignments,
  changeOrders,
  clients,
  companies,
  costs,
  crews,
  jobEvents,
  jobs,
  payments,
  priceItems,
  quoteLines,
  quotes,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { addDays, isoInPoland } from "@/lib/dates";
import type { Unit } from "@/lib/labels";
import { newId, newPublicToken } from "./ids";

/** Przykładowe stawki netto do katalogu. Do zmiany przez firmę. */
export const STARTER_PRICE_LIST: { name: string; unit: Unit; priceCents: number }[] = [
  { name: "Malowanie ścian, 2 warstwy", unit: "m2", priceCents: 2400 },
  { name: "Malowanie sufitów, 2 warstwy", unit: "m2", priceCents: 2800 },
  { name: "Gruntowanie", unit: "m2", priceCents: 400 },
  { name: "Gładź gipsowa na ścianach", unit: "m2", priceCents: 4500 },
  { name: "Szpachlowanie ubytków", unit: "m2", priceCents: 1200 },
  { name: "Układanie płytek ściennych", unit: "m2", priceCents: 13000 },
  { name: "Układanie płytek podłogowych", unit: "m2", priceCents: 12000 },
  { name: "Fugowanie", unit: "m2", priceCents: 1500 },
  { name: "Panele podłogowe z montażem", unit: "m2", priceCents: 3500 },
  { name: "Montaż listew przypodłogowych", unit: "mb", priceCents: 1800 },
  { name: "Zabezpieczenie podłóg i mebli, sprzątanie", unit: "ryczalt", priceCents: 35000 },
  { name: "Wywóz gruzu", unit: "kpl", priceCents: 45000 },
  { name: "Montaż klimatyzatora split", unit: "szt", priceCents: 120000 },
  { name: "Czyszczenie kostki brukowej", unit: "m2", priceCents: 900 },
];

export async function addStarterPriceList(companyId: string) {
  const db = await getDb();
  await db.insert(priceItems).values(STARTER_PRICE_LIST.map((item) => ({ id: newId(), companyId, ...item })));
}

type Line = { name: string; unit: Unit; qty: number; price: number };

/**
 * Wypełnia firmę przykładowymi danymi: ekipy, klienci, zlecenia w różnych etapach.
 * Terminy liczone od dzisiaj, żeby pulpit i kalendarz od razu coś pokazywały.
 */
export async function addSampleData(companyId: string, today: Date = new Date()) {
  const db = await getDb();
  // Dzisiejsza data w Polsce, a nie w strefie serwera (na hostingu często UTC).
  const base = isoInPoland(today);
  const day = (offset: number) => addDays(base, offset);
  const ago = (days: number) => new Date(today.getTime() - days * 86_400_000);

  const crewIds = { e1: newId(), e2: newId(), kamil: newId() };
  await db.insert(crews).values([
    { id: crewIds.e1, companyId, name: "Ekipa 1", members: "Marek, Tomasz" },
    { id: crewIds.e2, companyId, name: "Ekipa 2", members: "Oleh, Paweł, Wiktor" },
    { id: crewIds.kamil, companyId, name: "Kamil", members: "Kamil, montaż klimatyzacji" },
  ]);

  const clientRows = [
    { key: "nowak", name: "Anna Nowak", phone: "600 000 001", email: "anna.nowak@example.com", address: "ul. Klonowa 7/12, Wrocław" },
    { key: "zielinski", name: "Piotr Zieliński", phone: "600 000 002", email: null, address: "ul. Polna 12, Wrocław" },
    { key: "wojcik", name: "Katarzyna Wójcik", phone: "600 000 003", email: "k.wojcik@example.com", address: "ul. Leśna 3, Wrocław" },
    { key: "wspolnota", name: "Wspólnota Mieszkaniowa Długa 20", phone: "71 000 00 20", email: "zarzad@example.com", address: "ul. Długa 20, Wrocław" },
    { key: "biuro", name: "Biuro przy Rynku 5", phone: "71 000 00 05", email: "biuro@example.com", address: "Rynek 5, Wrocław" },
    { key: "kowalski", name: "Jan Kowalski", phone: "600 000 006", email: null, address: "ul. Sadowa 2, Oława" },
  ];
  const clientIds: Record<string, string> = {};
  await db.insert(clients).values(
    clientRows.map(({ key, ...row }) => {
      clientIds[key] = newId();
      return { id: clientIds[key], companyId, ...row, notes: "Dane przykładowe." };
    }),
  );

  const [{ nextOfferNumber }] = await db
    .select({ nextOfferNumber: companies.nextOfferNumber })
    .from(companies)
    .where(eq(companies.id, companyId));
  let offerNumber = nextOfferNumber;

  async function addJob(job: {
    client: string;
    title: string;
    address: string;
    status: "new" | "quoted" | "accepted" | "in_progress" | "done" | "settled";
    propertyType?: "flat" | "house" | "commercial" | "other";
    usableArea?: number;
    vatRate?: "8" | "23";
    quoteStatus?: "draft" | "sent" | "accepted";
    lines?: Line[];
    terms?: string;
    depositCents?: number;
    events?: { message: string; daysAgo: number; client?: boolean }[];
  }) {
    const jobId = newId();
    await db.insert(jobs).values({
      id: jobId,
      companyId,
      clientId: clientIds[job.client],
      title: job.title,
      address: job.address,
      status: job.status,
      propertyType: job.propertyType ?? "flat",
      usableArea: job.usableArea ?? null,
      clientToken: newPublicToken(),
      createdAt: ago(12),
    });
    if (job.lines) {
      const quoteId = newId();
      const accepted = job.quoteStatus === "accepted";
      await db.insert(quotes).values({
        id: quoteId,
        companyId,
        jobId,
        number: offerNumber++,
        vatRate: job.vatRate ?? "8",
        status: job.quoteStatus ?? "draft",
        terms: job.terms ?? null,
        depositCents: job.depositCents ?? null,
        sentAt: job.quoteStatus && job.quoteStatus !== "draft" ? ago(6) : null,
        decidedAt: accepted ? ago(4) : null,
        decidedName: accepted ? clientRows.find((c) => c.key === job.client)?.name : null,
        decidedIp: accepted ? "przykład" : null,
        earlyStartRequested: accepted,
      });
      await db.insert(quoteLines).values(
        job.lines.map((line, position) => ({
          id: newId(),
          quoteId,
          position,
          name: line.name,
          unit: line.unit,
          quantityMilli: Math.round(line.qty * 1000),
          unitPriceCents: Math.round(line.price * 100),
        })),
      );
    }
    if (job.events?.length) {
      await db.insert(jobEvents).values(
        job.events.map((event) => ({
          id: newId(),
          companyId,
          jobId,
          message: event.message,
          visibleToClient: event.client ?? false,
          createdAt: ago(event.daysAgo),
        })),
      );
    }
    return jobId;
  }

  // 1. Oferta wysłana, czeka na klienta.
  await addJob({
    client: "nowak",
    title: "Malowanie mieszkania",
    address: "ul. Klonowa 7/12, Wrocław",
    status: "quoted",
    usableArea: 62,
    quoteStatus: "sent",
    lines: [
      { name: "Malowanie ścian, 2 warstwy", unit: "m2", qty: 148, price: 24 },
      { name: "Malowanie sufitów, 2 warstwy", unit: "m2", qty: 56, price: 28 },
      { name: "Zabezpieczenie podłóg i mebli, sprzątanie", unit: "ryczalt", qty: 1, price: 350 },
    ],
    terms: "Materiały po stronie wykonawcy, wliczone w cenę. Prace trwają ok. 4 dni robocze.",
    depositCents: 150000,
    events: [
      { message: "Utworzono zlecenie.", daysAgo: 7 },
      { message: "Oferta wysłana do klienta.", daysAgo: 6, client: true },
    ],
  });

  // 2. W realizacji, z pracą dodatkową czekającą na potwierdzenie.
  const bathroom = await addJob({
    client: "zielinski",
    title: "Łazienka: płytki",
    address: "ul. Polna 12, Wrocław",
    status: "in_progress",
    usableArea: 54,
    quoteStatus: "accepted",
    lines: [
      { name: "Układanie płytek ściennych", unit: "m2", qty: 24, price: 130 },
      { name: "Układanie płytek podłogowych", unit: "m2", qty: 6, price: 120 },
      { name: "Fugowanie", unit: "m2", qty: 30, price: 15 },
      { name: "Wywóz gruzu", unit: "kpl", qty: 1, price: 450 },
    ],
    terms: "Płytki i klej kupuje klient. Wykonawca dostarcza fugę i silikon.",
    depositCents: 200000,
    events: [
      { message: "Oferta wysłana do klienta.", daysAgo: 10, client: true },
      { message: "Oferta zaakceptowana przez klienta.", daysAgo: 8, client: true },
      { message: "Wpłacono zaliczkę 2 000,00 zł.", daysAgo: 7 },
    ],
  });
  await db.insert(changeOrders).values([
    {
      id: newId(),
      companyId,
      jobId: bathroom,
      title: "Przesunięcie punktu wody pod umywalką",
      description: "Skucie płytek, przesunięcie podejścia o 30 cm, ponowne zatarcie.",
      amountCents: 38000,
      status: "sent",
      sentAt: ago(1),
    },
    {
      id: newId(),
      companyId,
      jobId: bathroom,
      title: "Dodatkowa półka we wnęce",
      description: "Półka z płytek 60 cm.",
      amountCents: 15000,
      status: "accepted",
      sentAt: ago(3),
      decidedAt: ago(3),
      decidedName: "Piotr Zieliński",
      decidedIp: "przykład",
    },
  ]);
  await db.insert(assignments).values({ id: newId(), companyId, jobId: bathroom, crewId: crewIds.e2, startDate: day(-2), endDate: day(2) });
  await db.insert(payments).values({ id: newId(), companyId, jobId: bathroom, kind: "zaliczka", method: "przelew", amountCents: 200000, paidOn: day(-7) });
  await db.insert(costs).values([
    { id: newId(), companyId, jobId: bathroom, name: "Fuga i silikon", category: "materialy", amountCents: 34000, incurredOn: day(-1) },
    { id: newId(), companyId, jobId: bathroom, name: "Dniówki Ekipy 2", category: "robocizna", amountCents: 315000, incurredOn: day(0) },
  ]);

  // 3. Zaakceptowane i zaplanowane na ten tydzień.
  const walls = await addJob({
    client: "wojcik",
    title: "Gładzie i malowanie",
    address: "ul. Leśna 3, Wrocław",
    status: "accepted",
    usableArea: 48,
    quoteStatus: "accepted",
    lines: [
      { name: "Gładź gipsowa na ścianach", unit: "m2", qty: 96, price: 45 },
      { name: "Malowanie ścian, 2 warstwy", unit: "m2", qty: 96, price: 24 },
      { name: "Zabezpieczenie podłóg i mebli, sprzątanie", unit: "ryczalt", qty: 1, price: 350 },
    ],
    depositCents: 100000,
    events: [{ message: "Oferta zaakceptowana przez klienta.", daysAgo: 4, client: true }],
  });
  await db.insert(assignments).values({ id: newId(), companyId, jobId: walls, crewId: crewIds.e1, startDate: day(0), endDate: day(3) });
  await db.insert(payments).values({ id: newId(), companyId, jobId: walls, kind: "zadatek", method: "blik", amountCents: 100000, paidOn: day(-3) });

  // 4. Klatka schodowa we wspólnocie, przyszły tydzień.
  const stairs = await addJob({
    client: "wspolnota",
    title: "Malowanie klatki schodowej",
    address: "ul. Długa 20, Wrocław",
    status: "accepted",
    propertyType: "other",
    quoteStatus: "accepted",
    lines: [
      { name: "Malowanie ścian, 2 warstwy", unit: "m2", qty: 210, price: 26 },
      { name: "Szpachlowanie ubytków", unit: "m2", qty: 40, price: 12 },
    ],
  });
  await db.insert(assignments).values({ id: newId(), companyId, jobId: stairs, crewId: crewIds.e1, startDate: day(6), endDate: day(7) });

  // 5. Zakończone, czeka na dopłatę.
  const aircon = await addJob({
    client: "biuro",
    title: "Montaż klimatyzacji",
    address: "Rynek 5, Wrocław",
    status: "done",
    propertyType: "commercial",
    vatRate: "23",
    quoteStatus: "accepted",
    lines: [
      { name: "Montaż klimatyzatora split", unit: "szt", qty: 2, price: 1200 },
      { name: "Instalacja chłodnicza, dodatkowy metr", unit: "mb", qty: 6, price: 90 },
    ],
  });
  await db.insert(assignments).values({ id: newId(), companyId, jobId: aircon, crewId: crewIds.kamil, startDate: day(-3), endDate: day(-3) });
  await db.insert(payments).values({ id: newId(), companyId, jobId: aircon, kind: "zaliczka", method: "przelew", amountCents: 150000, paidOn: day(-10) });
  await db.insert(costs).values({ id: newId(), companyId, jobId: aircon, name: "Rury, izolacja, wsporniki", category: "materialy", amountCents: 41000, incurredOn: day(-4) });

  // 6. Nowe zapytanie bez wyceny.
  await addJob({
    client: "kowalski",
    title: "Czyszczenie kostki brukowej",
    address: "ul. Sadowa 2, Oława",
    status: "new",
    propertyType: "house",
    events: [{ message: "Klient prosi o wycenę ok. 120 m² podjazdu.", daysAgo: 1 }],
  });

  await db.update(companies).set({ nextOfferNumber: offerNumber }).where(eq(companies.id, companyId));
}
