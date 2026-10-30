import Link from "next/link";
import { Lock } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import { planInfo, type Plan, type PlanFeatures } from "@/lib/plans";
import { EmptyState, PageHeader } from "./primitives";

const sections: Record<keyof PlanFeatures, { title: string; text: string }> = {
  workers: {
    title: "Pracownicy",
    text: "Pracownicy ze stawką godzinową, godziny, zaliczki i wypłaty są w pakietach Zespół i Firma.",
  },
  crews: {
    title: "Ekipy",
    text: "Ekipy z przypisanymi pracownikami są w pakiecie Firma.",
  },
  subcontractors: {
    title: "Podwykonawcy",
    text: "Podwykonawcy z umówionymi kwotami i płatnościami są w pakiecie Firma.",
  },
};

/** Sekcja spoza pakietu firmy: mówimy wprost, w którym pakiecie jest, zamiast udawać, że strony nie ma. */
export function PlanRequired({ feature, plan }: { feature: keyof PlanFeatures; plan: Plan }) {
  const section = sections[feature];
  return (
    <div className="space-y-6">
      <PageHeader title={section.title} />
      <EmptyState
        icon={<Lock size={18} strokeWidth={1.75} aria-hidden="true" />}
        title={`Masz pakiet ${planInfo[plan].name}.`}
        action={
          <Link href="/panel/ustawienia#plan" className={buttonClasses("primary", "md", "no-underline")}>
            Zmień pakiet
          </Link>
        }
      >
        {section.text}
      </EmptyState>
    </div>
  );
}
