import type { Metadata } from "next";
import { Suspense } from "react";
import { HardHat } from "lucide-react";
import { PlanRequired } from "@/components/panel/plan-required";
import { Card, EmptyState, LoadingList, PageHeader } from "@/components/panel/primitives";
import { planFeatures } from "@/lib/plans";
import { requireUser } from "@/server/auth";
import { listCrews } from "@/server/queries";
import { AddCrewForm, CrewCard } from "./crew-forms";

export const metadata: Metadata = { title: "Ekipy" };

export default function CrewsPage() {
  return (
    <Suspense fallback={<LoadingList rows={3} />}>
      <Crews />
    </Suspense>
  );
}

async function Crews() {
  const user = await requireUser();
  if (!planFeatures(user.company.plan).crews) return <PlanRequired feature="crews" plan={user.company.plan} />;
  const crews = await listCrews(user.company.id);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ekipy"
        description="Ekipę przypisujesz do zlecenia w zakładce „Plan”. Pracowników do ekipy dodajesz na ich stronach."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {crews.length ? (
          <ul className="space-y-4 self-start">
            {crews.map((crew) => (
              <CrewCard
                key={crew.id}
                crew={{ id: crew.id, name: crew.name, members: crew.members, phone: crew.phone }}
                workers={crew.workers}
              />
            ))}
          </ul>
        ) : (
          <EmptyState icon={<HardHat size={20} strokeWidth={1.75} aria-hidden="true" />} title="Nie masz jeszcze ekip.">
            Dodaj ekipę obok, a potem przypisz do niej pracowników.
          </EmptyState>
        )}
        <Card id="crew-new" title="Nowa ekipa" className="self-start">
          <AddCrewForm />
        </Card>
      </div>
    </div>
  );
}
