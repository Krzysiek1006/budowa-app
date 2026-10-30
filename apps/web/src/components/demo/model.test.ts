import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INITIAL_STATE,
  buildCalendar,
  demoReducer,
  derive,
  durationDays,
  easterSunday,
  firstFreeStart,
  formatDayShort,
  formatPLN,
  nextMonday,
  parseAmount,
  polishHoliday,
  workingDaysLabel,
  type DemoState,
} from "./model.ts";

const NBSP = " ";
// Poniedziałek 2 listopada 2026: w drugim tygodniu wypada 11 listopada (środa).
const base = new Date(2026, 10, 2, 12);
const calendar = buildCalendar(base);
const noDates = buildCalendar(null);

function withFields(fields: Partial<DemoState["fields"]>, extra: Partial<DemoState> = {}): DemoState {
  return { ...INITIAL_STATE, ...extra, fields: { ...INITIAL_STATE.fields, ...fields } };
}

test("przykładowa wycena: netto, VAT 8% i brutto", () => {
  const d = derive(INITIAL_STATE, calendar);
  assert.deepEqual(
    d.lines.map((line) => line.valueCents),
    [355200, 156800, 35000],
  );
  assert.equal(d.netCents, 547000);
  assert.equal(d.vatCents, 43760);
  assert.equal(d.grossCents, 590760);
  assert.equal(formatPLN(d.grossCents), `5${NBSP}907,60${NBSP}zł`);
});

test("przykładowy plan: Ekipa 1, 4 dni od środy, bez konfliktu", () => {
  const d = derive(INITIAL_STATE, calendar);
  assert.equal(d.totalAreaM2, 204);
  assert.equal(d.duration, 4);
  assert.deepEqual(d.days, [2, 3, 4, 5]);
  assert.equal(d.conflicts.length, 0);
  assert.equal(formatDayShort(d.startDay), "śr. 4.11");
  assert.equal(d.endDay && formatDayShort(d.endDay), "pon. 9.11");
});

test("przykładowe rozliczenie: robocizna, koszty, zaliczka i wynik", () => {
  const d = derive(INITIAL_STATE, calendar);
  assert.equal(d.laborCents, 280000);
  assert.equal(d.materialsCents, 151000);
  assert.equal(d.costsCents, 431000);
  assert.equal(d.marginCents, 116000);
  assert.equal(d.depositCents, 150000);
  assert.equal(d.remainingCents, 440760);
});

test("większy metraż wydłuża prace i wchodzi na inne zlecenie ekipy", () => {
  const d = derive(withFields({ wallsArea: "170" }), calendar);
  assert.equal(d.duration, 5);
  assert.deepEqual(d.days, [2, 3, 4, 5, 6]);
  assert.equal(d.conflicts.length, 1);
  assert.equal(d.conflicts[0].title, "Malowanie klatki");
});

test("wielkość ekipy zmienia czas pracy, a koszt robocizny rośnie z dniami", () => {
  assert.equal(durationDays(204, 3), 3);
  assert.equal(durationDays(204, 1), 8);
  assert.equal(durationDays(224, 2), 4);
  assert.equal(durationDays(0, 2), 1);
  const kamil = derive({ ...INITIAL_STATE, teamId: "kamil" }, calendar);
  assert.equal(kamil.laborCents, 8 * 1 * 350 * 100);
});

test("Ekipa 2 jest zajęta w pierwszym tygodniu, pierwszy wolny termin to poniedziałek", () => {
  const d = derive({ ...INITIAL_STATE, teamId: "ekipa-2" }, calendar);
  assert.equal(d.duration, 3);
  assert.ok(d.conflicts.length > 0);
  assert.equal(firstFreeStart("ekipa-2", 3, calendar), 5);
});

test("11 listopada jest pomijany przy liczeniu dni pracy", () => {
  assert.equal(calendar[7].holiday, "Święto Niepodległości");
  const d = derive({ ...INITIAL_STATE, startDay: 5 }, calendar);
  assert.deepEqual(d.days, [5, 6, 8, 9]);
  assert.equal(d.holidaysInRange.length, 1);
});

