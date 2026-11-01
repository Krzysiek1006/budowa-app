import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Phone, Smartphone, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { MonthNav } from "@/components/panel/month-nav";
import { PlanRequired } from "@/components/panel/plan-required";
import { Avatar, Card, Chip, LoadingList, Money, PageHeader, Stat } from "@/components/panel/primitives";
import { ShareLink } from "@/components/panel/share-link";
import { PayOutForm, TimeEntryForm, WorkerForm, WorkerPaymentForm } from "@/components/panel/team-forms";
import { formatDayShort } from "@/lib/dates";
import { formatPLN } from "@/lib/money";
import { earningsCents, formatHours, formatMonth, isMonth, monthOf } from "@/lib/payroll";
import { planFeatures } from "@/lib/plans";
import { createWorkerAccess, deleteTimeEntry, deleteWorkerPayment, revokeWorkerAccess, setWorkerActive } from "@/server/actions/team";
import { getCurrentOwner, requireUser } from "@/server/auth";
import { workerAccessUrl } from "@/server/origin";
import { getWorker, listCrews, listOpenJobs } from "@/server/queries";
import { todayInPoland } from "@/server/today";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ miesiac?: string | string[] }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentOwner();
  if (!user) return { title: "Pracownik" };
  const today = await todayInPoland();
  const data = await getWorker(user.company.id, id, monthOf(today));
  return { title: data?.worker.name ?? "Pracownik" };
}

