import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { AssigneeIcon, assigneeOf } from "@/components/panel/people";
import { Card, Chip, EmptyState, LoadingList, Money, OfferStatusChip, PaidBar, Stat } from "@/components/panel/primitives";
import { ShareLink } from "@/components/panel/share-link";
import { formatDateRange, formatDateTime, workingDays, workingDaysLabel } from "@/lib/dates";
import { jobDeletionSummary } from "@/lib/job-deletion";
import { plural } from "@/lib/labels";
import { requireUser } from "@/server/auth";
import { clientPageUrl } from "@/server/origin";
import { getJob } from "@/server/queries";
import { DeleteJobForm } from "./delete-job-form";
import { JobDetailsForm } from "./job-details-form";

type Params = Promise<{ id: string }>;

export default function JobOverviewPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <Overview params={params} />
    </Suspense>
  );
}

async function Overview({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const job = await getJob(user.company.id, id);
  if (!job) notFound();
  const f = job.financials;
  const url = await clientPageUrl(job.clientToken);
  const pendingOrders = job.changeOrders.filter((order) => order.status === "sent").length;
  const deletion = jobDeletionSummary({
    quoteNumber: job.quote?.number ?? null,
    quoteAccepted: job.quote?.status === "accepted",
    changeOrders: job.changeOrders.length,
    payments: job.payments.length,
    paymentsCents: job.payments.reduce((sum, payment) => sum + payment.amountCents, 0),
    costs: job.costs.length,
    subcontracts: job.subcontracts.length,
    assignments: job.assignments.length,
    handover: Boolean(job.handover),
    workMinutes: job.timeEntries.reduce((sum, entry) => sum + entry.minutes, 0),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Wartość, brutto" value={<Money cents={f.value.grossCents} />} hint={f.quoteAccepted ? "oferta zaakceptowana" : "według wyceny"} />
          <Stat label="Wpłacono" value={<Money cents={f.paidCents} />} />
          <Stat label="Zostało" value={<Money cents={Math.max(0, f.remainingCents)} />} tone={f.remainingCents > 0 && f.paidCents > 0 ? "accent" : "default"} />
          <Stat
            label="Oferta"
            value={job.quote ? <OfferStatusChip status={job.quote.status} /> : <span className="text-base">brak</span>}
            hint={pendingOrders ? plural(pendingOrders, "praca dodatkowa czeka", "prace dodatkowe czekają", "prac dodatkowych czeka") : undefined}
          />
        </div>
        {f.value.grossCents > 0 ? (
          <div>
            <PaidBar paidCents={f.paidCents} totalCents={f.value.grossCents} />
            <p className="mt-1.5 text-xs text-ink-muted">
              Wpłacono {Math.min(100, Math.round((f.paidCents / f.value.grossCents) * 100))}% wartości zlecenia.
            </p>
          </div>
        ) : null}

        <Card
          id="client-page"
          title="Strona dla klienta"
          description="Klient widzi tu ofertę, prace dodatkowe i protokół odbioru do potwierdzenia, terminy i wpłaty. Link działa bez logowania."
        >
          <ShareLink
            url={url}
            phone={job.client.phone}
            email={job.client.email}
            subject={`${job.title}: szczegóły zlecenia`}
            message={`Dzień dobry, tu ${user.company.name}. Szczegóły zlecenia „${job.title}”:`}
          />
        </Card>

        <Card id="job-details" title="Dane zlecenia">
          <JobDetailsForm job={job} />
        </Card>

        <DeleteJobForm jobId={job.id} removed={deletion.removed} kept={deletion.kept} />
      </div>

      <div className="min-w-0 space-y-6">
        <Card id="client" title="Klient">
          <p className="font-semibold">
            <Link href={`/panel/klienci/${job.client.id}`} className="text-ink underline">
              {job.client.name}
            </Link>
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {job.client.phone ? (
              <li className="flex items-center gap-2">
                <Phone aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
                <a href={`tel:${job.client.phone.replace(/[^\d+]/g, "")}`} className="text-ink">
                  {job.client.phone}
                </a>
              </li>
            ) : null}
            {job.client.email ? (
              <li className="flex items-center gap-2">
                <Mail aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
                <a href={`mailto:${job.client.email}`} className="break-all text-ink">
                  {job.client.email}
                </a>
              </li>
            ) : null}
            {job.address ? (
              <li className="flex items-center gap-2">
                <MapPin aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink"
                >
                  {job.address}
                </a>
              </li>
            ) : null}
          </ul>
        </Card>

        <Card
          id="schedule"
          title="Terminy"
          actions={
            <Link href={`/panel/zlecenia/${job.id}/plan`} className="text-sm font-medium text-ink underline">
              Zaplanuj
            </Link>
          }
        >
          {job.assignments.length ? (
            <ul className="space-y-3 text-sm">
              {job.assignments.map((assignment) => {
                const who = assigneeOf(assignment);
                return (
                  <li key={assignment.id} className="flex gap-3">
                    <AssigneeIcon kind={who.kind} name={who.name} />
                    <span className="min-w-0">
                      <span className="block font-semibold">{who.name}</span>
                      <span className="block text-ink-muted">
                        {formatDateRange(assignment.startDate, assignment.endDate)},{" "}
                        {workingDaysLabel(workingDays(assignment.startDate, assignment.endDate))}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="Bez terminu.">Ustaw daty w zakładce „Plan”.</EmptyState>
          )}
        </Card>

        <Card id="history" title="Historia">
          {job.events.length ? (
            <ol className="space-y-3 text-sm">
              {job.events.map((event) => (
                <li key={event.id}>
                  <p>{event.message}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    {formatDateTime(event.createdAt)}
                    {event.visibleToClient ? <Chip tone="muted">widzi klient</Chip> : null}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-ink-muted">Brak wpisów.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
