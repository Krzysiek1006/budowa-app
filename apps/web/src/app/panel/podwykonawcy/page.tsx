import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Building2, ChevronRight } from "lucide-react";
import { AssigneeIcon } from "@/components/panel/people";
import { PlanRequired } from "@/components/panel/plan-required";
import { Card, EmptyState, LoadingList, PageHeader } from "@/components/panel/primitives";
import { SubcontractorForm } from "@/components/panel/subcontractor-forms";
import { plural } from "@/lib/labels";
import { formatPLN } from "@/lib/money";
import { planFeatures } from "@/lib/plans";
import { requireUser } from "@/server/auth";
import { listSubcontractors } from "@/server/queries";

export const metadata: Metadata = { title: "Podwykonawcy" };

export default function SubcontractorsPage() {
  return (
    <Suspense fallback={<LoadingList rows={3} />}>
      <Subcontractors />
    </Suspense>
  );
}

async function Subcontractors() {
  const user = await requireUser();
  if (!planFeatures(user.company.plan).subcontractors) return <PlanRequired feature="subcontractors" plan={user.company.plan} />;
  const subcontractors = await listSubcontractors(user.company.id);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Podwykonawcy"
        description="Firmy, którym zlecasz część prac: elektryka, hydraulika, klimatyzacja. Umówiona kwota i płatności przy każdym zleceniu."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <List subcontractors={subcontractors} />
        <Card title="Nowy podwykonawca" className="self-start">
          <SubcontractorForm />
        </Card>
      </div>
    </div>
  );
}

function List({ subcontractors }: { subcontractors: Awaited<ReturnType<typeof listSubcontractors>> }) {
  if (!subcontractors.length) {
    return (
      <EmptyState icon={<Building2 size={20} strokeWidth={1.75} aria-hidden="true" />} title="Nie masz jeszcze podwykonawców.">
        Dodaj firmę obok. Potem przy zleceniu wpiszesz zakres, umówioną kwotę i płatności.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-line self-start overflow-hidden rounded-lg border border-line bg-surface">
      {subcontractors.map((sub) => (
        <li key={sub.id}>
          <Link href={`/panel/podwykonawcy/${sub.id}`} className="flex items-center gap-3 px-4 py-3.5 no-underline transition-colors hover:bg-page">
            <AssigneeIcon kind="sub" name={sub.name} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink">{sub.name}</span>
              <span className="block text-sm text-ink-muted">
                {[sub.trade, sub.openJobs ? plural(sub.openJobs, "otwarte zlecenie", "otwarte zlecenia", "otwartych zleceń") : null]
                  .filter(Boolean)
                  .join(", ") || "bez zleceń"}
              </span>
            </span>
            <span className="text-right text-sm">
              <span className="block text-xs text-ink-muted">do zapłaty</span>
              <span className="block font-semibold tabular-nums">{formatPLN(sub.unpaidCents)}</span>
            </span>
            <ChevronRight aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
