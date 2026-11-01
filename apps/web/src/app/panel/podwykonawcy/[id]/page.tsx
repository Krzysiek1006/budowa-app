import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Mail, Phone } from "lucide-react";
import { PlanRequired } from "@/components/panel/plan-required";
import { Card, EmptyState, JobStatusChip, LoadingList, Money, PageHeader, PaidBar, Stat } from "@/components/panel/primitives";
import { DeleteSubcontractorForm, SubcontractorForm } from "@/components/panel/subcontractor-forms";
import { formatDayShort } from "@/lib/dates";
import { formatPLN } from "@/lib/money";
import { planFeatures } from "@/lib/plans";
import { getCurrentOwner, requireUser } from "@/server/auth";
import { getSubcontractor } from "@/server/queries";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentOwner();
  const subcontractor = user ? await getSubcontractor(user.company.id, id) : null;
  return { title: subcontractor?.name ?? "Podwykonawca" };
}

export default function SubcontractorPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <Subcontractor params={params} />
    </Suspense>
  );
}

async function Subcontractor({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  if (!planFeatures(user.company.plan).subcontractors) return <PlanRequired feature="subcontractors" plan={user.company.plan} />;
  const sub = await getSubcontractor(user.company.id, id);
  if (!sub) notFound();
  const agreed = sub.subcontracts.reduce((sum, s) => sum + s.amountCents, 0);
  const paid = sub.subcontracts.reduce((sum, s) => sum + s.paidCents, 0);
  const unpaid = sub.subcontracts.reduce((sum, s) => sum + Math.max(0, s.amountCents - s.paidCents), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Link href="/panel/podwykonawcy" className="text-ink-muted underline">
            Podwykonawcy
          </Link>
        }
        title={sub.name}
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {sub.trade ? <span>{sub.trade}</span> : null}
            {sub.phone ? (
              <a href={`tel:${sub.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 text-ink">
                <Phone aria-hidden="true" size={14} strokeWidth={1.75} />
                {sub.phone}
              </a>
            ) : null}
            {sub.email ? (
              <a href={`mailto:${sub.email}`} className="inline-flex items-center gap-1 text-ink">
                <Mail aria-hidden="true" size={14} strokeWidth={1.75} />
                {sub.email}
              </a>
            ) : null}
            {sub.nip ? <span>NIP {sub.nip}</span> : null}
          </span>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Umówione" value={<Money cents={agreed} />} />
        <Stat label="Zapłacone" value={<Money cents={paid} />} />
        <Stat label="Do zapłaty" value={<Money cents={unpaid} />} tone={unpaid > 0 ? "accent" : "default"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card title="Prace przy zleceniach" flush className="self-start">
          {sub.subcontracts.length ? (
            <ul className="divide-y divide-line">
              {sub.subcontracts.map((subcontract) => (
                <li key={subcontract.id} className="space-y-2 px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/panel/zlecenia/${subcontract.job.id}/rozliczenie`} className="font-semibold text-ink underline">
                        {subcontract.job.title}
                      </Link>
                      <p className="text-sm text-ink-muted">{subcontract.scope}</p>
                    </div>
                    <JobStatusChip status={subcontract.job.status} />
                  </div>
                  <PaidBar paidCents={subcontract.paidCents} totalCents={subcontract.amountCents} />
                  <p className="text-sm text-ink-muted">
                    Zapłacono <span className="font-semibold text-ink tabular-nums">{formatPLN(subcontract.paidCents)}</span> z{" "}
                    {formatPLN(subcontract.amountCents)} netto
                    {subcontract.payments.length
                      ? `, ostatnio ${formatDayShort(subcontract.payments[0].incurredOn)}`
                      : ""}
                    .
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 pb-4 sm:px-5">
              <EmptyState title="Brak prac przy zleceniach.">
                Dodasz je w zleceniu, w zakładce „Rozliczenie”, razem z umówioną kwotą.
              </EmptyState>
            </div>
          )}
        </Card>

        <Card title="Dane podwykonawcy" className="self-start">
          <SubcontractorForm subcontractor={sub} />
          <div className="mt-4 border-t border-line pt-4">
            <DeleteSubcontractorForm subcontractorId={sub.id} name={sub.name} />
          </div>
        </Card>
      </div>
    </div>
  );
}
