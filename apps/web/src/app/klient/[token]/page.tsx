import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CircleCheck, Mail, MapPin, Phone, Printer, TriangleAlert } from "lucide-react";
import { HandoverFindings, HandoverScopeList } from "@/components/handover";
import { Avatar, ChangeOrderStatusChip, Chip, Money, PaidBar, SkeletonBlock, type ChipTone } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { addDays, formatDateLong, formatDateRange, formatDateTime, isoInPoland } from "@/lib/dates";
import { unitLabel, vatLabel, type DecisionStatus, type JobStatus, type Unit } from "@/lib/labels";
import { handoverScope } from "@/lib/handover";
import { formatPLN, formatQuantity, lineNetCents, totalsFromNet } from "@/lib/money";
import { brand } from "@/content/brand";
import { getClientPortal } from "@/server/queries";
import { AcceptQuoteForm, ConfirmHandoverForm, DecideChangeOrderForm, HandoverRemarksForm, PrintButton, RejectQuoteForm } from "./portal-forms";

export const metadata: Metadata = {
  title: "Twoje zlecenie",
  description: "Oferta, prace dodatkowe, terminy i płatności Twojego zlecenia.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Params = Promise<{ token: string }>;

export default function ClientPortalPage({ params }: { params: Params }) {
  return (
    <div className="min-h-dvh">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
            <SkeletonBlock className="h-24" />
            <SkeletonBlock className="h-96" />
          </div>
        }
      >
        <Portal params={params} />
      </Suspense>
    </div>
  );
}

/** Status opisany z perspektywy klienta. Szkic oferty klient widzi jako „w przygotowaniu”. */
function clientStatus(
  jobStatus: JobStatus,
  quoteStatus: DecisionStatus | undefined,
  handoverStatus: DecisionStatus | undefined,
): { label: string; tone: ChipTone } {
  if (handoverStatus === "sent") return { label: "odbiór czeka na Twoje potwierdzenie", tone: "warning" };
  if (handoverStatus === "accepted" && jobStatus !== "settled") return { label: "odbiór potwierdzony", tone: "success" };
  switch (jobStatus) {
    case "in_progress":
      return { label: "prace w toku", tone: "accent" };
    case "done":
      return { label: "prace zakończone", tone: "success" };
    case "settled":
      return { label: "zlecenie rozliczone", tone: "muted" };
    case "accepted":
      return { label: "oferta zaakceptowana", tone: "info" };
    default:
      if (quoteStatus === "sent") return { label: "oferta czeka na Twoją decyzję", tone: "warning" };
      if (quoteStatus === "accepted") return { label: "oferta zaakceptowana", tone: "info" };
      if (quoteStatus === "rejected") return { label: "oferta nieprzyjęta", tone: "danger" };
      return { label: "oferta w przygotowaniu", tone: "neutral" };
  }
}

function quantityText(unit: Unit, quantityMilli: number) {
  return unit === "ryczalt" ? "ryczałt" : `${formatQuantity(quantityMilli)} ${unitLabel[unit]}`;
}

function Section({ title, children, aside, id }: { title: string; children: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-4 rounded-lg border border-line bg-surface print:break-inside-avoid print:border-ink/30">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-6">
        <h2 className="heading text-lg">{title}</h2>
        {aside}
      </div>
      <div className="px-4 py-4 sm:px-6">{children}</div>
    </section>
  );
}

