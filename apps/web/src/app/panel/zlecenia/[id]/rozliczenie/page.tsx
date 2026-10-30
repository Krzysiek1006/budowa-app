import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { AssigneeIcon } from "@/components/panel/people";
import { Avatar, Card, LoadingList, Money, PaidBar, Stat } from "@/components/panel/primitives";
import { DeleteSubcontractForm, SubcontractForm, SubcontractPaymentForm } from "@/components/panel/subcontractor-forms";
import { TimeEntryForm } from "@/components/panel/team-forms";
import { formatDayShort } from "@/lib/dates";
import { costCategoryLabel, paymentKindLabel, paymentMethodLabel } from "@/lib/labels";
import { formatPLN } from "@/lib/money";
import { earningsCents, formatHours } from "@/lib/payroll";
import { planFeatures } from "@/lib/plans";
import { deleteTimeEntry } from "@/server/actions/team";
import { deleteCost, deletePayment } from "@/server/actions/work";
import { requireUser } from "@/server/auth";
import { getJob, listSubcontractors, listWorkers, ownCosts } from "@/server/queries";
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
  const features = planFeatures(user.company.plan);
  const companyId = user.company.id;
  const [job, today, workers, subcontractors] = await Promise.all([
    getJob(companyId, id),
    todayInPoland(),
    features.workers ? listWorkers(companyId) : Promise.resolve([]),
    features.subcontractors ? listSubcontractors(companyId) : Promise.resolve([]),
  ]);
  if (!job) notFound();
  const f = job.financials;
  const overpaid = f.remainingCents < 0;
  const costs = ownCosts(job.costs);
  const costsCents = costs.reduce((sum, cost) => sum + cost.amountCents, 0);
  const subcontractTotal = job.subcontracts.reduce((sum, s) => sum + Math.max(s.amountCents, s.paidCents), 0);

  // Robocizna pogrupowana po pracownikach.
  const laborByWorker = new Map<string, { name: string; minutes: number; cents: number }>();
  for (const entry of job.timeEntries) {
    const current = laborByWorker.get(entry.workerId) ?? { name: entry.worker.name, minutes: 0, cents: 0 };
    current.minutes += entry.minutes;
    current.cents += earningsCents([entry]);
    laborByWorker.set(entry.workerId, current);
  }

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
            f.totalCostCents === 0
              ? "Brak kosztów. Dodaj materiały i robociznę, żeby zobaczyć zarobek."
              : f.marginPercent !== null
                ? `${f.marginPercent}% wartości netto`
                : undefined
          }
          tone={f.marginCents < 0 ? "danger" : "default"}
        />
      </div>

      <Card title="Wynik zlecenia" description="Kwoty netto: wartość zlecenia minus wszystko, co kosztuje.">
        {f.value.grossCents > 0 ? <PaidBar paidCents={f.paidCents} totalCents={f.value.grossCents} className="mb-4" /> : null}
        <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Wartość zlecenia netto</dt>
            <dd className="font-semibold tabular-nums">{formatPLN(f.value.netCents)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Materiały i inne koszty</dt>
            <dd className="tabular-nums">−{formatPLN(costsCents)}</dd>
          </div>
          {features.workers ? (
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Robocizna z godzin pracowników</dt>
              <dd className="tabular-nums">−{formatPLN(f.laborCents)}</dd>
            </div>
          ) : null}
          {features.subcontractors ? (
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Podwykonawcy, umówione</dt>
              <dd className="tabular-nums">−{formatPLN(subcontractTotal)}</dd>
            </div>
          ) : null}
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2 sm:col-span-2">
            <dt className="font-semibold">Zostaje na zleceniu</dt>
            <dd className={`figure text-2xl ${f.marginCents < 0 ? "text-danger" : ""}`}>{formatPLN(f.marginCents)}</dd>
          </div>
        </dl>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card id="payments" title="Wpłaty klienta" description="Kwoty brutto, tyle, ile wpłynęło od klienta.">
          {job.payments.length ? (
            <ul className="mb-5 divide-y divide-line">
              {job.payments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">
                      {paymentKindLabel[payment.kind]}, {paymentMethodLabel[payment.method]}
                    </p>
                    <p className="text-ink-muted">
                      {formatDayShort(payment.paidOn)}
                      {payment.note ? `, ${payment.note}` : ""}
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

        <Card id="costs" title="Koszty zlecenia" description="Kwoty netto: materiały, transport, inne wydatki.">
          {costs.length ? (
            <ul className="mb-5 divide-y divide-line">
              {costs.map((cost) => (
                <li key={cost.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">{cost.name}</p>
                    <p className="text-ink-muted">
                      {costCategoryLabel[cost.category]}, {formatDayShort(cost.incurredOn)}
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

      {features.workers ? (
        <Card
          id="labor"
          title="Robocizna"
          description="Godziny pracowników przy tym zleceniu, liczone po stawce z dnia wpisu."
          actions={
            <Link href="/panel/pracownicy" className="text-sm font-medium text-ink underline">
              Lista płac
            </Link>
          }
        >
          {laborByWorker.size ? (
            <ul className="mb-5 divide-y divide-line">
              {[...laborByWorker.entries()].map(([workerId, labor]) => (
                <li key={workerId} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <Link href={`/panel/pracownicy/${workerId}`} className="flex min-w-0 items-center gap-3 text-sm no-underline">
                    <Avatar name={labor.name} className="size-8 text-xs" />
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">{labor.name}</span>
                      <span className="block text-ink-muted">{formatHours(labor.minutes)}</span>
                    </span>
                  </Link>
                  <Money cents={labor.cents} className="text-sm font-semibold" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-5 text-sm text-ink-muted">Nikt nie ma jeszcze wpisanych godzin przy tym zleceniu.</p>
          )}
          {job.timeEntries.length ? (
            <details className="mb-5 text-sm">
              <summary className="cursor-pointer text-ink-muted hover:text-ink">Wszystkie wpisy ({job.timeEntries.length})</summary>
              <ul className="mt-2 divide-y divide-line">
                {job.timeEntries.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 py-2">
                    <span>
                      {formatDayShort(entry.workDate)}, {entry.worker.name}, {formatHours(entry.minutes)}
                    </span>
                    <ActionButton
                      action={deleteTimeEntry}
                      fields={{ entryId: entry.id }}
                      label={`Usuń godziny: ${entry.worker.name}, ${formatDayShort(entry.workDate)}`}
                      confirmText="Usunąć ten wpis godzin?"
                      iconOnly
                    >
                      <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                    </ActionButton>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          {workers.length ? (
            <TimeEntryForm workers={workers.map((w) => ({ id: w.id, name: w.name }))} jobs={[]} today={today} fixedJobId={job.id} />
          ) : (
            <p className="text-sm text-ink-muted">
              Dodaj{" "}
              <Link href="/panel/pracownicy" className="text-ink underline">
                pracowników
              </Link>
              , żeby wpisywać ich godziny.
            </p>
          )}
        </Card>
      ) : null}

      {features.subcontractors ? (
        <Card
          id="subcontracts"
          title="Podwykonawcy"
          description="Zakres, umówiona kwota netto i płatności. Płatności liczą się jako koszt zlecenia."
        >
          {job.subcontracts.length ? (
            <ul className="mb-6 space-y-5">
              {job.subcontracts.map((subcontract) => (
                <li key={subcontract.id} className="rounded-md border border-line p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/panel/podwykonawcy/${subcontract.subcontractor.id}`} className="flex min-w-0 items-center gap-3 no-underline">
                      <AssigneeIcon kind="sub" name={subcontract.subcontractor.name} />
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{subcontract.subcontractor.name}</span>
                        <span className="block text-sm text-ink-muted">{subcontract.scope}</span>
                      </span>
                    </Link>
                    <DeleteSubcontractForm
                      subcontractId={subcontract.id}
                      label={`Usuń pracę podwykonawcy: ${subcontract.subcontractor.name}`}
                    />
                  </div>
                  <PaidBar paidCents={subcontract.paidCents} totalCents={subcontract.amountCents} className="mt-3" />
                  <p className="mt-1.5 text-sm text-ink-muted">
                    Zapłacono <span className="font-semibold text-ink tabular-nums">{formatPLN(subcontract.paidCents)}</span> z{" "}
                    {formatPLN(subcontract.amountCents)}, zostało{" "}
                    <span className="font-semibold text-ink tabular-nums">
                      {formatPLN(Math.max(0, subcontract.amountCents - subcontract.paidCents))}
                    </span>
                    .
                  </p>
                  {subcontract.payments.length ? (
                    <ul className="mt-2 space-y-1 text-sm">
                      {subcontract.payments.map((payment) => (
                        <li key={payment.id} className="flex items-center justify-between gap-3">
                          <span className="text-ink-muted">Płatność {formatDayShort(payment.incurredOn)}</span>
                          <span className="flex items-center gap-1">
                            <Money cents={payment.amountCents} className="font-medium" />
                            <ActionButton
                              action={deleteCost}
                              fields={{ costId: payment.id }}
                              label={`Usuń płatność ${formatPLN(payment.amountCents)}`}
                              confirmText="Usunąć tę płatność?"
                              iconOnly
                            >
                              <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                            </ActionButton>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {subcontract.paidCents < subcontract.amountCents ? (
                    <div className="mt-3">
                      <SubcontractPaymentForm subcontractId={subcontract.id} today={today} idPrefix={`subpay-${subcontract.id}`} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-5 text-sm text-ink-muted">Żadna część tego zlecenia nie jest oddana podwykonawcy.</p>
          )}
          {subcontractors.length ? (
            <SubcontractForm
              jobId={job.id}
              subcontractors={subcontractors.map((sub) => ({ id: sub.id, name: sub.name, trade: sub.trade }))}
            />
          ) : (
            <p className="text-sm text-ink-muted">
              Najpierw dodaj{" "}
              <Link href="/panel/podwykonawcy" className="text-ink underline">
                podwykonawcę
              </Link>
              .
            </p>
          )}
        </Card>
      ) : null}
    </div>
  );
}
