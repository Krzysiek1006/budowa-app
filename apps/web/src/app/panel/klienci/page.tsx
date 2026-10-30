import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, UsersRound } from "lucide-react";
import { Avatar, Card, EmptyState, LoadingList, PageHeader } from "@/components/panel/primitives";
import { plural } from "@/lib/labels";
import { requireUser } from "@/server/auth";
import { listClients } from "@/server/queries";
import { ClientForm } from "./client-form";

export const metadata: Metadata = { title: "Klienci" };

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Klienci" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Suspense fallback={<LoadingList rows={5} />}>
          <ClientsList />
        </Suspense>
        <Card id="client-new" title="Nowy klient" className="self-start">
          <ClientForm />
        </Card>
      </div>
    </div>
  );
}

async function ClientsList() {
  const user = await requireUser();
  const clients = await listClients(user.company.id);
  if (!clients.length) {
    return (
      <EmptyState icon={<UsersRound size={20} strokeWidth={1.75} aria-hidden="true" />} title="Nie masz jeszcze klientów.">
        Dodaj pierwszego klienta albo utwórz zlecenie z nowym klientem.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-line self-start overflow-hidden rounded-lg border border-line bg-surface">
      {clients.map((client) => {
        // „Otwarte” = jeszcze nie rozliczone (zakończone, ale nieopłacone też się liczą).
        const open = client.jobs.filter((job) => job.status !== "settled" && job.status !== "cancelled").length;
        return (
          <li key={client.id}>
            <Link
              href={`/panel/klienci/${client.id}`}
              className="flex items-center gap-3 px-4 py-3 no-underline transition-colors hover:bg-page sm:px-5"
            >
              <Avatar name={client.name} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{client.name}</span>
                <span className="block truncate text-sm text-ink-muted">
                  {[client.phone, client.email, client.address].filter(Boolean).join(", ") || "brak danych kontaktowych"}
                </span>
              </span>
              <span className="shrink-0 text-right text-sm text-ink-muted">
                {plural(client.jobs.length, "zlecenie", "zlecenia", "zleceń")}
                {open ? <span className="block text-xs">{plural(open, "otwarte", "otwarte", "otwartych")}</span> : null}
              </span>
              <ChevronRight aria-hidden="true" size={16} strokeWidth={1.75} className="shrink-0 text-ink-muted" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
