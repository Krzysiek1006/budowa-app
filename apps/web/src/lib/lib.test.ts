import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  easterSunday,
  eachDay,
  formatDateRange,
  formatDayShort,
  isISODate,
  mondayOf,
  polishHoliday,
  rangesOverlap,
  workingDays,
} from "./dates.ts";
import { buildQuoteRequestText, exampleDraft, normalizeDraft } from "./ai-quote.ts";
import { defectList, handoverScope } from "./handover.ts";
import { jobDeletionSummary } from "./job-deletion.ts";
import { jobFinancials } from "./job-math.ts";
import { plural } from "./labels.ts";
import { excelAmount, excelHours, toCsv } from "./csv.ts";
import { normalizeNip } from "./nip.ts";
import { payrollCsv } from "./payroll-export.ts";
import { addMonths, earningsCents, formatHours, formatMonth, monthRange, parseHoursToMinutes, summarizeMonth } from "./payroll.ts";
import { planFeatureList, planFeatures } from "./plans.ts";
import { daysSinceContact, reminderMessage, reminderSubject, REMIND_AFTER_DAYS } from "./reminders.ts";
import { STARTER_PRICE_LIST, starterTemplates } from "./starter-data.ts";
import { assignmentsForWorker, earliestWorkDate, workDateAllowed } from "./worker-app.ts";
import {
  amountInputValue,
  formatPLN,
  formatQuantity,
  lineNetCents,
  parseMoneyToCents,
  parseQuantityToMilli,
  quantityInputValue,
  quoteTotals,
  totalsFromNet,
  formatCompact,
  niceCeiling,
} from "./money.ts";

const NBSP = " ";

test("pozycja wyceny: ilość w tysięcznych razy cena w groszach", () => {
  assert.equal(lineNetCents(148_000, 2400), 355_200);
  assert.equal(lineNetCents(12_500, 1999), 24_988); // 12,5 × 19,99 = 249,875 → 249,88
  assert.equal(lineNetCents(1_000, 35_000), 35_000);
});

test("sumy wyceny z VAT 8%, 23% i zwolnieniem", () => {
  const lines = [
    { quantityMilli: 148_000, unitPriceCents: 2400 },
    { quantityMilli: 56_000, unitPriceCents: 2800 },
    { quantityMilli: 1_000, unitPriceCents: 35_000 },
  ];
  assert.deepEqual(quoteTotals(lines, "8"), { netCents: 547_000, vatCents: 43_760, grossCents: 590_760 });
  assert.deepEqual(totalsFromNet(100_000, "23"), { netCents: 100_000, vatCents: 23_000, grossCents: 123_000 });
  assert.deepEqual(totalsFromNet(100_000, "zw"), { netCents: 100_000, vatCents: 0, grossCents: 100_000 });
});

test("formatowanie kwot i ilości", () => {
  assert.equal(formatPLN(590_760), `5${NBSP}907,60${NBSP}zł`);
  assert.equal(formatPLN(-5), `−0,05${NBSP}zł`);
  assert.equal(formatQuantity(148_000), "148");
  assert.equal(formatQuantity(12_500), "12,5");
  assert.equal(formatQuantity(1_234_567), `1${NBSP}234,567`);
  assert.equal(quantityInputValue(1_234_500), "1234,5");
  assert.equal(amountInputValue(150_000), "1500");
  assert.equal(amountInputValue(590_760), "5907,60");
});

test("wpisy użytkownika z przecinkiem, kropką i spacjami", () => {
  assert.equal(parseMoneyToCents("1 234,56"), 123_456);
  assert.equal(parseMoneyToCents("24"), 2_400);
  assert.equal(parseMoneyToCents("24,5"), 2_450);
  assert.equal(parseMoneyToCents("24,555"), null);
  assert.equal(parseMoneyToCents("-5"), null);
  assert.equal(parseMoneyToCents("abc"), null);
  assert.equal(parseQuantityToMilli("12,5"), 12_500);
  assert.equal(parseQuantityToMilli("0,125"), 125);
  assert.equal(parseQuantityToMilli("1.5"), 1_500);
  assert.equal(parseQuantityToMilli(""), null);
});

