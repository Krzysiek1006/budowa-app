import "server-only";
import type { FormState } from "@/lib/form-state";
import { planFeatures, type PlanFeatures } from "@/lib/plans";
import type { CurrentUser } from "./auth";

const featureMessage: Record<keyof PlanFeatures, string> = {
  workers: "Pracownicy są w pakietach Zespół i Firma. Pakiet zmienisz w ustawieniach.",
  crews: "Ekipy są w pakiecie Firma. Pakiet zmienisz w ustawieniach.",
  subcontractors: "Podwykonawcy są w pakiecie Firma. Pakiet zmienisz w ustawieniach.",
};

/** Dla akcji: komunikat, gdy pakiet firmy nie obejmuje funkcji, albo null, gdy wszystko w porządku. */
export function planBlock(user: CurrentUser, feature: keyof PlanFeatures): FormState | null {
  return planFeatures(user.company.plan)[feature] ? null : { ok: false, message: featureMessage[feature] };
}
