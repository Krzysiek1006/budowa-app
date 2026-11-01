/** Co zniknie razem ze zleceniem, a co zostanie: tekst do potwierdzenia przed usunięciem. */
import { plural } from "./labels.ts";
import { formatPLN } from "./money.ts";
import { formatHours } from "./payroll.ts";

export function jobDeletionSummary(job: {
  quoteNumber: number | null;
  quoteAccepted: boolean;
  changeOrders: number;
  payments: number;
  paymentsCents: number;
  costs: number;
  subcontracts: number;
  assignments: number;
  handover: boolean;
  workMinutes: number;
}): { removed: string[]; kept: string | null } {
  const removed: string[] = [];
  if (job.quoteNumber !== null) removed.push(`oferta nr ${job.quoteNumber}${job.quoteAccepted ? " zaakceptowana przez klienta" : ""}`);
  if (job.changeOrders) removed.push(plural(job.changeOrders, "praca dodatkowa", "prace dodatkowe", "prac dodatkowych"));
  if (job.payments) removed.push(`${plural(job.payments, "wpłata", "wpłaty", "wpłat")} klienta na ${formatPLN(job.paymentsCents)}`);
  if (job.costs) removed.push(plural(job.costs, "koszt", "koszty", "kosztów"));
  if (job.subcontracts) removed.push(plural(job.subcontracts, "praca podwykonawcy", "prace podwykonawców", "prac podwykonawców"));
  if (job.assignments) removed.push(plural(job.assignments, "termin", "terminy", "terminów"));
  if (job.handover) removed.push("protokół odbioru");
  removed.push("historia zlecenia i link dla klienta");
  return {
    removed,
    // Godziny to pieniądze dla pracowników: zostają w wypłatach.
    kept: job.workMinutes
      ? `Godziny pracowników (${formatHours(job.workMinutes)}) zostaną w wypłatach, tylko bez przypisanego zlecenia.`
      : null,
  };
}