test("daty: poniedziałek tygodnia, dodawanie dni, poprawność", () => {
  assert.equal(mondayOf("2026-10-30"), "2026-10-26");
  assert.equal(mondayOf("2026-11-01"), "2026-10-26");
  assert.equal(mondayOf("2026-11-02"), "2026-11-02");
  assert.equal(addDays("2026-10-30", 3), "2026-11-02");
  assert.equal(addDays("2026-03-28", 2), "2026-03-30"); // zmiana czasu
  assert.deepEqual(eachDay("2026-10-30", "2026-11-02"), ["2026-10-30", "2026-10-31", "2026-11-01", "2026-11-02"]);
  assert.equal(isISODate("2026-02-30"), false);
  assert.equal(isISODate("2026-11-04"), true);
  assert.equal(rangesOverlap("2026-11-02", "2026-11-04", "2026-11-04", "2026-11-06"), true);
  assert.equal(rangesOverlap("2026-11-02", "2026-11-03", "2026-11-04", "2026-11-06"), false);
});

test("polskie święta i dni robocze", () => {
  assert.equal(easterSunday(2026), "2026-04-05");
  assert.equal(easterSunday(2027), "2027-03-28");
  assert.equal(polishHoliday("2026-11-11"), "Święto Niepodległości");
  assert.equal(polishHoliday("2026-04-06"), "Poniedziałek Wielkanocny");
  assert.equal(polishHoliday("2026-06-04"), "Boże Ciało");
  assert.equal(polishHoliday("2026-12-24"), "Wigilia");
  assert.equal(polishHoliday("2024-12-24"), null);
  assert.equal(workingDays("2026-11-09", "2026-11-13"), 4);
  assert.equal(workingDays("2026-11-13", "2026-11-09"), 0);
});

test("formatowanie dat po polsku", () => {
  assert.equal(formatDayShort("2026-11-04"), "śr. 4.11");
  assert.equal(formatDateRange("2026-11-04", "2026-11-09"), "4–9 listopada 2026");
  assert.equal(formatDateRange("2026-10-30", "2026-11-02"), "30 października – 2 listopada 2026");
  assert.equal(formatDateRange("2026-11-04", "2026-11-04"), "4 listopada 2026");
});

test("rozliczenie: oferta, prace dodatkowe, wpłaty i koszty", () => {
  const f = jobFinancials({
    quote: {
      vatRate: "8",
      status: "accepted",
      lines: [
        { quantityMilli: 148_000, unitPriceCents: 2400 },
        { quantityMilli: 56_000, unitPriceCents: 2800 },
        { quantityMilli: 1_000, unitPriceCents: 35_000 },
      ],
    },
    changeOrders: [
      { amountCents: 25_000, status: "accepted" },
      { amountCents: 40_000, status: "sent" },
      { amountCents: 99_000, status: "rejected" },
    ],
    payments: [{ amountCents: 150_000 }],
    costs: [{ amountCents: 280_000 }, { amountCents: 151_000 }],
  });
  assert.equal(f.quote.grossCents, 590_760);
  assert.equal(f.extrasAccepted.grossCents, 27_000);
  assert.equal(f.extrasPending.grossCents, 43_200);
  assert.equal(f.value.grossCents, 617_760);
  assert.equal(f.value.netCents, 572_000);
  assert.equal(f.paidCents, 150_000);
  assert.equal(f.remainingCents, 467_760);
  assert.equal(f.costsCents, 431_000);
  assert.equal(f.marginCents, 141_000);
  assert.equal(f.marginPercent, 25);
  assert.equal(f.quoteAccepted, true);
});

test("rozliczenie bez wyceny", () => {
  const f = jobFinancials({ quote: null, changeOrders: [], payments: [], costs: [{ amountCents: 1000 }] });
  assert.equal(f.value.grossCents, 0);
  assert.equal(f.marginCents, -1000);
  assert.equal(f.marginPercent, null);
});

test("polska odmiana po liczebniku", () => {
  const jobs = (count: number) => plural(count, "zlecenie", "zlecenia", "zleceń");
  assert.equal(jobs(1), "1 zlecenie");
  assert.equal(jobs(2), "2 zlecenia");
  assert.equal(jobs(4), "4 zlecenia");
  assert.equal(jobs(5), "5 zleceń");
  assert.equal(jobs(12), "12 zleceń");
  assert.equal(jobs(14), "14 zleceń");
  assert.equal(jobs(22), "22 zlecenia");
  assert.equal(jobs(0), "0 zleceń");
});

