/**
 * Rozliczenie zlecenia: wartość z oferty i prac dodatkowych, wpłaty, koszty, wynik.
 * Bez zależności poza money.ts, testowane w lib.test.ts.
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
  /** Zapisane koszty netto, w tym płatności dla podwykonawców. */
  costs: { amountCents: number }[];
  /** Robocizna z godzin pracowników przy tym zleceniu. */
  laborCents?: number;
  /** Umówione prace podwykonawców i ile z tego już zapłacono. */
  subcontracts?: { amountCents: number; paidCents: number }[];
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
  laborCents: number;
  /** Ile jeszcze trzeba zapłacić podwykonawcom według umówionych kwot. */
  subcontractsUnpaidCents: number;
  /** Wszystko, co zlecenie kosztuje: koszty, robocizna i niezapłacona reszta dla podwykonawców. */
  totalCostCents: number;
  /** Wynik na zleceniu: wartość netto minus wszystkie koszty. */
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
  const laborCents = input.laborCents ?? 0;
  const subcontractsUnpaidCents = (input.subcontracts ?? []).reduce(
    (sum, subcontract) => sum + Math.max(0, subcontract.amountCents - subcontract.paidCents),
    0,
  );
  const totalCostCents = costsCents + laborCents + subcontractsUnpaidCents;
  const marginCents = value.netCents - totalCostCents;

  return {
    quote,
    quoteAccepted: input.quote?.status === "accepted",
    extrasAccepted,
    extrasPending,
    value,
    paidCents,
    remainingCents: value.grossCents - paidCents,
    costsCents,
    laborCents,
    subcontractsUnpaidCents,
    totalCostCents,
    marginCents,
    marginPercent: value.netCents > 0 ? Math.round((marginCents / value.netCents) * 100) : null,
  };
}
