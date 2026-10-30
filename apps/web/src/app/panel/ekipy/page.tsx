import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, EmptyState, LoadingList, PageHeader } from "@/components/panel/primitives";
import { requireUser } from "@/server/auth";
import { listCrews } from "@/server/queries";
import { AddCrewForm, CrewCard } from "./crew-forms";

export const metadata: Metadata = { title: "Ekipy" };

export default function CrewsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Ekipy" description="Ekipy przypisujesz do zleceń w zakładce „Plan”. Kalendarz pokazuje, kto gdzie pracuje." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Suspense fallback={<LoadingList rows={3} />}>
          <Crews />
        </Suspense>
        <Card id="crew-new" title="Nowa ekipa" className="self-start">
          <AddCrewForm />
        </Card>
      </div>
    </div>
  );
}

async function Crews() {
  const user = await requireUser();
  const crews = await listCrews(user.company.id);
  if (!crews.length) return <EmptyState title="Nie masz jeszcze ekip.">Dodaj ekipę albo pojedynczego fachowca.</EmptyState>;
  return (
    <ul className="space-y-4 self-start">
      {crews.map((crew) => (
        <CrewCard key={crew.id} crew={{ id: crew.id, name: crew.name, members: crew.members, phone: crew.phone }} />
      ))}
    </ul>
  );
}