test("bez daty z przeglądarki kalendarz pokazuje same dni tygodnia i nie zna świąt", () => {
  assert.equal(formatDayShort(noDates[2]), "śr.");
  assert.equal(noDates[7].holiday, null);
  assert.deepEqual(derive(INITIAL_STATE, noDates).days, [2, 3, 4, 5]);
});

test("polskie święta, także ruchome i Wigilia od 2025", () => {
  assert.equal(easterSunday(2026).toDateString(), new Date(2026, 3, 5).toDateString());
  assert.equal(polishHoliday(new Date(2026, 3, 6, 12)), "Poniedziałek Wielkanocny");
  assert.equal(polishHoliday(new Date(2026, 5, 4, 12)), "Boże Ciało");
  assert.equal(polishHoliday(new Date(2026, 11, 24, 12)), "Wigilia");
  assert.equal(polishHoliday(new Date(2024, 11, 24, 12)), null);
  assert.equal(polishHoliday(new Date(2026, 10, 12, 12)), null);
});

test("najbliższy poniedziałek", () => {
  assert.equal(nextMonday(new Date(2026, 9, 30, 9)).toDateString(), new Date(2026, 10, 2).toDateString());
  assert.equal(nextMonday(new Date(2026, 10, 2, 9)).toDateString(), new Date(2026, 10, 9).toDateString());
  assert.equal(nextMonday(new Date(2026, 10, 1, 9)).toDateString(), new Date(2026, 10, 2).toDateString());
});

test("wpisy liczbowe z przecinkiem i spacjami", () => {
  assert.equal(parseAmount("24,5"), 24.5);
  assert.equal(parseAmount("1 500"), 1500);
  assert.equal(parseAmount("1.5"), 1.5);
  assert.equal(parseAmount(""), null);
  assert.equal(parseAmount("abc"), null);
  assert.equal(parseAmount("-5"), null);
  assert.equal(parseAmount("1,234"), null);
});

test("błędna wartość pola liczy się jako zero", () => {
  const d = derive(withFields({ wallsRate: "abc" }), calendar);
  assert.equal(d.lines[0].valueCents, 0);
  assert.equal(d.netCents, 156800 + 35000);
});

test("zmiana wyceny po symulowanym wysłaniu cofa ofertę do szkicu", () => {
  const sent = demoReducer(INITIAL_STATE, { type: "sendOffer" });
  assert.equal(sent.offerStatus, "sent");
  const accepted = demoReducer(sent, { type: "acceptOffer" });
  assert.equal(accepted.offerStatus, "accepted");
  const edited = demoReducer(accepted, { type: "setField", field: "wallsRate", value: "26" });
  assert.equal(edited.offerStatus, "draft");
  assert.equal(edited.offerReset, true);
  assert.equal(demoReducer(INITIAL_STATE, { type: "acceptOffer" }).offerStatus, "draft");
});

test("dodawanie i usuwanie kosztów, przywracanie przykładu", () => {
  const added = demoReducer(INITIAL_STATE, { type: "addCost", name: "  ", amountCents: 12000 });
  assert.equal(added.costs.length, 3);
  assert.equal(added.costs[2].name, "Inny koszt");
  assert.equal(derive(added, calendar).materialsCents, 163000);
  const removed = demoReducer(added, { type: "removeCost", id: "c1" });
  assert.equal(removed.costs.length, 2);
  assert.equal(demoReducer(removed, { type: "reset" }), INITIAL_STATE);
});

test("formatowanie kwot i odmiana dni", () => {
  assert.equal(formatPLN(-1234567), `−12${NBSP}345,67${NBSP}zł`);
  assert.equal(formatPLN(5), `0,05${NBSP}zł`);
  assert.equal(workingDaysLabel(1), "1 dzień roboczy");
  assert.equal(workingDaysLabel(4), "4 dni robocze");
  assert.equal(workingDaysLabel(5), "5 dni roboczych");
  assert.equal(workingDaysLabel(12), "12 dni roboczych");
  assert.equal(workingDaysLabel(22), "22 dni robocze");
});