test("NIP: suma kontrolna, kreski, spacje i prefiks PL", () => {
  assert.equal(normalizeNip("1234563218"), "1234563218");
  assert.equal(normalizeNip("123-456-32-18"), "1234563218");
  assert.equal(normalizeNip("PL 123 456 32 18"), "1234563218");
  assert.equal(normalizeNip("1234563219"), null);
  assert.equal(normalizeNip("123456321"), null);
  assert.equal(normalizeNip("abcdefghij"), null);
});

test("godziny: wpisywanie i wyświetlanie", () => {
  assert.equal(parseHoursToMinutes("8"), 480);
  assert.equal(parseHoursToMinutes("7,5"), 450);
  assert.equal(parseHoursToMinutes("7.25"), 435);
  assert.equal(parseHoursToMinutes("7:30"), 450);
  assert.equal(parseHoursToMinutes("8 h"), 480);
  assert.equal(parseHoursToMinutes("0"), null);
  assert.equal(parseHoursToMinutes("25"), null);
  assert.equal(parseHoursToMinutes("abc"), null);
  assert.equal(formatHours(480), `8${NBSP}h`);
  assert.equal(formatHours(450), `7,5${NBSP}h`);
  assert.equal(formatHours(8550), `142,5${NBSP}h`);
  assert.equal(formatHours(470), `7${NBSP}h 50${NBSP}min`);
});

test("miesiące: przesuwanie, zakres i nazwa", () => {
  assert.equal(addMonths("2026-11", 1), "2026-12");
  assert.equal(addMonths("2026-12", 1), "2027-01");
  assert.equal(addMonths("2026-01", -1), "2025-12");
  assert.deepEqual(monthRange("2026-02"), { start: "2026-02-01", end: "2026-02-28" });
  assert.deepEqual(monthRange("2028-02"), { start: "2028-02-01", end: "2028-02-29" });
  assert.equal(formatMonth("2026-11"), "listopad 2026");
});

test("wypłata pracownika: godziny razy stawka minus zaliczki", () => {
  // 20 dni po 8 h i jeden dzień 7,5 h, stawka 35 zł, zmiana stawki na 40 zł w ostatnim tygodniu.
  const entries = [
    ...Array.from({ length: 15 }, () => ({ minutes: 480, hourlyRateCents: 3500 })),
    ...Array.from({ length: 5 }, () => ({ minutes: 480, hourlyRateCents: 4000 })),
    { minutes: 450, hourlyRateCents: 4000 },
  ];
  const month = summarizeMonth(entries, [
    { kind: "zaliczka", amountCents: 100_000 },
    { kind: "zaliczka", amountCents: 50_000 },
  ]);
  assert.equal(month.minutes, 20 * 480 + 450);
  assert.equal(month.earnedCents, 15 * 8 * 3500 + 5 * 8 * 4000 + 7.5 * 4000);
  assert.equal(month.advancesCents, 150_000);
  assert.equal(month.remainingCents, month.earnedCents - 150_000);

  const settled = summarizeMonth(entries, [
    { kind: "zaliczka", amountCents: 150_000 },
    { kind: "wyplata", amountCents: month.remainingCents },
  ]);
  assert.equal(settled.remainingCents, 0);
  // 20 minut po 35 zł to 11,666… zł: zaokrąglamy raz, na końcu.
  assert.equal(earningsCents([{ minutes: 20, hourlyRateCents: 3500 }, { minutes: 20, hourlyRateCents: 3500 }]), 2333);
});

test("rozliczenie: robocizna i podwykonawcy obniżają wynik", () => {
  const f = jobFinancials({
    quote: { vatRate: "23", status: "accepted", lines: [{ quantityMilli: 1000, unitPriceCents: 1_000_000 }] },
    changeOrders: [],
    payments: [],
    costs: [{ amountCents: 200_000 }, { amountCents: 150_000 }],
    laborCents: 120_000,
    subcontracts: [
      { amountCents: 300_000, paidCents: 150_000 },
      { amountCents: 50_000, paidCents: 80_000 },
    ],
  });
  assert.equal(f.laborCents, 120_000);
  assert.equal(f.subcontractsUnpaidCents, 150_000);
  assert.equal(f.totalCostCents, 350_000 + 120_000 + 150_000);
  assert.equal(f.marginCents, 1_000_000 - 620_000);
  assert.equal(f.marginPercent, 38);
});

