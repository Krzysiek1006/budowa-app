import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadingList } from "@/components/panel/primitives";
import { formatDateTime } from "@/lib/dates";
import type { VatRate } from "@/lib/money";
import { aiConfigured } from "@/server/ai";
import { requireUser } from "@/server/auth";
import { clientPageUrl } from "@/server/origin";
import { getJob, listPriceItems, listQuoteTemplates } from "@/server/queries";
import { QuoteEditor } from "./quote-editor";

export const metadata: Metadata = { title: "Wycena" };

/** Szkic wyceny AI ze zdjęciami trwa dłużej niż zwykłe zapytanie; na hostingu nie może go uciąć domyślny limit czasu. */
export const maxDuration = 300;

type Params = Promise<{ id: string }>;

export default function QuotePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <Quote params={params} />
    </Suspense>
  );
}

/** Podpowiedź stawki VAT z rodzaju obiektu i powierzchni. */
function suggestVat(propertyType: string, area: number | null): { rate: VatRate; reason: string } | null {
  if (propertyType === "commercial") return { rate: "23", reason: "lokal użytkowy lub firma" };
  if (propertyType === "flat") {
    if (area !== null && area > 150) return { rate: "8", reason: "8% tylko do 150 m², nadwyżka 23%, sprawdź z księgową" };
    return { rate: "8", reason: "mieszkanie do 150 m²" };
  }
  if (propertyType === "house") {
    if (area !== null && area > 300) return { rate: "8", reason: "8% tylko do 300 m², nadwyżka 23%, sprawdź z księgową" };
    return { rate: "8", reason: "dom do 300 m²" };
  }
  return null;
}

async function Quote({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const [job, catalog, templates] = await Promise.all([
    getJob(user.company.id, id),
    listPriceItems(user.company.id),
    listQuoteTemplates(user.company.id),
  ]);
  if (!job) notFound();
  const quote = job.quote;

  return (
    <QuoteEditor
      key={quote?.status ?? "none"}
      jobId={job.id}
      jobTitle={job.title}
      companyName={user.company.name}
      quote={
        quote
          ? {
              number: quote.number,
              status: quote.status,
              vatRate: quote.vatRate,
              validDays: quote.validDays,
              depositCents: quote.depositCents,
              terms: quote.terms,
              lines: quote.lines.map((line) => ({
                name: line.name,
                unit: line.unit,
                quantityMilli: line.quantityMilli,
                unitPriceCents: line.unitPriceCents,
              })),
              sentLabel: quote.sentAt ? formatDateTime(quote.sentAt) : null,
              decidedLabel: quote.decidedAt ? formatDateTime(quote.decidedAt) : null,
              decidedName: quote.decidedName,
              decidedIp: quote.decidedIp,
              earlyStartRequested: quote.earlyStartRequested,
            }
          : null
      }
      catalog={catalog.map((item) => ({ id: item.id, name: item.name, unit: item.unit, priceCents: item.priceCents }))}
      templates={templates.map((template) => ({
        id: template.id,
        name: template.name,
        lines: template.lines.map(({ name, unit, quantityMilli, unitPriceCents }) => ({ name, unit, quantityMilli, unitPriceCents })),
      }))}
      suggestedVat={suggestVat(job.propertyType, job.usableArea)}
      share={{ url: await clientPageUrl(job.clientToken), phone: job.client.phone, email: job.client.email }}
      // Bez klucza API: w wersji testowej przykład działania, w produkcji tylko informacja.
      ai={aiConfigured() ? "on" : process.env.NODE_ENV !== "production" ? "example" : "off"}
    />
  );
}
