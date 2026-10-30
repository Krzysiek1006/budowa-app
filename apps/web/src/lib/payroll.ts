/**
 * Godziny i wypłaty pracowników. Bez zależności od bazy, testowane w lib.test.ts.
 * Miesiąc zapisujemy jako „RRRR-MM”, czas w minutach, kwoty w groszach.
 */
import type { ISODate } from "./dates.ts";

export type Month = string;

const MONTH_NAMES = [
  "styczeń",
  "luty",
  "marzec",
  "kwiecień",
  "maj",
  "czerwiec",
  "lipiec",
  "sierpień",
  "wrzesień",
  "październik",
  "listopad",
  "grudzień",
];
const MONTH_SHORT = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

export function isMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function monthOf(date: ISODate): Month {
  return date.slice(0, 7);
}

export function addMonths(month: Month, delta: number): Month {
  const [year, monthNumber] = month.split("-").map(Number);
  const index = year * 12 + (monthNumber - 1) + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/** Pierwszy i ostatni dzień miesiąca. */
export function monthRange(month: Month): { start: ISODate; end: ISODate } {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return { start: `${month}-01`, end: `${month}-${String(lastDay).padStart(2, "0")}` };
}

/** „listopad 2026” */
export function formatMonth(month: Month): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return `${MONTH_NAMES[monthNumber - 1]} ${year}`;
}

/** „lis” do osi wykresu. */
export function formatMonthShort(month: Month): string {
  return MONTH_SHORT[Number(month.slice(5, 7)) - 1];
}

/** „8”, „7,5”, „7.5”, „7:30”, „7 h” → minuty. Od 1 minuty do 24 godzin. */
export function parseHoursToMinutes(input: string): number | null {
  const value = input.trim().toLowerCase().replace(/\s+/g, "").replace(/(godz\.?|h)$/, "");
  let minutes: number | null = null;
  const clock = /^(\d{1,2}):([0-5]\d)$/.exec(value);
  if (clock) minutes = Number(clock[1]) * 60 + Number(clock[2]);
  const decimal = /^(\d{1,2})(?:[.,](\d{1,2}))?$/.exec(value);
  if (decimal) minutes = Math.round(Number(`${decimal[1]}.${decimal[2] ?? "0"}`) * 60);
  if (minutes === null || minutes < 1 || minutes > 24 * 60) return null;
  return minutes;
}

/** 480 → „8 h”, 450 → „7,5 h”, 465 → „7,75 h”, 470 → „7 h 50 min”. */
export function formatHours(minutes: number): string {
  if (minutes % 15 === 0) {
    const hours = minutes / 60;
    return `${String(hours).replace(".", ",")} h`;
  }
  const whole = Math.floor(minutes / 60);
  return `${whole} h ${minutes % 60} min`;
}

/** Wartość do pola formularza: 450 → „7,5”. */
export function hoursInputValue(minutes: number): string {
  return String(Math.round((minutes / 60) * 100) / 100).replace(".", ",");
}

export interface TimeEntryLike {
  minutes: number;
  hourlyRateCents: number;
}

export interface WorkerPaymentLike {
  kind: "zaliczka" | "wyplata";
  amountCents: number;
}

/** Zarobek za godziny, zaokrąglony raz na końcu, żeby grosze się nie sumowały. */
export function earningsCents(entries: TimeEntryLike[]): number {
  const total = entries.reduce((sum, entry) => sum + entry.minutes * entry.hourlyRateCents, 0);
  return Math.round(total / 60);
}

export interface MonthSummary {
  minutes: number;
  earnedCents: number;
  advancesCents: number;
  payoutsCents: number;
  /** Ile jeszcze dopłacić za ten miesiąc. Ujemne, gdy zaliczki przekroczyły zarobek. */
  remainingCents: number;
}

/** Podsumowanie miesiąca jednego pracownika. Wpisy i płatności muszą już dotyczyć tego miesiąca. */
export function summarizeMonth(entries: TimeEntryLike[], payments: WorkerPaymentLike[]): MonthSummary {
  const minutes = entries.reduce((sum, entry) => sum + entry.minutes, 0);
  const earnedCents = earningsCents(entries);
  const advancesCents = payments.filter((p) => p.kind === "zaliczka").reduce((sum, p) => sum + p.amountCents, 0);
  const payoutsCents = payments.filter((p) => p.kind === "wyplata").reduce((sum, p) => sum + p.amountCents, 0);
  return { minutes, earnedCents, advancesCents, payoutsCents, remainingCents: earnedCents - advancesCents - payoutsCents };
}

export const ZERO_MONTH: MonthSummary = { minutes: 0, earnedCents: 0, advancesCents: 0, payoutsCents: 0, remainingCents: 0 };

export function addMonthSummaries(a: MonthSummary, b: MonthSummary): MonthSummary {
  return {
    minutes: a.minutes + b.minutes,
    earnedCents: a.earnedCents + b.earnedCents,
    advancesCents: a.advancesCents + b.advancesCents,
    payoutsCents: a.payoutsCents + b.payoutsCents,
    remainingCents: a.remainingCents + b.remainingCents,
  };
}