test("pakiety: co jest w którym", () => {
  assert.deepEqual(planFeatures("solo"), { workers: false, crews: false, subcontractors: false });
  assert.deepEqual(planFeatures("zespol"), { workers: true, crews: false, subcontractors: false });
  assert.deepEqual(planFeatures("firma"), { workers: true, crews: true, subcontractors: true });
});

test("krótkie kwoty i oś wykresu", () => {
  assert.equal(formatCompact(0), "0");
  assert.equal(formatCompact(80_000), "800");
  assert.equal(formatCompact(450_000), `4,5${NBSP}tys.`);
  assert.equal(formatCompact(1_200_000), `12${NBSP}tys.`);
  assert.equal(formatCompact(123_000_000), `1,2${NBSP}mln`);
  assert.equal(niceCeiling(0), 100_000);
  assert.equal(niceCeiling(430_000), 500_000);
  assert.equal(niceCeiling(1_100_000), 2_000_000);
  assert.equal(niceCeiling(2_400_000), 2_500_000);
});

const CATALOG = [
  { id: "p1", name: "Malowanie ścian, 2 warstwy", unit: "m2" as const, priceCents: 2400 },
  { id: "p2", name: "Gładź gipsowa na ścianach", unit: "m2" as const, priceCents: 4500 },
  { id: "p3", name: "Zabezpieczenie podłóg i mebli, sprzątanie", unit: "ryczalt" as const, priceCents: 35000 },
];

test("wycena AI: ceny i jednostki z katalogu, złe pozycje odpadają", () => {
  const draft = normalizeDraft(
    {
      summary: "  Malowanie salonu i przedpokoju.  ",
      lines: [
        // Model podał inną cenę i jednostkę, ale wskazał pozycję z katalogu: wygrywa katalog.
        { name: "Malowanie ścian w salonie", unit: "mb", quantity: 52.5, unitPriceNet: 30, catalogItemId: "p1", note: "  ze zdjęć, do zmierzenia " },
        { name: "Demontaż listew", unit: "mb", quantity: 18, unitPriceNet: 8.5, catalogItemId: null, note: null },
        { name: "Pozycja z nieznanym id", unit: "szt", quantity: 2, unitPriceNet: 100, catalogItemId: "nie-ma", note: null },
        { name: "Zero", unit: "m2", quantity: 0, unitPriceNet: 10, catalogItemId: null, note: null },
        { name: "Ujemna cena", unit: "m2", quantity: 1, unitPriceNet: -5, catalogItemId: null, note: null },
        { name: "   ", unit: "m2", quantity: 1, unitPriceNet: 5, catalogItemId: null, note: null },
      ],
      assumptions: ["Dwie warstwy farby.", "  "],
      questions: ["Kto kupuje farbę?"],
    },
    CATALOG,
  );
  assert.equal(draft.summary, "Malowanie salonu i przedpokoju.");
  assert.equal(draft.lines.length, 3);
  assert.deepEqual(draft.lines[0], {
    key: "ai-1",
    name: "Malowanie ścian w salonie",
    unit: "m2",
    quantity: "52,5",
    price: "24",
    fromCatalog: true,
    note: "ze zdjęć, do zmierzenia",
  });
  assert.equal(draft.lines[1].price, "8,50");
  assert.equal(draft.lines[1].fromCatalog, false);
  assert.equal(draft.lines[2].fromCatalog, false);
  assert.deepEqual(draft.assumptions, ["Dwie warstwy farby."]);
});

