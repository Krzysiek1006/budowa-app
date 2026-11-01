/** Protokół odbioru prac: obliczenia bez bazy, wspólne dla panelu, strony klienta i wydruku. */
import { unitLabel, type DecisionStatus, type Unit } from "./labels.ts";
import { formatQuantity } from "./money.ts";

/** Usterki wpisane w osobnych liniach, bez pustych linii i znaków wypunktowania („-”, „•”, „1.”). */
export function defectList(text: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-–•*]\s*|\d+[.)]\s+)/, "").trim())
    .filter(Boolean);
}

/** Ilość w protokole: „148 m²”, „2 szt.”, a przy ryczałcie samo słowo. */
export function scopeQuantity(unit: Unit, quantityMilli: number): string {
  if (unit === "ryczalt") return quantityMilli === 1000 ? "ryczałt" : `${formatQuantity(quantityMilli)} × ryczałt`;
  return `${formatQuantity(quantityMilli)} ${unitLabel[unit]}`;
}

/**
 * Zakres prac w protokole: pozycje oferty i potwierdzone prace dodatkowe.
 * Po potwierdzeniu odbioru tylko prace potwierdzone wcześniej, żeby protokół potem się nie zmieniał.
 */
export function handoverScope(
  quoteLines: { name: string; unit: Unit; quantityMilli: number }[],
  changeOrders: { title: string; status: DecisionStatus; decidedAt: Date | null }[],
  confirmedAt: Date | null,
) {
  return {
    lines: quoteLines.map((line) => ({ name: line.name, quantity: scopeQuantity(line.unit, line.quantityMilli) })),
    extras: changeOrders
      .filter((order) => order.status === "accepted" && (!confirmedAt || (order.decidedAt !== null && order.decidedAt <= confirmedAt)))
      .map((order) => order.title),
  };
}

export type HandoverScope = ReturnType<typeof handoverScope>;
