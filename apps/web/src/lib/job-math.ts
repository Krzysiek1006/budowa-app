/**
 * Rozliczenie zlecenia: wartość z oferty i prac dodatkowych, wpłaty, koszty, wynik.
 * Bez zależności poza money.ts, testowane w job-math.test.ts.
 */
import { addTotals, quoteTotals, totalsFromNet, ZERO_TOTALS, type Totals, type VatRate } from "./money.ts";

export type DecisionStatus = "draft" | "sent" | "accepted" | "rejected";

export interface FinancialInput {
  quote: {
    vatRate: VatRate;
    status: DecisionStatus;
    lines: { quantityMilli: number; unitPriceCents: number }[];
  } | null;
  changeOrders: { amountCents: number; status: DecisionStatus }[];
  payments: { amountCents: number }[];
  costs: { amountCents: number }[];
}

export interface Financials {
  quote: Totals;
  quoteAccepted: boolean;
  extrasAccepted: Totals;
  extrasPending: Totals;
  /** Wartość zlecenia: oferta i zaakceptowane prace dodatkowe. */
  value: Totals;
  paidCents: number;
  remainingCents: number;
  costsCents: number;
  /** Wynik na zleceniu: wartość netto minus koszty netto. */
  marginCents: number;
  marginPercent: number | null;
}

export function jobFinancials(input: FinancialInput): Financials {
  const vatRate = input.quote?.vatRate ?? "8";
  const quote = input.quote ? quoteTotals(input.quote.lines, vatRate) : ZERO_TOTALS;

  let extrasAccepted = ZERO_TOTALS;
  let extrasPending = ZERO_TOTALS;
  for (const order of input.changeOrders) {
    const totals = totalsFromNet(order.amountCents, vatRate);
    if (order.status === "accepted") extrasAccepted = addTotals(extrasAccepted, totals);
    else if (order.status === "sent") extrasPending = addTotals(extrasPending, totals);
  }

  const value = addTotals(quote, extrasAccepted);
  const paidCents = input.payments.reduce((sum, payment) => sum + payment.amountCents, 0);
  const costsCents = input.costs.reduce((sum, cost) => sum + cost.amountCents, 0);
  const marginCents = value.netCents - costsCents;

  return {
    quote,
    quoteAccepted: input.quote?.status === "accepted",
    extrasAccepted,
    extrasPending,
    value,
    paidCents,
    remainingCents: value.grossCents - paidCents,
    costsCents,
    marginCents,
    marginPercent: value.netCents > 0 ? Math.round((marginCents / value.netCents) * 100) : null,
  };
}
