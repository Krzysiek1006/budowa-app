import "server-only";
import { getDb } from "@/db";
import {
  assignments,
  changeOrders,
  clients,
  companies,
  costs,
  crews,
  handovers,
  jobEvents,
  jobs,
  payments,
  priceItems,
  quoteLines,
  quotes,
  quoteTemplateLines,
  quoteTemplates,
  subcontractors,
  subcontracts,
  timeEntries,
  workerPayments,
  workers,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { addDays, eachDay, isoInPoland, isWeekend, polishHoliday, type ISODate } from "@/lib/dates";
import type { Unit } from "@/lib/labels";
import { addMonths, earningsCents, monthOf, monthRange } from "@/lib/payroll";
import type { Plan } from "@/lib/plans";
import { STARTER_PRICE_LIST, starterTemplates } from "@/lib/starter-data";
import { newId, newPublicToken } from "./ids";

/** Przykładowe stawki i szablony wycen dla nowej firmy. */
export async function addStarterCatalog(companyId: string) {
  const db = await getDb();
  await db.insert(priceItems).values(STARTER_PRICE_LIST.map((item) => ({ id: newId(), companyId, ...item })));
  await addStarterTemplates(companyId);
}

export async function addStarterTemplates(companyId: string) {
  const db = await getDb();
  const templates = starterTemplates().map((template) => ({ id: newId(), ...template }));
  await db.insert(quoteTemplates).values(templates.map(({ id, name }) => ({ id, companyId, name })));
  await db.insert(quoteTemplateLines).values(
    templates.flatMap((template) => template.lines.map((line, position) => ({ id: newId(), templateId: template.id, position, ...line }))),
  );
}

type Line = { name: string; unit: Unit; qty: number; price: number };

type Who = { crewId?: string; workerId?: string; subcontractorId?: string };

/**
 * Wypełnia firmę przykładowymi danymi: klienci i zlecenia w różnych etapach, a zależnie od pakietu
 * pracownicy z godzinami i zaliczkami, ekipy i podwykonawcy.
 * Terminy liczone od dzisiaj, żeby pulpit i kalendarz od razu coś pokazywały.
 */
export async function addSampleData(companyId: string, plan: Plan = "firma", today: Date = new Date()) {
  const db = await getDb();
  // Dzisiejsza data w Polsce, a nie w strefie serwera (na hostingu często UTC).
  const base = isoInPoland(today);
  const day = (offset: number) => addDays(base, offset);
  const ago = (days: number) => new Date(today.getTime() - days * 86_400_000);

  // ---------- Ludzie: ekipy, pracownicy, podwykonawcy ----------
  const crewIds = { e1: newId(), e2: newId() };
  if (plan === "firma") {
    await db.insert(crews).values([
      { id: crewIds.e1, companyId, name: "Ekipa 1", members: "Malowanie i gładzie", phone: "600 100 001" },
      { id: crewIds.e2, companyId, name: "Ekipa 2", members: "Łazienki i płytki", phone: "600 100 002" },
    ]);
  }
  const workerIds = { marek: newId(), tomasz: newId(), oleh: newId(), pawel: newId(), wiktor: newId(), kamil: newId() };
  const workerRows = [
    { id: workerIds.marek, name: "Marek Lis", trade: "malarz, brygadzista", rate: 4000, crew: crewIds.e1 },
    { id: workerIds.tomasz, name: "Tomasz Bąk", trade: "pomocnik", rate: 2800, crew: crewIds.e1 },
    { id: workerIds.oleh, name: "Oleh Kowal", trade: "glazurnik, brygadzista", rate: 4200, crew: crewIds.e2 },
    { id: workerIds.pawel, name: "Paweł Sowa", trade: "glazurnik", rate: 3800, crew: crewIds.e2 },
    ...(plan === "firma" ? [{ id: workerIds.wiktor, name: "Wiktor Hryn", trade: "pomocnik", rate: 2700, crew: crewIds.e2 }] : []),
    ...(plan === "zespol" ? [{ id: workerIds.kamil, name: "Kamil Wróbel", trade: "montaż klimatyzacji", rate: 4500, crew: null }] : []),
  ];
  if (plan !== "solo") {
    await db.insert(workers).values(
      workerRows.map((worker) => ({
        id: worker.id,
        companyId,
        name: worker.name,
        trade: worker.trade,
        hourlyRateCents: worker.rate,
        crewId: plan === "firma" ? worker.crew : null,
      })),
    );
  }
  const subIds = { klima: newId(), elektro: newId() };
  if (plan === "firma") {
    await db.insert(subcontractors).values([
      { id: subIds.klima, companyId, name: "Klima-Serwis Kamil Wróbel", trade: "klimatyzacja", phone: "600 200 001", notes: "Dane przykładowe." },
      { id: subIds.elektro, companyId, name: "Elektro-Max", trade: "elektryka", phone: "600 200 002", email: "biuro@example.com", notes: "Dane przykładowe." },
    ]);
  }

  /** Termin prac: w pakiecie Solo sam właściciel, w pozostałych podane osoby. */
  async function schedule(jobId: string, start: ISODate, end: ISODate, who: { firma: Who[]; zespol: Who[] }) {
    const list: Who[] = plan === "solo" ? [{}] : who[plan];
    if (!list.length) return;
    await db.insert(assignments).values(
      list.map((person) => ({
        id: newId(),
        companyId,
        jobId,
        crewId: person.crewId ?? null,
        workerId: person.workerId ?? null,
        subcontractorId: person.subcontractorId ?? null,
        startDate: start,
        endDate: end,
      })),
    );
  }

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
  await schedule(bathroom, day(-2), day(2), {
    firma: [{ crewId: crewIds.e2 }],
    zespol: [{ workerId: workerIds.oleh }, { workerId: workerIds.pawel }],
  });
  await db.insert(payments).values({ id: newId(), companyId, jobId: bathroom, kind: "zaliczka", method: "przelew", amountCents: 200000, paidOn: day(-7) });
  await db.insert(costs).values({ id: newId(), companyId, jobId: bathroom, name: "Fuga i silikon", category: "materialy", amountCents: 34000, incurredOn: day(-1) });
  if (plan === "solo") {
    await db.insert(costs).values({ id: newId(), companyId, jobId: bathroom, name: "Pomocnik na 2 dni", category: "robocizna", amountCents: 60000, incurredOn: day(0) });
  }
  if (plan === "firma") {
    await db.insert(subcontracts).values({
      id: newId(),
      companyId,
      jobId: bathroom,
      subcontractorId: subIds.elektro,
      scope: "Podłączenie oświetlenia i gniazd",
      amountCents: 90000,
    });
    await schedule(bathroom, day(1), day(1), { firma: [{ subcontractorId: subIds.elektro }], zespol: [] });
  }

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
  await schedule(walls, plan === "solo" ? day(3) : day(0), plan === "solo" ? day(6) : day(3), {
    firma: [{ crewId: crewIds.e1 }],
    zespol: [{ workerId: workerIds.marek }, { workerId: workerIds.tomasz }],
  });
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
  await schedule(stairs, plan === "solo" ? day(7) : day(6), plan === "solo" ? day(8) : day(7), {
    firma: [{ crewId: crewIds.e1 }],
    zespol: [{ workerId: workerIds.marek }],
  });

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
  await schedule(aircon, day(-3), day(-3), {
    firma: [{ subcontractorId: subIds.klima }],
    zespol: [{ workerId: workerIds.kamil }],
  });
  await db.insert(payments).values({ id: newId(), companyId, jobId: aircon, kind: "zaliczka", method: "przelew", amountCents: 150000, paidOn: day(-10) });
  // Odbiór potwierdzony przez klienta online w dniu montażu.
  const handedOver = ago(3);
  const handoverSent = new Date(handedOver.getTime() - 2 * 3_600_000);
  await db.insert(handovers).values({
    id: newId(),
    companyId,
    jobId: aircon,
    handoverDate: day(-3),
    notes: "Klimatyzatory uruchomione i sprawdzone. Pierwszy przegląd za 12 miesięcy.",
    status: "accepted",
    sentAt: handoverSent,
    decidedAt: handedOver,
    decidedName: "Ewa Kamińska",
    decidedIp: "przykład",
    updatedAt: handoverSent,
  });
  await db.insert(jobEvents).values([
    {
      id: newId(),
      companyId,
      jobId: aircon,
      message: "Protokół odbioru udostępniony klientowi do potwierdzenia.",
      visibleToClient: true,
      createdAt: handoverSent,
    },
    { id: newId(), companyId, jobId: aircon, message: "Odbiór prac potwierdzony przez: Ewa Kamińska.", visibleToClient: true, createdAt: handedOver },
  ]);
  await db.insert(costs).values({ id: newId(), companyId, jobId: aircon, name: "Rury, izolacja, wsporniki", category: "materialy", amountCents: 41000, incurredOn: day(-4) });
  if (plan === "firma") {
    const subcontractId = newId();
    await db.insert(subcontracts).values({
      id: subcontractId,
      companyId,
      jobId: aircon,
      subcontractorId: subIds.klima,
      scope: "Montaż i uruchomienie 2 klimatyzatorów",
      amountCents: 160000,
    });
    await db.insert(costs).values({
      id: newId(),
      companyId,
      jobId: aircon,
      name: "Klima-Serwis Kamil Wróbel: montaż i uruchomienie 2 klimatyzatorów",
      category: "podwykonawca",
      amountCents: 80000,
      incurredOn: day(-3),
      subcontractId,
    });
  }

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

  if (plan === "solo") return;

  // ---------- Godziny: cały poprzedni miesiąc i bieżący do dziś ----------
  // Dzięki temu lista płac ma dane także na początku miesiąca, kiedy wypłaca się pensje za poprzedni.
  const month = monthOf(base);
  const previousMonth = addMonths(month, -1);
  const isWorkday = (date: ISODate) => !isWeekend(date) && !polishHoliday(date);
  const previousWorkdays = eachDay(monthRange(previousMonth).start, monthRange(previousMonth).end).filter(isWorkday);
  const workdays = eachDay(`${month}-01`, base).filter(isWorkday);
  const inRange = (date: ISODate, start: ISODate, end: ISODate) => date >= start && date <= end;
  const crewTwo = [workerIds.oleh, workerIds.pawel, workerIds.wiktor];
  const crewOne = [workerIds.marek, workerIds.tomasz];
  const entries: (typeof timeEntries.$inferInsert)[] = [];
  for (const worker of workerRows) {
    for (const date of [...previousWorkdays, ...workdays]) {
      let jobId: string | null = null;
      if (crewTwo.includes(worker.id) && inRange(date, day(-2), day(2))) jobId = bathroom;
      if (crewOne.includes(worker.id) && inRange(date, day(0), day(3))) jobId = walls;
      if (worker.id === workerIds.kamil) {
        // Kamil przychodzi tylko na montaż klimatyzacji.
        if (date !== day(-3)) continue;
        jobId = aircon;
      }
      entries.push({
        id: newId(),
        companyId,
        workerId: worker.id,
        jobId,
        workDate: date,
        // W piątki krócej.
        minutes: new Date(`${date}T12:00:00`).getDay() === 5 ? 420 : 480,
        hourlyRateCents: worker.rate,
        note: jobId ? null : "Wcześniejsze zlecenia",
      });
    }
  }
  if (entries.length) await db.insert(timeEntries).values(entries);

  // ---------- Zaliczki i wypłaty ----------
  // Zaliczki około 10. dnia roboczego miesiąca. Wtedy też wypłata reszty za poprzedni miesiąc;
  // wcześniej poprzedni miesiąc czeka na wypłatę i pulpit pokazuje, ile zostało.
  const advanceAmounts = [
    { workerId: workerIds.marek, amountCents: 150000 },
    { workerId: workerIds.oleh, amountCents: 100000 },
    { workerId: workerIds.pawel, amountCents: 80000 },
  ];
  const advances = (forMonth: string, paidOn: ISODate) =>
    advanceAmounts.map((advance) => ({ id: newId(), companyId, kind: "zaliczka" as const, month: forMonth, paidOn, ...advance }));
  const paymentRows: (typeof workerPayments.$inferInsert)[] = advances(previousMonth, previousWorkdays[9]);
  const payday = workdays[9];
  if (payday) {
    paymentRows.push(...advances(month, payday));
    for (const worker of workerRows) {
      const earned = earningsCents(entries.filter((entry) => entry.workerId === worker.id && entry.workDate.startsWith(previousMonth)));
      const advanced = advanceAmounts.find((advance) => advance.workerId === worker.id)?.amountCents ?? 0;
      if (earned > advanced) {
        paymentRows.push({
          id: newId(),
          companyId,
          workerId: worker.id,
          kind: "wyplata",
          month: previousMonth,
          amountCents: earned - advanced,
          paidOn: payday,
        });
      }
    }
  }
  await db.insert(workerPayments).values(paymentRows);
}