test("wycena AI: notatka nie powtarza, skąd jest cena", () => {
  const line = (note: string | null) => ({ name: "Pozycja", unit: "m2" as const, quantity: 1, unitPriceNet: 10, catalogItemId: null, note });
  const draft = normalizeDraft(
    {
      summary: "",
      lines: [
        line("Cena szacunkowa. Ilość z opisu."),
        line("Ilość z opisu, cena szacunkowa."),
        line("Cena szacunkowa."),
        line("Cena z katalogu podniesiona o 10% za wysokość."),
      ],
      assumptions: [],
      questions: [],
    },
    CATALOG,
  );
  assert.deepEqual(
    draft.lines.map((item) => item.note),
    ["Ilość z opisu.", "Ilość z opisu", null, "Cena z katalogu podniesiona o 10% za wysokość."],
  );
});

test("wycena AI: zapytanie zawiera zlecenie, opis i katalog z id", () => {
  const text = buildQuoteRequestText({
    description: "Pomalować salon 4 x 5 m, wysokość 2,6 m.",
    photoCount: 2,
    catalog: CATALOG,
    job: { title: "Malowanie salonu", propertyType: "flat", usableArea: 48, notes: null },
  });
  assert.match(text, /Zlecenie: Malowanie salonu/);
  assert.match(text, /mieszkanie, powierzchnia użytkowa 48 m²/);
  assert.match(text, /Zdjęcia: 2/);
  assert.match(text, /4 x 5 m/);
  assert.match(text, /id: p1 \| Malowanie ścian, 2 warstwy \| m² \| 24,00/);
});

test("wycena AI: przykład bez klucza dobiera pozycje z katalogu po opisie", () => {
  const draft = exampleDraft(CATALOG, "Gładź i malowanie ścian w dwóch pokojach");
  assert.deepEqual(
    draft.lines.map((line) => line.name),
    ["Malowanie ścian, 2 warstwy", "Gładź gipsowa na ścianach"],
  );
  assert.ok(draft.lines.every((line) => line.fromCatalog));
  assert.match(draft.summary, /bez AI/);
});

test("aplikacja pracownika: okno dni do wpisywania i terminy pracownika", () => {
  assert.equal(earliestWorkDate("2026-11-01"), "2026-10-01");
  assert.equal(workDateAllowed("2026-11-01", "2026-11-01"), true);
  assert.equal(workDateAllowed("2026-11-02", "2026-11-01"), false, "dzień z przyszłości");
  assert.equal(workDateAllowed("2026-10-01", "2026-11-01"), true);
  assert.equal(workDateAllowed("2026-09-30", "2026-11-01"), false, "starsze godziny wpisuje szef");

  const assignments = [
    { id: "jego", workerId: "w1", crewId: null },
    { id: "jego-ekipy", workerId: null, crewId: "c1" },
    { id: "innej-ekipy", workerId: null, crewId: "c2" },
    { id: "szefa", workerId: null, crewId: null },
  ];
  assert.deepEqual(
    assignmentsForWorker(assignments, "w1", "c1").map((assignment) => assignment.id),
    ["jego", "jego-ekipy"],
  );
  assert.deepEqual(
    assignmentsForWorker(assignments, "w1", null).map((assignment) => assignment.id),
    ["jego"],
  );
});

test("szablony startowe: pozycje z katalogu startowego, z ceną i ilością", () => {
  const templates = starterTemplates();
  assert.ok(templates.length >= 3);
  assert.equal(new Set(templates.map((template) => template.name)).size, templates.length, "nazwy bez powtórzeń");
  for (const template of templates) {
    assert.match(template.name, /\(przykład\)$/, "widać, że to przykład");
    assert.ok(template.lines.length > 0);
    for (const line of template.lines) {
      const item = STARTER_PRICE_LIST.find((entry) => entry.name === line.name);
      assert.ok(item, line.name);
      assert.equal(line.unit, item.unit);
      assert.equal(line.unitPriceCents, item.priceCents);
      assert.ok(line.quantityMilli > 0);
    }
  }
  const painting = templates.find((template) => template.name.startsWith("Malowanie mieszkania"));
  assert.equal(plural(painting!.lines.length, "pozycja", "pozycje", "pozycji"), "5 pozycji");
});

