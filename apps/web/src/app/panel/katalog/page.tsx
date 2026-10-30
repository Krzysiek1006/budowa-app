import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, EmptyState, LoadingList, PageHeader } from "@/components/panel/primitives";
import { requireUser } from "@/server/auth";
import { listPriceItems } from "@/server/queries";
import { AddPriceItemForm, PriceItemRow } from "./catalog-forms";

export const metadata: Metadata = { title: "Katalog stawek" };

export default function CatalogPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Katalog stawek"
        description="Twoje ceny netto za jednostkę. Z katalogu dodajesz pozycje do wycen, a w wycenie możesz je jeszcze zmienić. Szkic wyceny z AI bierze cenę z katalogu, gdy znajdzie pasującą pozycję."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Suspense fallback={<LoadingList rows={6} />}>
          <Items />
        </Suspense>
        <Card id="item-new" title="Nowa pozycja" className="self-start">
          <AddPriceItemForm />
        </Card>
      </div>
    </div>
  );
}

async function Items() {
  const user = await requireUser();
  const items = await listPriceItems(user.company.id);
  if (!items.length) {
    return <EmptyState title="Katalog jest pusty.">Dodaj stawki, których używasz najczęściej, np. malowanie za m².</EmptyState>;
  }
  return (
    <div className="self-start overflow-hidden rounded-lg border border-line bg-surface">
      <div
        aria-hidden="true"
        className="hidden grid-cols-[minmax(0,1fr)_7rem_8rem_auto] gap-2 border-b border-line bg-muted px-5 py-2 pr-[4.5rem] text-xs font-semibold text-ink-muted sm:grid"
      >
        <span>Pozycja</span>
        <span>Jednostka</span>
        <span>Cena netto</span>
        <span className="w-[5.5rem]" />
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <PriceItemRow key={item.id} item={{ id: item.id, name: item.name, unit: item.unit, priceCents: item.priceCents }} />
        ))}
      </ul>
      <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">
        Stawki startowe są przykładowe. Zmień je na swoje, zanim wyślesz pierwszą ofertę.
      </p>
    </div>
  );
}
