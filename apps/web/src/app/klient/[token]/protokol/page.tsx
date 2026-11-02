import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { HandoverFindings, HandoverScopeList } from "@/components/handover";
import { SkeletonBlock } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { brand } from "@/content/brand";
import { formatDateLong, formatDateTime, isoInPoland } from "@/lib/dates";
import { handoverScope } from "@/lib/handover";
import { getClientPortal } from "@/server/queries";
import { PrintButton } from "../portal-forms";

export const metadata: Metadata = {
  title: "Protokół odbioru",
  description: "Protokół odbioru prac do wydruku albo zapisania jako PDF.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Params = Promise<{ token: string }>;

export default function HandoverDocumentPage({ params }: { params: Params }) {
  return (
    <div className="min-h-dvh">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl px-4 py-10">
            <SkeletonBlock className="h-[32rem]" />
          </div>
        }
      >
        <HandoverDocument params={params} />
      </Suspense>
    </div>
  );
}

/** Protokół odbioru w formie dokumentu: do wydruku albo zapisania jako PDF z przeglądarki. */
async function HandoverDocument({ params }: { params: Params }) {
  const { token } = await params;
  const job = await getClientPortal(token);
  if (!job?.handover) notFound();
  const { company, quote, handover } = job;
  const accepted = handover.status === "accepted";
  const scope = handoverScope(quote?.lines ?? [], job.changeOrders, accepted ? handover.decidedAt : null);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/klient/${token}`} className={buttonClasses("quiet", "md", "no-underline")}>
          <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.75} />
          Wróć do strony zlecenia
        </Link>
        <PrintButton />
      </div>

      <article className="rounded-lg border border-line bg-surface p-5 sm:p-8 print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <h1 className="heading text-2xl sm:text-3xl">Protokół odbioru prac</h1>
            <p className="mt-1 text-ink-muted">{job.title}</p>
          </div>
          <p className="text-sm">
            Dzień odbioru:
            <strong className="block text-base">{formatDateLong(handover.handoverDate)}</strong>
          </p>
        </header>

        <dl className="grid gap-5 border-b border-line py-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-muted">Wykonawca</dt>
            <dd className="mt-0.5 font-semibold">{company.name}</dd>
            {company.address ? <dd>{company.address}</dd> : null}
            {company.nip ? <dd>NIP {company.nip}</dd> : null}
            {company.phone ? <dd>tel. {company.phone}</dd> : null}
          </div>
          <div>
            <dt className="text-ink-muted">Zamawiający</dt>
            <dd className="mt-0.5 font-semibold">{job.client.name}</dd>
            {job.address ? (
              <>
                <dt className="mt-3 text-ink-muted">Miejsce prac</dt>
                <dd className="mt-0.5">{job.address}</dd>
              </>
            ) : null}
          </div>
        </dl>

        <section className="border-b border-line py-5">
          <h2 className="font-semibold">Zakres prac</h2>
          {quote ? (
            <p className="mt-0.5 mb-3 text-sm text-ink-muted">
              Według oferty nr {quote.number}
              {quote.status === "accepted" && quote.decidedAt ? `, zaakceptowanej ${formatDateLong(isoInPoland(quote.decidedAt))}` : ""}.
            </p>
          ) : (
            <div className="mb-3" />
          )}
          <HandoverScopeList scope={scope} />
        </section>

        <section className="border-b border-line py-5">
          <HandoverFindings defects={handover.defects} fixBy={handover.fixBy} notes={handover.notes} level={2} />
        </section>

        <section className="pt-5 text-sm">
          <h2 className="font-semibold">Potwierdzenie odbioru</h2>
          {accepted && handover.decidedAt ? (
            <p className="mt-1">
              Zamawiający potwierdził odbiór online {formatDateTime(handover.decidedAt)}: <strong>{handover.decidedName}</strong>
              {handover.decidedIp ? `, adres IP ${handover.decidedIp}` : ""}.
            </p>
          ) : handover.status === "rejected" ? (
            <p className="mt-1">
              Zamawiający zgłosił uwagi{handover.decidedAt ? ` ${formatDateTime(handover.decidedAt)}` : ""}. Protokół czeka na poprawki
              wykonawcy.
            </p>
          ) : (
            <p className="mt-1">Czeka na potwierdzenie zamawiającego na stronie zlecenia.</p>
          )}
        </section>
      </article>

      <p className="mt-4 text-xs text-ink-muted">
        Protokół przygotowany w programie {brand.name}. Potwierdzenie online zapisuje imię i nazwisko, datę, godzinę i adres IP.
      </p>
    </main>
  );
}
