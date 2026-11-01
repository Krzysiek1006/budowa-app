/** Lista płac za miesiąc jako plik CSV dla księgowej: podsumowanie, godziny dzień po dniu, zaliczki i wypłaty. */
import { excelAmount, excelHours, toCsv } from "./csv.ts";
import { formatMonth, type Month, type MonthSummary } from "./payroll.ts";

export interface PayrollExportInput {
  companyName: string;
  month: Month;
  rows: {
    worker: { name: string; trade: string | null; hourlyRateCents: number; crew: { name: string } | null };
    summary: MonthSummary;
  }[];
  total: MonthSummary;
  entries: {
    workDate: string;
    minutes: number;
    hourlyRateCents: number;
    note: string | null;
    worker: { name: string } | null;
    job: { title: string } | null;
  }[];
  payments: { paidOn: string; kind: "zaliczka" | "wyplata"; amountCents: number; note: string | null; worker: { name: string } | null }[];
}

export function payrollCsv({ companyName, month, rows, total, entries, payments }: PayrollExportInput): string {
  const lines: string[][] = [
    ["Lista płac", formatMonth(month)],
    ["Firma", companyName],
    [],
    ["Pracownik", "Fach", "Ekipa", "Obecna stawka (zł/h)", "Godziny", "Zarobek (zł)", "Zaliczki (zł)", "Wypłacono (zł)", "Do wypłaty (zł)"],
    ...rows.map(({ worker, summary }) => [
      worker.name,
      worker.trade ?? "",
      worker.crew?.name ?? "",
      excelAmount(worker.hourlyRateCents),
      excelHours(summary.minutes),
      excelAmount(summary.earnedCents),
      excelAmount(summary.advancesCents),
      excelAmount(summary.payoutsCents),
      excelAmount(summary.remainingCents),
    ]),
    [
      "Razem",
      "",
      "",
      "",
      excelHours(total.minutes),
      excelAmount(total.earnedCents),
      excelAmount(total.advancesCents),
      excelAmount(total.payoutsCents),
      excelAmount(total.remainingCents),
    ],
    [],
    ["Godziny dzień po dniu"],
    ["Data", "Pracownik", "Zlecenie", "Godziny", "Stawka (zł/h)", "Kwota (zł)", "Uwagi"],
    ...entries.map((entry) => [
      entry.workDate,
      entry.worker?.name ?? "",
      entry.job?.title ?? "bez zlecenia",
      excelHours(entry.minutes),
      excelAmount(entry.hourlyRateCents),
      excelAmount(Math.round((entry.minutes * entry.hourlyRateCents) / 60)),
      entry.note ?? "",
    ]),
    [],
    ["Zaliczki i wypłaty"],
    ["Data", "Pracownik", "Rodzaj", "Kwota (zł)", "Uwagi"],
    ...payments.map((payment) => [
      payment.paidOn,
      payment.worker?.name ?? "",
      payment.kind === "zaliczka" ? "zaliczka" : "wypłata",
      excelAmount(payment.amountCents),
      payment.note ?? "",
    ]),
  ];
  return toCsv(lines);
}
