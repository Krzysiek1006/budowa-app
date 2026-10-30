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
import { jobFinancials } from "./job-math.ts";
import { plural } from "./labels.ts";
import { normalizeNip } from "./nip.ts";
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
