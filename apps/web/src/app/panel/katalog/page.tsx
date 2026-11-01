import type { Metadata } from "next";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { Card, EmptyState, LoadingList, PageHeader } from "@/components/panel/primitives";
import { plural } from "@/lib/labels";
import { formatPLN, lineNetCents } from "@/lib/money";
import { deleteQuoteTemplate } from "@/server/actions/quotes";
import { requireUser } from "@/server/auth";
import { listPriceItems, listQuoteTemplates } from "@/server/queries";
import { AddPriceItemForm, PriceItemRow } from "./catalog-forms";

export const metadata: Metadata = { title: "Katalog stawek" };

export default function CatalogPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Katalog stawek"
        description="Twoje ceny netto za jednostkę i szablony wycen. Z katalogu dodajesz pozycje do wycen, a w wycenie możesz je jeszcze zmienić. Szkic wyceny z AI bierze cenę z katalogu, gdy znajdzie pasującą pozycję."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Suspense fallback={<LoadingList rows={6} />}>
          <Items />
        </Suspense>
        <div className="space-y-6 self-start">
          <Card id="item-new" title="Nowa pozycja">
            <AddPriceItemForm />
          </Card>
          <Suspense fallback={<LoadingList rows={3} />}>
            <Templates />
          </Suspense>
        </div>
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

async function Templates() {
  const user = await requireUser();
  const templates = await listQuoteTemplates(user.company.id);
  return (
    <Card
      id="templates"
      title="Szablony wycen"
      description="Gotowe zestawy pozycji. W wycenie wybierz „Wstaw szablon…”, a wszystkie pozycje dodadzą się naraz."
      flush
    >
      {templates.length ? (
        <>
          <ul className="divide-y divide-line">
            {templates.map((template) => {
              const netCents = template.lines.reduce((sum, line) => sum + lineNetCents(line.quantityMilli, line.unitPriceCents), 0);
              return (
                <li key={template.id} className="flex items-center gap-2 px-4 py-3 sm:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{template.name}</p>
                    <p className="text-sm text-ink-muted">
                      {plural(template.lines.length, "pozycja", "pozycje", "pozycji")}, {formatPLN(netCents)} netto
                    </p>
                  </div>
                  <ActionButton
                    action={deleteQuoteTemplate}
                    fields={{ templateId: template.id }}
                    label={`Usuń szablon: ${template.name}`}
                    confirmText={`Usunąć szablon „${template.name}”? Wyceny, do których go wstawiono, się nie zmienią.`}
                    iconOnly
                  >
                    <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                  </ActionButton>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-line px-4 py-3 text-xs text-ink-muted sm:px-5">
            Żeby zmienić szablon, wstaw go do wyceny, popraw pozycje i zapisz pod tą samą nazwą.
          </p>
        </>
      ) : (
        <p className="px-4 pt-1 pb-3 text-sm text-ink-muted sm:px-5">
          Nie masz jeszcze szablonów. W wycenie kliknij „Zapisz jako szablon”, a w kolejnej wycenie wstawisz te pozycje jednym wyborem.
        </p>
      )}
    </Card>
  );
}
