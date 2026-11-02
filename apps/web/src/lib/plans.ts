/**
 * Pakiety. Co firma widzi w menu i co może zapisać, zależy od pakietu.
 * Ceny są na stronie głównej (do uzupełnienia), tu tylko zakres.
 */

export type Plan = "solo" | "zespol" | "firma";
export const PLANS: Plan[] = ["solo", "zespol", "firma"];

export function isPlan(value: unknown): value is Plan {
  return value === "solo" || value === "zespol" || value === "firma";
}

export interface PlanInfo {
  name: string;
  /** Jedno zdanie: dla kogo jest pakiet. */
  forWhom: string;
  /** Co dochodzi w tym pakiecie. */
  features: string[];
}

/** Pozycja o wycenach AI. Bez klucza API na serwerze piszemy przy niej „wkrótce” (`planFeatureList`). */
const AI_QUOTES_FEATURE = "Wyceny z katalogu stawek i wyceny AI";

export const planInfo: Record<Plan, PlanInfo> = {
  solo: {
    name: "Solo",
    forWhom: "Pracujesz sam, bez pracowników.",
    features: [
      "Zlecenia, klienci i kalendarz",
      AI_QUOTES_FEATURE,
      "Strona oferty z akceptacją online",
      "Prace dodatkowe potwierdzane przez klienta",
      "Wpłaty, koszty i wynik na zleceniu",
    ],
  },
  zespol: {
    name: "Zespół",
    forWhom: "Masz kilku pracowników na stawce godzinowej.",
    features: [
      "Wszystko z pakietu Solo",
      "Pracownicy i stawki za godzinę",
      "Godziny pracy przy zleceniach",
      "Zaliczki i wypłata na koniec miesiąca",
      "Robocizna liczona w wyniku zlecenia",
    ],
  },
  firma: {
    name: "Firma",
    forWhom: "Pracujesz ekipami i z podwykonawcami.",
    features: [
      "Wszystko z pakietu Zespół",
      "Ekipy z przypisanymi pracownikami",
      "Podwykonawcy, umówione kwoty i płatności",
      "Kalendarz ekip, pracowników i podwykonawców",
    ],
  },
};

/** Funkcje pakietu do pokazania. `aiSoon`: wyceny AI jeszcze nie działają na tym serwerze. */
export function planFeatureList(plan: Plan, aiSoon: boolean): string[] {
  return planInfo[plan].features.map((feature) =>
    aiSoon && feature === AI_QUOTES_FEATURE ? "Wyceny z katalogu stawek, wyceny AI wkrótce" : feature,
  );
}

export interface PlanFeatures {
  workers: boolean;
  crews: boolean;
  subcontractors: boolean;
}

export function planFeatures(plan: Plan): PlanFeatures {
  return {
    workers: plan !== "solo",
    crews: plan === "firma",
    subcontractors: plan === "firma",
  };
}
