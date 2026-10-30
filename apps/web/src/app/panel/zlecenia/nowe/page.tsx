import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { requireUser } from "@/server/auth";
import { listClients } from "@/server/queries";
import { NewJobForm } from "./new-job-form";

export const metadata: Metadata = { title: "Nowe zlecenie" };

type SearchParams = Promise<{ klient?: string | string[] }>;

export default function NewJobPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Nowe zlecenie"
        description="Wpisz podstawowe dane. Wycenę przygotujesz w następnym kroku."
      />
      <Suspense fallback={<SkeletonBlock className="h-96" />}>
        <FormWithClients searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FormWithClients({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const [clients, params] = await Promise.all([listClients(user.company.id), searchParams]);
  const preselected = typeof params.klient === "string" && clients.some((c) => c.id === params.klient) ? params.klient : undefined;
  return (
    <NewJobForm
      clients={clients.map((client) => ({ id: client.id, name: client.name, address: client.address }))}
      preselectedClientId={preselected}
    />
  );
}