test("protokół odbioru: usterki z osobnych linii", () => {
  assert.deepEqual(
    defectList("- Fuga przy wannie\n\n2. Narożnik w przedpokoju\r\n  •Listwa w salonie  \n3.5 m² gładzi do poprawki"),
    ["Fuga przy wannie", "Narożnik w przedpokoju", "Listwa w salonie", "3.5 m² gładzi do poprawki"],
  );
  assert.deepEqual(defectList(null), []);
  assert.deepEqual(defectList("  \n "), []);
});

test("protokół odbioru: zakres z oferty i prac dodatkowych potwierdzonych przed odbiorem", () => {
  const lines = [
    { name: "Malowanie ścian, 2 warstwy", unit: "m2" as const, quantityMilli: 148_000 },
    { name: "Sprzątanie", unit: "ryczalt" as const, quantityMilli: 1_000 },
    { name: "Montaż klimatyzatora", unit: "szt" as const, quantityMilli: 2_000 },
  ];
  const orders = [
    { title: "Półka we wnęce", status: "accepted" as const, decidedAt: new Date("2026-11-01T10:00:00Z") },
    { title: "Gniazdko w kuchni", status: "accepted" as const, decidedAt: new Date("2026-11-03T10:00:00Z") },
    { title: "Drzwi", status: "sent" as const, decidedAt: null },
    { title: "Parapet", status: "rejected" as const, decidedAt: new Date("2026-11-01T09:00:00Z") },
  ];
  const open = handoverScope(lines, orders, null);
  assert.deepEqual(
    open.lines.map((line) => line.quantity),
    ["148 m²", "ryczałt", "2 szt."],
  );
  assert.deepEqual(open.extras, ["Półka we wnęce", "Gniazdko w kuchni"]);
  // Po potwierdzeniu odbioru protokół się nie zmienia, gdy dojdą nowe prace dodatkowe.
  assert.deepEqual(handoverScope(lines, orders, new Date("2026-11-02T10:00:00Z")).extras, ["Półka we wnęce"]);
});

test("przypomnienia: dni od ostatniego kontaktu z klientem", () => {
  const sent = new Date("2026-10-26T09:00:00Z");
  assert.equal(daysSinceContact(sent, null, "2026-10-28"), 2);
  assert.equal(daysSinceContact(sent, null, "2026-10-29"), REMIND_AFTER_DAYS);
  // Przypomnienie liczy się jak nowy kontakt: kolejne dopiero po 3 dniach.
  assert.equal(daysSinceContact(sent, new Date("2026-10-30T18:00:00Z"), "2026-11-01"), 2);
  // Liczy się data w Polsce: 31.10 o 23:30 UTC to w Polsce już 1 listopada, 0:30.
  assert.equal(daysSinceContact(new Date("2026-10-31T23:30:00Z"), null, "2026-11-01"), 0);
  assert.equal(daysSinceContact(null, null, "2026-11-01"), null);
});

test("przypomnienia: treść dla oferty, pracy dodatkowej i odbioru", () => {
  const quote = { kind: "quote" as const, number: 7, jobTitle: "Malowanie mieszkania", validUntil: "2026-11-09" };
  assert.equal(
    reminderMessage("Firma Kowalski", quote, "2026-11-01"),
    "Dzień dobry, tu Firma Kowalski. Przypominam o ofercie nr 7 na „Malowanie mieszkania”. Jest ważna do 9 listopada 2026. Można ją przejrzeć i zaakceptować tutaj:",
  );
  // Po terminie ważności bez zdania o terminie.
  assert.doesNotMatch(reminderMessage("Firma Kowalski", quote, "2026-11-10"), /ważna/);
  assert.match(
    reminderMessage("Firma Kowalski", { kind: "changeOrder", title: "Półka we wnęce", jobTitle: "Łazienka" }, "2026-11-01"),
    /pracy dodatkowej „Półka we wnęce” przy zleceniu „Łazienka”\. Prosimy o potwierdzenie tutaj:$/,
  );
  assert.match(reminderMessage("Firma Kowalski", { kind: "handover", jobTitle: "Łazienka" }, "2026-11-01"), /odbioru prac „Łazienka”/);
  assert.equal(reminderSubject(quote), "Przypomnienie: oferta nr 7");
});

