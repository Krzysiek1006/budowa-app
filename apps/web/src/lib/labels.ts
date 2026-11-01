/** Polskie nazwy wartości zapisywanych w bazie. */
import type { VatRate } from "./money.ts";

/** Polska odmiana po liczebniku: plural(1, "zlecenie", "zlecenia", "zleceń") → „1 zlecenie”, 22 → „22 zlecenia”, 12 → „12 zleceń”. */
export function plural(count: number, one: string, few: string, many: string): string {
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  const word =
    count === 1 ? one : lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
  return `${count} ${word}`;
}

export type Unit = "m2" | "mb" | "szt" | "h" | "kpl" | "ryczalt";
export const UNITS: Unit[] = ["m2", "mb", "szt", "h", "kpl", "ryczalt"];
export const unitLabel: Record<Unit, string> = {
  m2: "m²",
  mb: "mb",
  szt: "szt.",
  h: "godz.",
  kpl: "kpl.",
  ryczalt: "ryczałt",
};

export const vatLabel: Record<VatRate, string> = {
  "23": "VAT 23%",
  "8": "VAT 8%",
  "5": "VAT 5%",
  "0": "VAT 0%",
  zw: "zwolnione z VAT",
};

export const vatHint: Record<VatRate, string> = {
  "8": "Remont lub wykończenie lokalu mieszkalnego do 150 m² albo domu do 300 m².",
  "23": "Lokale użytkowe, firmy, ogrody, kostka, ogrodzenia i podjazdy.",
  "5": "Stawka szczególna, sprawdź z księgową.",
  "0": "Stawka szczególna, sprawdź z księgową.",
  zw: "Firma zwolniona z VAT. Oferta pokaże kwoty bez podatku.",
};

export type JobStatus = "new" | "quoted" | "accepted" | "in_progress" | "done" | "settled" | "cancelled";
export const JOB_STATUSES: JobStatus[] = ["new", "quoted", "accepted", "in_progress", "done", "settled", "cancelled"];
export const jobStatusLabel: Record<JobStatus, string> = {
  new: "Nowe",
  quoted: "Oferta wysłana",
  accepted: "Zaakceptowane",
  in_progress: "W realizacji",
  done: "Zakończone",
  settled: "Rozliczone",
  cancelled: "Anulowane",
};

export type DecisionStatus = "draft" | "sent" | "accepted" | "rejected";
export const offerStatusLabel: Record<DecisionStatus, string> = {
  draft: "Szkic",
  sent: "Czeka na klienta",
  accepted: "Zaakceptowana",
  rejected: "Odrzucona",
};
export const changeOrderStatusLabel: Record<DecisionStatus, string> = {
  draft: "Szkic",
  sent: "Czeka na klienta",
  accepted: "Potwierdzona",
  rejected: "Odrzucona",
};
export const handoverStatusLabel: Record<DecisionStatus, string> = {
  draft: "Szkic",
  sent: "Czeka na klienta",
  accepted: "Odbiór potwierdzony",
  rejected: "Klient zgłosił uwagi",
};

export type PropertyType = "flat" | "house" | "commercial" | "other";
export const PROPERTY_TYPES: PropertyType[] = ["flat", "house", "commercial", "other"];
export const propertyTypeLabel: Record<PropertyType, string> = {
  flat: "Mieszkanie",
  house: "Dom",
  commercial: "Lokal użytkowy lub firma",
  other: "Inne",
};

export type PaymentKind = "zaliczka" | "zadatek" | "platnosc";
export const PAYMENT_KINDS: PaymentKind[] = ["zaliczka", "zadatek", "platnosc"];
export const paymentKindLabel: Record<PaymentKind, string> = {
  zaliczka: "Zaliczka",
  zadatek: "Zadatek",
  platnosc: "Płatność",
};

export type PaymentMethod = "przelew" | "gotowka" | "blik" | "karta";
export const PAYMENT_METHODS: PaymentMethod[] = ["przelew", "blik", "gotowka", "karta"];
export const paymentMethodLabel: Record<PaymentMethod, string> = {
  przelew: "Przelew",
  gotowka: "Gotówka",
  blik: "BLIK",
  karta: "Karta",
};

export type CostCategory = "materialy" | "robocizna" | "podwykonawca" | "transport" | "inne";
export const COST_CATEGORIES: CostCategory[] = ["materialy", "robocizna", "podwykonawca", "transport", "inne"];
export const costCategoryLabel: Record<CostCategory, string> = {
  materialy: "Materiały",
  robocizna: "Robocizna",
  podwykonawca: "Podwykonawca",
  transport: "Transport",
  inne: "Inne",
};
