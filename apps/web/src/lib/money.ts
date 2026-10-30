/**
 * Kwoty i ilości w programie. Bez zależności, testowane w money.test.ts.
 * Kwoty trzymamy w groszach (liczby całkowite), ilości w tysięcznych (np. 12,5 m² = 12500).
 */

export type VatRate = "23" | "8" | "5" | "0" | "zw";

export const VAT_RATES: VatRate[] = ["8", "23", "5", "0", "zw"];

export function vatMultiplier(rate: VatRate): number {
  switch (rate) {
    case "23":
      return 0.23;
    case "8":
      return 0.08;
    case "5":
      return 0.05;
    default:
      return 0;
  }
}

export interface Totals {
  netCents: number;
  vatCents: number;
  grossCents: number;
}

/** Wartość pozycji netto: ilość (w tysięcznych) × cena jednostkowa (w groszach). */
export function lineNetCents(quantityMilli: number, unitPriceCents: number): number {
  return Math.round((quantityMilli * unitPriceCents) / 1000);
}

export function totalsFromNet(netCents: number, rate: VatRate): Totals {
  const vatCents = Math.round(netCents * vatMultiplier(rate));
  return { netCents, vatCents, grossCents: netCents + vatCents };
}

export function quoteTotals(lines: { quantityMilli: number; unitPriceCents: number }[], rate: VatRate): Totals {
  const netCents = lines.reduce((sum, line) => sum + lineNetCents(line.quantityMilli, line.unitPriceCents), 0);
  return totalsFromNet(netCents, rate);
}

export function addTotals(a: Totals, b: Totals): Totals {
  return { netCents: a.netCents + b.netCents, vatCents: a.vatCents + b.vatCents, grossCents: a.grossCents + b.grossCents };
}

export const ZERO_TOTALS: Totals = { netCents: 0, vatCents: 0, grossCents: 0 };

// ---------- Formatowanie ----------

const NBSP = " ";

function groupThousands(digits: string) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 590760 → „5 907,60 zł” */
export function formatPLN(cents: number): string {
  return `${formatAmount(cents)}${NBSP}zł`;
}

/** 590760 → „5 907,60” */
export function formatAmount(cents: number): string {
  const rounded = Math.round(cents);
  const sign = rounded < 0 ? "−" : "";
  const abs = Math.abs(rounded);
  return `${sign}${groupThousands(String(Math.floor(abs / 100)))},${String(abs % 100).padStart(2, "0")}`;
}

/** Kwota do pola formularza: 590760 → „5907,60”, 150000 → „1500”. */
export function amountInputValue(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const zloty = Math.floor(abs / 100);
  const grosze = abs % 100;
  return `${cents < 0 ? "-" : ""}${zloty}${grosze ? `,${String(grosze).padStart(2, "0")}` : ""}`;
}

/** 12500 → „12,5”, 148000 → „148” */
export function formatQuantity(milli: number): string {
  const sign = milli < 0 ? "-" : "";
  const abs = Math.abs(Math.round(milli));
  const whole = Math.floor(abs / 1000);
  const fraction = String(abs % 1000).padStart(3, "0").replace(/0+$/, "");
  return `${sign}${groupThousands(String(whole))}${fraction ? `,${fraction}` : ""}`;
}

/** Ilość do pola formularza, bez odstępów między tysiącami. */
export function quantityInputValue(milli: number): string {
  return formatQuantity(milli).replace(/ /g, "");
}

// ---------- Wpisy użytkownika ----------

/**
 * Zamienia wpis („1 234,56”, „12.5”) na liczbę całkowitą w danej skali (100 dla groszy, 1000 dla ilości).
 * Zwraca null, gdy to nie liczba albo ma za dużo miejsc po przecinku.
 */
export function parseScaled(raw: string, scale: 100 | 1000): number | null {
  const normalized = raw.replace(/[\s ]/g, "").replace(",", ".");
  const match = /^(\d+)(?:\.(\d+))?$/.exec(normalized);
  if (!match) return null;
  const decimals = scale === 100 ? 2 : 3;
  const fraction = match[2] ?? "";
  if (fraction.length > decimals) return null;
  const whole = Number(match[1]);
  if (!Number.isSafeInteger(whole * scale)) return null;
  return whole * scale + Number(fraction.padEnd(decimals, "0") || "0");
}

export function parseMoneyToCents(raw: string): number | null {
  return parseScaled(raw, 100);
}

export function parseQuantityToMilli(raw: string): number | null {
  return parseScaled(raw, 1000);
}