async function Portal({ params }: { params: Params }) {
  const { token } = await params;
  const job = await getClientPortal(token);
  if (!job) notFound();
  const { company, quote, handover, financials: f } = job;
  const vatRate = quote?.vatRate ?? "8";
  const validUntil = quote?.sentAt ? addDays(isoInPoland(quote.sentAt), quote.validDays) : null;
  const offerLabel = quote ? `ofertę nr ${quote.number} na kwotę ${formatPLN(f.quote.grossCents)} brutto` : "";
  const status = clientStatus(job.status, quote?.status, handover?.status);
  const scope = handover
    ? handoverScope(quote?.lines ?? [], job.changeOrders, handover.status === "accepted" ? handover.decidedAt : null)
    : null;
  const defectsToFix = Boolean(handover?.defects?.trim());

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={company.name} className="size-11 text-base print:hidden" />
            <div className="min-w-0">
              <p className="heading text-xl leading-tight">{company.name}</p>
              {company.address ? <p className="text-sm text-ink-muted">{company.address}</p> : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {company.phone ? (
              <a href={`tel:${company.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 text-ink">
                <Phone aria-hidden="true" size={16} strokeWidth={1.75} />
                {company.phone}
              </a>
            ) : null}
            {company.email ? (
              <a href={`mailto:${company.email}`} className="inline-flex items-center gap-1.5 text-ink">
                <Mail aria-hidden="true" size={16} strokeWidth={1.75} />
                {company.email}
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        {job.demo ? (
          <p className="rounded-lg border border-dashed border-line-strong/60 px-4 py-3 text-sm print:hidden">
            <span className="font-semibold">To zlecenie z konta demo.</span>{" "}
            <span className="text-ink-muted">Zostaw zmyślone imię i nazwisko: konto demo oglądają też inni odwiedzający.</span>
          </p>
        ) : null}
        <div>
          <p className="text-sm text-ink-muted">Zlecenie dla: {job.client.name}</p>
          <h1 className="heading mt-1 text-3xl">{job.title}</h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
            <Chip tone={status.tone}>
              <span className="sr-only">Status: </span>
              {status.label}
            </Chip>
            {job.address ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" size={15} strokeWidth={1.75} />
                {job.address}
              </span>
            ) : null}
          </div>
        </div>

        {/* Najważniejsze od razu na górze: kwota i przejście do akceptacji. */}
        {quote?.status === "sent" ? (
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-lg bg-ink p-5 text-white print:hidden">
            <div>
              <p className="text-sm text-white/70">Oferta nr {quote.number}, do zapłaty brutto</p>
              <p className="figure mt-1 text-4xl">{formatPLN(f.quote.grossCents)}</p>
              {validUntil ? <p className="mt-1.5 text-sm text-white/70">Ważna do {formatDateLong(validUntil)}</p> : null}
            </div>
            <a href="#akceptacja" className={buttonClasses("accent", "lg", "no-underline")}>
              Przejdź do akceptacji
            </a>
          </div>
        ) : null}

        {handover?.status === "sent" ? (
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-lg bg-ink p-5 text-white print:hidden">
            <div>
              <p className="text-sm text-white/70">Protokół odbioru prac</p>
              <p className="heading mt-1 text-2xl">Sprawdź prace i potwierdź odbiór</p>
              <p className="mt-1.5 text-sm text-white/70">Dzień odbioru: {formatDateLong(handover.handoverDate)}</p>
            </div>
            <a href="#odbior" className={buttonClasses("accent", "lg", "no-underline")}>
              Przejdź do protokołu
            </a>
          </div>
        ) : null}

        {quote ? (
          <Section
            title={`Oferta nr ${quote.number}`}
            aside={quote.status === "accepted" ? <PrintButton /> : undefined}
          >
            {/* Telefon: pozycje jedna pod drugą. Szerszy ekran i wydruk: tabela. */}
            <ul aria-label="Pozycje oferty" className="-mt-1 divide-y divide-line border-b border-line text-sm sm:hidden print:hidden">
              {quote.lines.map((line) => (
                <li key={line.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="min-w-0">{line.name}</span>
                    <span className="font-semibold whitespace-nowrap tabular-nums">
                      {formatPLN(lineNetCents(line.quantityMilli, line.unitPriceCents))}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                    {line.unit === "ryczalt" && line.quantityMilli === 1000
                      ? "ryczałt, kwota netto"
                      : line.unit === "ryczalt"
                        ? `${formatQuantity(line.quantityMilli)} × ryczałt ${formatPLN(line.unitPriceCents)} netto`
                        : `${quantityText(line.unit, line.quantityMilli)} × ${formatPLN(line.unitPriceCents)} netto`}
                  </p>
                </li>
              ))}
            </ul>
            <table className="hidden w-full text-sm sm:table print:table">
              <caption className="sr-only">Pozycje oferty</caption>
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-muted">
                  <th scope="col" className="py-2 pr-3 font-semibold">Pozycja</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Ilość</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Cena netto</th>
                  <th scope="col" className="py-2 text-right font-semibold">Wartość netto</th>
                </tr>
              </thead>
              <tbody>
                {quote.lines.map((line) => (
                  <tr key={line.id} className="border-b border-line">
                    <td className="py-2.5 pr-3">{line.name}</td>
                    <td className="py-2.5 pr-3 text-right whitespace-nowrap tabular-nums">
                      {quantityText(line.unit, line.quantityMilli)}
                    </td>
                    <td className="py-2.5 pr-3 text-right whitespace-nowrap tabular-nums">{formatPLN(line.unitPriceCents)}</td>
                    <td className="py-2.5 text-right whitespace-nowrap tabular-nums">
                      {formatPLN(lineNetCents(line.quantityMilli, line.unitPriceCents))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Netto</dt>
                <dd className="tabular-nums">{formatPLN(f.quote.netCents)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">{vatLabel[vatRate]}</dt>
                <dd className="tabular-nums">{formatPLN(f.quote.vatCents)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2">
                <dt className="font-semibold">Do zapłaty brutto</dt>
                <dd className="heading text-2xl tabular-nums">{formatPLN(f.quote.grossCents)}</dd>
              </div>
              {quote.depositCents ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Zaliczka po akceptacji</dt>
                  <dd className="tabular-nums">{formatPLN(quote.depositCents)}</dd>
                </div>
              ) : null}
            </dl>
            {quote.terms ? <p className="mt-4 rounded-md bg-page p-3 text-sm whitespace-pre-line">{quote.terms}</p> : null}

            {quote.status === "sent" ? (
              <div id="akceptacja" className="mt-6 scroll-mt-4 space-y-6 border-t border-line pt-6 print:hidden">
                <div>
                  <h3 className="heading text-lg">Akceptacja oferty</h3>
                  {validUntil ? <p className="text-sm text-ink-muted">Oferta jest ważna do {formatDateLong(validUntil)}.</p> : null}
                </div>
                <AcceptQuoteForm token={job.clientToken} offerLabel={offerLabel} demo={job.demo} />
                <details className="rounded-md border border-line p-4">
                  <summary className="cursor-pointer font-semibold">Nie akceptujesz oferty?</summary>
                  <p className="mt-2 text-sm text-ink-muted">
                    Daj znać wykonawcy, zadzwoń albo napisz. Możesz też oznaczyć ofertę jako nieprzyjętą.
                  </p>
                  <div className="mt-3">
                    <RejectQuoteForm token={job.clientToken} demo={job.demo} />
                  </div>
                </details>
              </div>
            ) : null}

            {quote.status === "accepted" && quote.decidedAt ? (
              <p className="mt-6 flex gap-2 rounded-md border border-success/30 bg-success-soft p-3 text-sm">
                <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
                <span>
                  Oferta zaakceptowana {formatDateTime(quote.decidedAt)} przez: <strong>{quote.decidedName}</strong>.
                  {quote.earlyStartRequested ? " Z prośbą o rozpoczęcie prac przed upływem 14 dni." : ""}
                </span>
              </p>
            ) : null}

            {quote.status === "rejected" ? (
              <p className="mt-6 flex gap-2 rounded-md border border-danger/40 bg-danger-soft p-3 text-sm">
                <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-danger" />
                <span>Oferta oznaczona jako nieprzyjęta. Wykonawca może przygotować nową wersję.</span>
              </p>
            ) : null}
          </Section>
        ) : (
          <Section title="Oferta">
            <p className="text-sm text-ink-muted">Wykonawca przygotowuje ofertę. Zobaczysz ją tutaj, gdy będzie gotowa.</p>
          </Section>
        )}

        {job.changeOrders.length ? (
          <Section title="Prace dodatkowe">
            <ul className="space-y-4">
              {job.changeOrders.map((order) => (
                <li key={order.id} className="rounded-md border border-line p-4 print:break-inside-avoid">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{order.title}</p>
                      {order.description ? <p className="mt-1 text-sm whitespace-pre-line text-ink-muted">{order.description}</p> : null}
                    </div>
                    <ChangeOrderStatusChip status={order.status} />
                  </div>
                  <p className="mt-2 text-sm">
                    <Money cents={totalsFromNet(order.amountCents, vatRate).grossCents} className="font-semibold" /> brutto
                    <span className="text-ink-muted"> ({formatPLN(order.amountCents)} netto)</span>
                  </p>
                  {order.status === "sent" ? (
                    <div className="mt-4 print:hidden">
                      <DecideChangeOrderForm token={job.clientToken} changeOrderId={order.id} title={order.title} demo={job.demo} />
                    </div>
                  ) : order.decidedAt ? (
                    <p className="mt-2 text-xs text-ink-muted">
                      {order.status === "accepted" ? "Potwierdzona" : "Odrzucona"} przez: {order.decidedName}, {formatDateTime(order.decidedAt)}.
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {handover && scope ? (
          <Section
            id="odbior"
            title="Protokół odbioru"
            aside={
              <a href={`/klient/${job.clientToken}/protokol`} className={buttonClasses("secondary", "md", "no-underline print:hidden")}>
                <Printer aria-hidden="true" size={16} strokeWidth={1.75} />
                Protokół do druku
              </a>
            }
          >
            <p className="text-sm">
              Dzień odbioru: <strong>{formatDateLong(handover.handoverDate)}</strong>
            </p>
            <div className="mt-4">
              <h3 className="mb-2 text-sm font-semibold">Zakres prac</h3>
              <HandoverScopeList scope={scope} />
            </div>
            <div className="mt-5">
              <HandoverFindings defects={handover.defects} fixBy={handover.fixBy} notes={handover.notes} />
            </div>

            {handover.status === "sent" ? (
              <div className="mt-6 space-y-6 border-t border-line pt-6 print:hidden">
                <div>
                  <h3 className="heading text-lg">Potwierdzenie odbioru</h3>
                  <p className="text-sm text-ink-muted">Sprawdź prace na miejscu. Jeśli wszystko się zgadza, potwierdź odbiór.</p>
                </div>
                <ConfirmHandoverForm
                  token={job.clientToken}
                  demo={job.demo}
                  version={handover.updatedAt.getTime()}
                  confirmLabel={
                    defectsToFix
                      ? `Potwierdzam odbiór prac opisanych w protokole. Usterki z listy wykonawca usunie${
                          handover.fixBy ? ` do ${formatDateLong(handover.fixBy)}` : ""
                        }.`
                      : "Potwierdzam odbiór prac opisanych w protokole, bez zastrzeżeń."
                  }
                />
                <details className="rounded-md border border-line p-4">
                  <summary className="cursor-pointer font-semibold">Masz zastrzeżenia?</summary>
                  <p className="mt-2 text-sm text-ink-muted">
                    Opisz, co trzeba poprawić. Wykonawca zobaczy to u siebie i przygotuje poprawiony protokół.
                  </p>
                  <div className="mt-3">
                    <HandoverRemarksForm token={job.clientToken} demo={job.demo} />
                  </div>
                </details>
              </div>
            ) : null}

            {handover.status === "accepted" && handover.decidedAt ? (
              <p className="mt-6 flex gap-2 rounded-md border border-success/30 bg-success-soft p-3 text-sm">
                <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
                <span>
                  Odbiór potwierdzony {formatDateTime(handover.decidedAt)} przez: <strong>{handover.decidedName}</strong>.
                </span>
              </p>
            ) : null}

            {handover.status === "rejected" ? (
              <div className="mt-6 rounded-md border border-warning/40 bg-warning-soft p-3 text-sm">
                <p className="flex gap-2">
                  <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-warning" />
                  <span>
                    Uwagi zgłoszone{handover.decidedAt ? ` ${formatDateTime(handover.decidedAt)}` : ""}. Wykonawca przygotuje
                    poprawiony protokół.
                  </span>
                </p>
                {handover.clientComment ? <p className="mt-2 pl-6 whitespace-pre-line">{handover.clientComment}</p> : null}
              </div>
            ) : null}
          </Section>
        ) : null}

        {job.assignments.length ? (
          <Section title="Termin prac">
            <ul className="space-y-1 text-sm">
              {job.assignments.map((assignment, index) => (
                <li key={index} className="font-medium">
                  {formatDateRange(assignment.startDate, assignment.endDate)}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {quote ? (
          <Section title="Płatności">
            <dl className="grid gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-ink-muted">Wartość zlecenia</dt>
                <dd className="text-lg font-semibold tabular-nums">{formatPLN(f.value.grossCents)}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-muted">Wpłacono</dt>
                <dd className="text-lg font-semibold tabular-nums">{formatPLN(f.paidCents)}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-muted">Zostało do zapłaty</dt>
                <dd className="text-lg font-semibold tabular-nums">{formatPLN(Math.max(0, f.remainingCents))}</dd>
              </div>
            </dl>
            {f.value.grossCents > 0 ? <PaidBar paidCents={f.paidCents} totalCents={f.value.grossCents} className="mt-4" /> : null}
          </Section>
        ) : null}

        {job.events.length ? (
          <Section title="Historia">
            <ol className="space-y-3 text-sm">
              {job.events.map((event) => (
                <li key={event.id} className="grid gap-0.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-4">
                  <span className="text-ink-muted tabular-nums">{formatDateTime(event.createdAt)}</span>
                  <span>{event.message}</span>
                </li>
              ))}
            </ol>
          </Section>
        ) : null}

        <section className="rounded-lg border border-dashed border-line-strong p-4 text-sm text-ink-muted sm:p-6">
          <h2 className="font-semibold text-ink">Prawo odstąpienia od umowy</h2>
          <p className="mt-1">
            Jeśli zawierasz umowę jako konsument, możesz od niej odstąpić w ciągu 14 dni od akceptacji oferty, bez podawania
            przyczyny. Wystarczy wiadomość do wykonawcy
            {company.email ? `, np. na adres ${company.email}` : ""}. Jeśli poprosisz o rozpoczęcie prac przed upływem tego
            terminu, a potem odstąpisz od umowy, zapłacisz za prace wykonane do tej chwili.
          </p>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-3xl px-4 py-6 text-xs text-ink-muted sm:px-6">
          {[company.name, company.address, company.nip ? `NIP ${company.nip}` : null].filter(Boolean).join(", ")}
          <p className="mt-1">
            Strona zlecenia przygotowana w programie {brand.name}.{" "}
            <Link href="/polityka-prywatnosci" className="text-ink underline print:hidden">
              Polityka prywatności programu
            </Link>
          </p>
        </div>
      </footer>
    </>
  );
}
