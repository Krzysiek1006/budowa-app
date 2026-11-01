import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight, Download, UserRound } from "lucide-react";
import { MonthNav } from "@/components/panel/month-nav";
import { PlanRequired } from "@/components/panel/plan-required";
import { Avatar, Card, EmptyState, LoadingList, Money, PageHeader, SkeletonBlock, Stat } from "@/components/panel/primitives";
import { TimeEntryForm, WorkerForm } from "@/components/panel/team-forms";
import { buttonClasses } from "@/components/ui";
import { formatPLN } from "@/lib/money";
import { formatHours, formatMonth, isMonth, monthOf } from "@/lib/payroll";
import { planFeatures } from "@/lib/plans";
import { requireUser } from "@/server/auth";
import { getPayrollMonth, listCrews, listOpenJobs } from "@/server/queries";
import { todayInPoland } from "@/server/today";

export const metadata: Metadata = { title: "Pracownicy" };

type SearchParams = Promise<{ miesiac?: string | string[] }>;

export default function WorkersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <SkeletonBlock className="h-16" />
          <LoadingList rows={4} />
        </div>
      }
    >
      <Workers searchParams={searchParams} />
    </Suspense>
  );
}

async function Workers({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  if (!planFeatures(user.company.plan).workers) return <PlanRequired feature="workers" plan={user.company.plan} />;
  const [today, params] = await Promise.all([todayInPoland(), searchParams]);
  const current = monthOf(today);
  const month = typeof params.miesiac === "string" && isMonth(params.miesiac) && params.miesiac <= current ? params.miesiac : current;
  const companyId = user.company.id;
  const features = planFeatures(user.company.plan);
  const [payroll, crews, jobs] = await Promise.all([
    getPayrollMonth(companyId, month),
    features.crews ? listCrews(companyId) : Promise.resolve([]),
    listOpenJobs(companyId),
  ]);
  const active = payroll.rows.filter((row) => row.worker.active);
  const total = payroll.total;
  const monthName = formatMonth(month);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pracownicy"
        description={`Godziny, zaliczki i wypłaty za ${monthName}.`}
        actions={<MonthNav basePath="/panel/pracownicy" month={month} current={current} />}
      />

      {payroll.rows.length ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Godziny razem" value={formatHours(total.minutes)} hint={`${active.length} w zespole`} />
            <Stat label="Zarobek z godzin" value={<Money cents={total.earnedCents} />} />
            <Stat label="Zaliczki i wypłaty" value={<Money cents={total.advancesCents + total.payoutsCents} />} />
            <Stat
              label="Zostało do wypłaty"
              value={<Money cents={Math.max(0, total.remainingCents)} />}
              hint={total.remainingCents > 0 ? "na koniec miesiąca" : "wszystko wypłacone"}
              tone={total.remainingCents > 0 ? "accent" : "success"}
            />
          </div>

          <Card
            title={`Lista płac: ${monthName}`}
            actions={
              <a
                href={`/panel/pracownicy/eksport?miesiac=${month}`}
                download={`lista-plac-${month}.csv`}
                className={buttonClasses("secondary", "md", "no-underline")}
              >
                <Download aria-hidden="true" size={16} strokeWidth={1.75} />
                Pobierz do Excela
              </a>
            }
            flush
          >
            {/* Komputer: tabela. */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <caption className="sr-only">Godziny i wypłaty pracowników za {monthName}</caption>
                <thead>
                  <tr className="border-b border-line text-left text-xs text-ink-muted">
                    <th scope="col" className="px-5 py-2.5 font-medium">
                      Pracownik
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Stawka
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Godziny
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Zarobek
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Zaliczki
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Wypłacono
                    </th>
                    <th scope="col" className="px-5 py-2.5 text-right font-medium">
                      Do wypłaty
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {payroll.rows.map(({ worker, summary }) => (
                    <tr key={worker.id} className="transition-colors hover:bg-page">
                      <th scope="row" className="px-5 py-3 text-left font-normal">
                        <Link href={`/panel/pracownicy/${worker.id}${month === current ? "" : `?miesiac=${month}`}`} className="flex items-center gap-3 no-underline">
                          <Avatar name={worker.name} />
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">
                              {worker.name}
                              {!worker.active ? <span className="font-normal text-ink-muted"> (nie pracuje)</span> : null}
                            </span>
                            <span className="block text-xs text-ink-muted">
                              {[worker.trade, worker.crew?.name].filter(Boolean).join(", ") || "bez opisu"}
                            </span>
                          </span>
                        </Link>
                      </th>
                      <td className="px-3 py-3 text-right tabular-nums">{formatPLN(worker.hourlyRateCents)}/h</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatHours(summary.minutes)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatPLN(summary.earnedCents)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatPLN(summary.advancesCents)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatPLN(summary.payoutsCents)}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        <span className={summary.remainingCents < 0 ? "text-danger" : ""}>{formatPLN(summary.remainingCents)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-line font-semibold">
                    <th scope="row" className="px-5 py-3 text-left">
                      Razem
                    </th>
                    <td />
                    <td className="px-3 py-3 text-right tabular-nums">{formatHours(total.minutes)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatPLN(total.earnedCents)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatPLN(total.advancesCents)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatPLN(total.payoutsCents)}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatPLN(total.remainingCents)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            {/* Telefon: karty. */}
            <ul className="divide-y divide-line md:hidden">
              {payroll.rows.map(({ worker, summary }) => (
                <li key={worker.id}>
                  <Link
                    href={`/panel/pracownicy/${worker.id}${month === current ? "" : `?miesiac=${month}`}`}
                    className="flex items-center gap-3 px-4 py-3 no-underline"
                  >
                    <Avatar name={worker.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{worker.name}</span>
                      <span className="block text-xs text-ink-muted">
                        {formatHours(summary.minutes)} po {formatPLN(worker.hourlyRateCents)}, zaliczki {formatPLN(summary.advancesCents)}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block text-xs text-ink-muted">do wypłaty</span>
                      <span className="block font-semibold tabular-nums">{formatPLN(summary.remainingCents)}</span>
                    </span>
                    <ChevronRight aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </>
      ) : (
        <EmptyState icon={<UserRound size={20} strokeWidth={1.75} aria-hidden="true" />} title="Nie masz jeszcze pracowników.">
          Dodaj pracownika ze stawką za godzinę. Potem wpisujesz godziny, a program liczy, ile mu wypłacić na koniec miesiąca.
        </EmptyState>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {active.length ? (
          <Card title="Wpisz godziny" description="Pracownik, dzień i liczba godzin. Zlecenie, żeby koszt robocizny trafił do jego rozliczenia.">
            <TimeEntryForm
              workers={active.map(({ worker }) => ({ id: worker.id, name: worker.name }))}
              jobs={jobs.map((job) => ({ id: job.id, name: job.title, client: job.client.name }))}
              today={today}
              compact
            />
          </Card>
        ) : null}
        <Card title="Dodaj pracownika">
          <WorkerForm crews={crews.map((crew) => ({ id: crew.id, name: crew.name }))} />
        </Card>
      </div>
    </div>
  );
}