export default function WorkerPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <Worker params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Worker({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const user = await requireUser();
  if (!planFeatures(user.company.plan).workers) return <PlanRequired feature="workers" plan={user.company.plan} />;
  const [{ id }, query, today] = await Promise.all([params, searchParams, todayInPoland()]);
  const current = monthOf(today);
  const month = typeof query.miesiac === "string" && isMonth(query.miesiac) && query.miesiac <= current ? query.miesiac : current;
  const companyId = user.company.id;
  const [data, crews, jobs] = await Promise.all([
    getWorker(companyId, id, month),
    planFeatures(user.company.plan).crews ? listCrews(companyId) : Promise.resolve([]),
    listOpenJobs(companyId),
  ]);
  if (!data) notFound();
  const { worker, entries, payments, summary } = data;
  const monthName = formatMonth(month);
  const accessUrl = worker.active && worker.accessToken ? await workerAccessUrl(worker.accessToken) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Link href="/panel/pracownicy" className="text-ink-muted underline">
            Pracownicy
          </Link>
        }
        title={
          <span className="flex items-center gap-3">
            <Avatar name={worker.name} className="size-11 text-base" />
            {worker.name}
          </span>
        }
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{formatPLN(worker.hourlyRateCents)} za godzinę</span>
            {worker.trade ? <span>{worker.trade}</span> : null}
            {worker.crew ? <span>{worker.crew.name}</span> : null}
            {worker.phone ? (
              <a href={`tel:${worker.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 text-ink">
                <Phone aria-hidden="true" size={14} strokeWidth={1.75} />
                {worker.phone}
              </a>
            ) : null}
            {!worker.active ? <Chip tone="muted">nie pracuje</Chip> : null}
          </span>
        }
        actions={<MonthNav basePath={`/panel/pracownicy/${worker.id}`} month={month} current={current} />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Godziny" value={formatHours(summary.minutes)} hint={monthName} />
        <Stat label="Zarobek z godzin" value={<Money cents={summary.earnedCents} />} />
        <Stat label="Zaliczki i wypłaty" value={<Money cents={summary.advancesCents + summary.payoutsCents} />} />
        <Stat
          label="Zostało do wypłaty"
          value={<Money cents={summary.remainingCents} />}
          tone={summary.remainingCents > 0 ? "accent" : summary.remainingCents < 0 ? "danger" : "success"}
          hint={summary.remainingCents < 0 ? "zaliczki są wyższe niż zarobek" : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-6">
          <Card title={`Godziny: ${monthName}`} flush>
            {entries.length ? (
              <ul className="divide-y divide-line">
                {entries.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                    <div className="min-w-0 text-sm">
                      <p className="font-medium">
                        {formatDayShort(entry.workDate)}
                        <span className="font-normal text-ink-muted">, {formatHours(entry.minutes)}</span>
                      </p>
                      <p className="truncate text-ink-muted">
                        {entry.job ? (
                          <Link href={`/panel/zlecenia/${entry.job.id}/rozliczenie`} className="text-ink-muted underline">
                            {entry.job.title}
                          </Link>
                        ) : (
                          (entry.note ?? "Bez zlecenia")
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Money cents={earningsCents([entry])} className="text-sm font-semibold" />
                      <ActionButton
                        action={deleteTimeEntry}
                        fields={{ entryId: entry.id }}
                        label={`Usuń godziny z ${formatDayShort(entry.workDate)}`}
                        confirmText="Usunąć ten wpis godzin?"
                        iconOnly
                      >
                        <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 pb-4 text-sm text-ink-muted sm:px-5">Brak wpisanych godzin w tym miesiącu.</p>
            )}
          </Card>

          <Card title="Zaliczki i wypłaty" description={`Za ${monthName}.`}>
            {payments.length ? (
              <ul className="mb-5 divide-y divide-line">
                {payments.map((payment) => (
                  <li key={payment.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                    <div className="min-w-0 text-sm">
                      <p className="font-medium">{payment.kind === "zaliczka" ? "Zaliczka" : "Wypłata"}</p>
                      <p className="text-ink-muted">
                        {formatDayShort(payment.paidOn)}
                        {payment.note ? `, ${payment.note}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Money cents={payment.amountCents} className="font-semibold" />
                      <ActionButton
                        action={deleteWorkerPayment}
                        fields={{ paymentId: payment.id }}
                        label={`Usuń ${payment.kind === "zaliczka" ? "zaliczkę" : "wypłatę"} ${formatPLN(payment.amountCents)}`}
                        confirmText="Usunąć ten wpis?"
                        iconOnly
                      >
                        <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-5 text-sm text-ink-muted">Brak zaliczek i wypłat w tym miesiącu.</p>
            )}
            <WorkerPaymentForm workerId={worker.id} month={month} today={today} />
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card title={`Wypłata za ${monthName}`}>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">{formatHours(summary.minutes)} z godzin</dt>
                <dd className="tabular-nums">{formatPLN(summary.earnedCents)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Zaliczki</dt>
                <dd className="tabular-nums">−{formatPLN(summary.advancesCents)}</dd>
              </div>
              {summary.payoutsCents ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Wypłacono</dt>
                  <dd className="tabular-nums">−{formatPLN(summary.payoutsCents)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2">
                <dt className="font-semibold">Do wypłaty</dt>
                <dd className="figure text-2xl">{formatPLN(summary.remainingCents)}</dd>
              </div>
            </dl>
            {summary.remainingCents > 0 ? (
              <div className="mt-4">
                <PayOutForm workerId={worker.id} month={month} remainingCents={summary.remainingCents} />
              </div>
            ) : summary.earnedCents > 0 && summary.remainingCents === 0 ? (
              <p className="mt-4 rounded-md bg-success-soft p-3 text-sm" role="status">
                Miesiąc rozliczony: wszystko wypłacone.
              </p>
            ) : null}
          </Card>

          {worker.active ? (
            <Card title="Wpisz godziny">
              <TimeEntryForm
                workers={[]}
                jobs={jobs.map((job) => ({ id: job.id, name: job.title, client: job.client.name }))}
                today={today}
                fixedWorkerId={worker.id}
                compact
              />
            </Card>
          ) : null}

          <Card
            id="worker-access"
            title="Aplikacja dla pracownika"
            description="Pracownik sam wpisuje godziny w telefonie i widzi swoje terminy oraz wypłatę."
          >
            {!worker.active ? (
              <p className="text-sm text-ink-muted">Pracownik nie pracuje, więc dostęp jest wyłączony.</p>
            ) : accessUrl ? (
              <div className="space-y-4">
                <ShareLink
                  url={accessUrl}
                  phone={worker.phone}
                  email={null}
                  subject={`${user.company.name}: Twoje godziny`}
                  message={`Cześć, tu ${user.company.name}. Pod tym linkiem wpisujesz swoje godziny i widzisz terminy:`}
                  label="Link dla pracownika"
                  previewLabel={null}
                />
                <p className="text-xs text-ink-muted">
                  Link działa jak klucz: kto go ma, wpisuje godziny jako {worker.name}. Gdy telefon zginie, utwórz nowy link.
                </p>
                <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                  <ActionButton
                    action={createWorkerAccess}
                    fields={{ workerId: worker.id }}
                    label="Utwórz nowy link"
                    confirmText="Stary link przestanie działać, a pracownik zostanie wylogowany. Utworzyć nowy link?"
                    variant="quiet"
                  />
                  <ActionButton
                    action={revokeWorkerAccess}
                    fields={{ workerId: worker.id }}
                    label="Wyłącz dostęp"
                    confirmText="Wyłączyć dostęp? Link przestanie działać, a pracownik zostanie wylogowany."
                    variant="quiet"
                  />
                </div>
              </div>
            ) : (
              <ActionButton action={createWorkerAccess} fields={{ workerId: worker.id }} label="Utwórz link dla pracownika" variant="primary">
                <Smartphone aria-hidden="true" size={16} strokeWidth={1.75} />
                Utwórz link dla pracownika
              </ActionButton>
            )}
          </Card>

          <Card title="Dane pracownika">
            <WorkerForm
              crews={crews.map((crew) => ({ id: crew.id, name: crew.name }))}
              worker={{
                id: worker.id,
                name: worker.name,
                trade: worker.trade,
                phone: worker.phone,
                hourlyRateCents: worker.hourlyRateCents,
                crewId: worker.crewId,
              }}
            />
            <div className="mt-4 border-t border-line pt-4">
              <ActionButton
                action={setWorkerActive}
                fields={{ workerId: worker.id, active: worker.active ? "0" : "1" }}
                label={worker.active ? "Oznacz, że już nie pracuje" : "Przywróć do zespołu"}
                confirmText={worker.active ? "Oznaczyć, że już nie pracuje? Godziny i wypłaty zostaną w historii." : undefined}
                variant="quiet"
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