test("usuwanie zlecenia: lista tego, co zniknie, i godziny, które zostają", () => {
  const full = jobDeletionSummary({
    quoteNumber: 2,
    quoteAccepted: true,
    changeOrders: 2,
    payments: 1,
    paymentsCents: 200_000,
    costs: 5,
    subcontracts: 1,
    assignments: 3,
    handover: true,
    workMinutes: 7_200,
  });
  assert.deepEqual(full.removed, [
    "oferta nr 2 zaakceptowana przez klienta",
    "2 prace dodatkowe",
    `1 wpłata klienta na 2${NBSP}000,00${NBSP}zł`,
    "5 kosztów",
    "1 praca podwykonawcy",
    "3 terminy",
    "protokół odbioru",
    "historia zlecenia i link dla klienta",
  ]);
  assert.equal(full.kept, `Godziny pracowników (120${NBSP}h) zostaną w wypłatach, tylko bez przypisanego zlecenia.`);

  const empty = jobDeletionSummary({
    quoteNumber: null,
    quoteAccepted: false,
    changeOrders: 0,
    payments: 0,
    paymentsCents: 0,
    costs: 0,
    subcontracts: 0,
    assignments: 0,
    handover: false,
    workMinutes: 0,
  });
  assert.deepEqual(empty, { removed: ["historia zlecenia i link dla klienta"], kept: null });
});

test("CSV dla polskiego Excela: średniki, przecinek dziesiętny, BOM i tekst zamiast formuł", () => {
  const csv = toCsv([
    ["Nazwa", "Kwota"],
    ["Firma; „Test”", "5340,00"],
    ['=HYPERLINK("x")', "-150,00"],
    ["+48 600", "@abc"],
  ]);
  assert.equal(csv, '\uFEFFNazwa;Kwota\r\n"Firma; „Test”";5340,00\r\n"\'=HYPERLINK(""x"")";-150,00\r\n\'+48 600;\'@abc\r\n');
  assert.equal(excelAmount(534_000), "5340,00");
  assert.equal(excelAmount(-15_005), "-150,05");
  assert.equal(excelAmount(7), "0,07");
  assert.equal(excelHours(480), "8");
  assert.equal(excelHours(450), "7,5");
  assert.equal(excelHours(440), "7,33");
});

test("lista płac do Excela: podsumowanie, godziny dzień po dniu, zaliczki i wypłaty", () => {
  const summary = { minutes: 450, earnedCents: 28_500, advancesCents: 30_000, payoutsCents: 0, remainingCents: -1_500 };
  const csv = payrollCsv({
    companyName: "Firma Kowalski",
    month: "2026-10",
    rows: [{ worker: { name: "Paweł Sowa", trade: "glazurnik", hourlyRateCents: 3_800, crew: { name: "Ekipa 2" } }, summary }],
    total: summary,
    entries: [{ workDate: "2026-10-30", minutes: 450, hourlyRateCents: 3_800, note: null, worker: { name: "Paweł Sowa" }, job: null }],
    payments: [{ paidOn: "2026-10-14", kind: "zaliczka", amountCents: 30_000, note: "gotówka", worker: { name: "Paweł Sowa" } }],
  });
  const lines = csv.slice(1).split("\r\n");
  assert.equal(lines[0], "Lista płac;październik 2026");
  assert.equal(lines[4], "Paweł Sowa;glazurnik;Ekipa 2;38,00;7,5;285,00;300,00;0,00;-15,00");
  assert.equal(lines[5], "Razem;;;;7,5;285,00;300,00;0,00;-15,00");
  assert.ok(lines.includes("2026-10-30;Paweł Sowa;bez zlecenia;7,5;38,00;285,00;"));
  assert.ok(lines.includes("2026-10-14;Paweł Sowa;zaliczka;300,00;gotówka"));
});

test("pakiety: bez klucza AI na serwerze wyceny AI są opisane jako „wkrótce”", () => {
  assert.ok(planFeatureList("solo", false).includes("Wyceny z katalogu stawek i wyceny AI"));
  const soon = planFeatureList("solo", true);
  assert.ok(soon.includes("Wyceny z katalogu stawek, wyceny AI wkrótce"));
  assert.ok(!soon.some((feature) => feature === "Wyceny z katalogu stawek i wyceny AI"));
  assert.deepEqual(planFeatureList("firma", true), planFeatureList("firma", false));
});
