import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { Card, LoadingList, Money, Stat } from "@/components/panel/primitives";
import { formatDayShort } from "@/lib/dates";
import { costCategoryLabel, paymentKindLabel, paymentMethodLabel } from "@/lib/labels";
import { formatPLN } from "@/lib/money";
import { deleteCost, deletePayment } from "@/server/actions/work";
import { requireUser } from "@/server/auth";
import { getJob } from "@/server/queries";
import { todayInPoland } from "@/server/today";
import { CostForm, PaymentForm } from "./money-forms";

export const metadata: Metadata = { title: "Rozliczenie" };

type Params = Promise<{ id: string }>;

export default function SettlementPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <Settlement params={params} />
    </Suspense>
  );
}

async function Settlement({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const [job, today] = await Promise.all([getJob(user.company.id, id), todayInPoland()]);
  if (!job) notFound();
  const f = job.financials;
  const overpaid = f.remainingCents < 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Wartość zlecenia, brutto"
          value={<Money cents={f.value.grossCents} />}
          hint={
            f.extrasAccepted.grossCents
              ? `oferta ${formatPLN(f.quote.grossCents)} + prace dodatkowe ${formatPLN(f.extrasAccepted.grossCents)}`
              : f.quoteAccepted
                ? "oferta zaakceptowana"
                : "oferta jeszcze niezaakceptowana"
          }
        />
        <Stat label="Wpłacono" value={<Money cents={f.paidCents} />} />
        <Stat
          label={overpaid ? "Nadpłata" : "Zostało do zapłaty"}
          value={<Money cents={Math.abs(f.remainingCents)} />}
          tone={f.remainingCents > 0 ? "accent" : f.value.grossCents > 0 ? "success" : "default"}
        />
        <Stat
          label="Zostaje na zleceniu, netto"
          value={<Money cents={f.marginCents} />}
          hint={
            f.costsCents === 0
              ? "Nie ma jeszcze kosztów. Dodaj materiały i robociznę, żeby zobaczyć zarobek."
              : f.marginPercent !== null
                ? `${f.marginPercent}% wartości netto po kosztach ${formatPLN(f.costsCents)}`
                : `koszty ${formatPLN(f.costsCents)}`
          }
          tone={f.marginCents < 0 ? "danger" : "default"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card id="payments" title="Wpłaty klienta" description="Kwoty brutto, tyle, ile wpłynęło od klienta.">
          {job.payments.length ? (
            <ul className="mb-5 divide-y divide-line">
              {job.payments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">
                      {paymentKindLabel[payment.kind]} · {paymentMethodLabel[payment.method]}
                    </p>
                    <p className="text-ink-muted">
                      {formatDayShort(payment.paidOn)}
                      {payment.note ? ` · ${payment.note}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Money cents={payment.amountCents} className="font-semibold" />
                    <ActionButton
                      action={deletePayment}
                      fields={{ paymentId: payment.id }}
                      label={`Usuń wpłatę ${formatPLN(payment.amountCents)}`}
                      confirmText="Usunąć tę wpłatę?"
                      iconOnly
                    >
                      <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                    </ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-5 text-sm text-ink-muted">Nie ma jeszcze wpłat.</p>
          )}
          <PaymentForm jobId={job.id} today={today} />
        </Card>

        <Card id="costs" title="Koszty zlecenia" description="Kwoty netto: materiały, dniówki, podwykonawcy, transport.">
          {job.costs.length ? (
            <ul className="mb-5 divide-y divide-line">
              {job.costs.map((cost) => (
                <li key={cost.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">{cost.name}</p>
                    <p className="text-ink-muted">
                      {costCategoryLabel[cost.category]} · {formatDayShort(cost.incurredOn)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Money cents={cost.amountCents} className="font-semibold" />
                    <ActionButton
                      action={deleteCost}
                      fields={{ costId: cost.id }}
                      label={`Usuń koszt: ${cost.name}`}
                      confirmText="Usunąć ten koszt?"
                      iconOnly
                    >
                      <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                    </ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-5 text-sm text-ink-muted">Nie ma jeszcze kosztów.</p>
          )}
          <CostForm jobId={job.id} today={today} />
        </Card>
      </div>
    </div>
  );
}
