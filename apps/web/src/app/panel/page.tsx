import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ChevronRight, Plus, Sparkles } from "lucide-react";
import { AssigneeIcon, assigneeOf } from "@/components/panel/people";
import { Card, Chip, EmptyState, LoadingList, Money, PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { ReminderButtons } from "@/components/panel/reminder-buttons";
import { RevenueChart } from "@/components/panel/revenue-chart";
import { buttonClasses } from "@/components/ui";
import { addDays, formatDateLong, formatDateRange, formatDayShort, isoInPoland, weekdayLong, type ISODate } from "@/lib/dates";
import { plural } from "@/lib/labels";
import { formatPLN } from "@/lib/money";
import { formatMonth } from "@/lib/payroll";
import { planFeatures } from "@/lib/plans";
import { daysSinceContact, reminderMessage, reminderSubject, REMIND_AFTER_DAYS, type ReminderTopic } from "@/lib/reminders";
import { aiConfigured } from "@/server/ai-config";
import { requireUser } from "@/server/auth";
import { siteOrigin } from "@/server/origin";
import { getDashboard } from "@/server/queries";
import { todayInPoland } from "@/server/today";

export const metadata: Metadata = { title: "Pulpit" };

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<SkeletonBlock className="h-16" />}>
        <Greeting />
      </Suspense>
      <Suspense fallback={<LoadingList rows={4} />}>
        <Dashboard />
      </Suspense>
    </div>
  );
}

async function Greeting() {
  const user = await requireUser();
  const today = await todayInPoland();
  const weekday = weekdayLong(today);
  return (
    <PageHeader
      eyebrow={`${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${formatDateLong(today)}`}
      title={`Dzień dobry, ${user.name.split(" ")[0]}`}
      actions={
        <>
          <Link href="/panel/kalendarz" className={buttonClasses("secondary", "md", "no-underline")}>
            Kalendarz
          </Link>
          <Link href="/panel/zlecenia/nowe" className={buttonClasses("primary", "md", "no-underline")}>
            <Plus aria-hidden="true" size={18} strokeWidth={2} />
            Nowe zlecenie
          </Link>
        </>
      }
    />
  );
}

function ItemLink({ href, title, meta, aside, lead }: { href: string; title: string; meta?: ReactNode; aside?: ReactNode; lead?: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center justify-between gap-4 px-4 py-3 no-underline transition-colors hover:bg-page sm:px-5"
      >
        <span className="flex min-w-0 items-center gap-3">
          {lead}
          <span className="min-w-0">
            <span className="block font-medium text-ink">{title}</span>
            {meta ? <span className="block text-sm text-ink-muted">{meta}</span> : null}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-sm">
          {aside}
          <ChevronRight aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
        </span>
      </Link>
    </li>
  );
}

async function Dashboard() {
  const user = await requireUser();
  const today = await todayInPoland();
  const data = await getDashboard(user.company.id, user.company.plan, today);
  const features = planFeatures(user.company.plan);
  const origin = await siteOrigin();
  // Jak na stronie wyceny: w produkcji bez klucza nie ma AI (lokalnie jest przykład bez AI), więc nie obiecujemy go na pulpicie.
  const aiOff = !aiConfigured() && process.env.NODE_ENV === "production";
  const firstSteps = [
    {
      href: "/panel/ustawienia",
      title: "Uzupełnij dane firmy",
      meta: "Telefon i adres zobaczy klient na ofercie.",
      done: Boolean(user.company.phone || user.company.address),
    },
    { href: "/panel/katalog", title: "Ustaw swoje stawki", meta: "Katalog ma przykładowe ceny. Zmień je na swoje.", done: false },
    ...(features.workers
      ? [{ href: "/panel/pracownicy", title: "Dodaj pracowników", meta: "Ze stawką za godzinę, żeby liczyć wypłaty.", done: data.workerCount > 0 }]
      : []),
    {
      href: "/panel/zlecenia/nowe",
      title: "Utwórz pierwsze zlecenie",
      meta: aiOff ? "Potem wycena z katalogu stawek i link dla klienta." : "Potem wycena, także z AI, i link dla klienta.",
      done: false,
    },
  ];

  return (
    <div className="space-y-6">
      {data.jobCount === 0 ? (
        <Card title="Pierwsze kroki" description="Kilka minut i możesz wysłać pierwszą wycenę." flush>
          <ol className="divide-y divide-line">
            {firstSteps.map((step, index) => (
              <ItemLink
                key={step.href}
                href={step.href}
                title={step.title}
                meta={step.meta}
                lead={
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      step.done ? "bg-success-soft text-success" : "bg-muted text-ink"
                    }`}
                  >
                    {step.done ? "✓" : index + 1}
                  </span>
                }
              />
            ))}
          </ol>
        </Card>
      ) : null}

      {/* Wskaźniki: jeden wyróżniony (pieniądze do zebrania), reszta spokojna. */}
      <div className="grid gap-4 md:grid-cols-12">
        <Link
          href="/panel/zlecenia"
          className="group flex flex-col justify-between rounded-xl bg-accent p-5 text-ink no-underline transition-colors hover:bg-accent-hover md:col-span-6 sm:p-6"
        >
          <span className="text-[0.9375rem] font-medium">Do zebrania od klientów</span>
          <span className="figure mt-3 block text-5xl leading-none">{formatPLN(data.collectableCents)}</span>
          <span className="mt-3 flex items-center justify-between gap-3 text-sm">
            <span>
              {data.collectableJobs
                ? `${plural(data.collectableJobs, "zaakceptowane zlecenie", "zaakceptowane zlecenia", "zaakceptowanych zleceń")}`
                : "Wszystko zapłacone"}
            </span>
            <ChevronRight aria-hidden="true" size={18} strokeWidth={2} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Tile
          className="md:col-span-3"
          href="/panel/zlecenia?status=quoted"
          label="Oferty u klientów"
          value={formatPLN(data.waitingQuotesCents)}
          hint={data.waitingQuotes.length ? plural(data.waitingQuotes.length, "oferta czeka", "oferty czekają", "ofert czeka") : "Żadna oferta nie czeka"}
        />
        {data.payrollRemainingCents !== null ? (
          <Tile
            className="md:col-span-3"
            href={data.payrollMonth === data.month ? "/panel/pracownicy" : `/panel/pracownicy?miesiac=${data.payrollMonth}`}
            label={`Do wypłaty za ${formatMonth(data.payrollMonth).split(" ")[0]}`}
            value={formatPLN(data.payrollRemainingCents)}
            hint={data.payrollWorkers ? plural(data.payrollWorkers, "pracownik", "pracowników", "pracowników") : "Nic do wypłaty"}
          />
        ) : (
          <Tile
            className="md:col-span-3"
            href="/panel/zlecenia?status=in_progress"
            label="W realizacji"
            value={String(data.inProgressCount)}
            hint={plural(data.inProgressCount, "zlecenie", "zlecenia", "zleceń")}
          />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card title="Dziś na budowach" description={formatDayShort(today)} className="lg:col-span-7" flush>
          {data.todayAssignments.length ? (
            <ul className="divide-y divide-line">
              {data.todayAssignments.map((assignment) => {
                const who = assigneeOf(assignment);
                return (
                  <ItemLink
                    key={assignment.id}
                    href={`/panel/zlecenia/${assignment.job.id}/plan`}
                    lead={<AssigneeIcon kind={who.kind} name={who.name} />}
                    title={assignment.job.title}
                    meta={
                      <>
                        <span className="font-medium text-ink">{who.name}</span>
                        {assignment.job.address ? <>, {assignment.job.address}</> : null}
                        <span className="block">{formatDateRange(assignment.startDate, assignment.endDate)}</span>
                      </>
                    }
                  />
                );
              })}
            </ul>
          ) : (
            <div className="px-4 pb-4 sm:px-5">
              <EmptyState title="Na dziś nie ma zaplanowanych prac.">Terminy ustawisz przy zleceniu, w zakładce „Plan”.</EmptyState>
            </div>
          )}
        </Card>

        <Card title="Wpłaty od klientów" description="Ostatnie 6 miesięcy, kwoty brutto w złotych" className="lg:col-span-5">
          <RevenueChart data={data.revenue} current={data.month} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <WaitingForClient data={data} today={today} companyName={user.company.name} origin={origin} />

        <Card title="Nowe zapytania" flush>
          {data.newJobs.length ? (
            <ul className="divide-y divide-line">
              {data.newJobs.map((job) => (
                <ItemLink
                  key={job.id}
                  href={`/panel/zlecenia/${job.id}/wycena`}
                  title={job.title}
                  meta={`${job.client.name}: ${
                    job.quote?.status === "draft"
                      ? "wycena w szkicu, udostępnij ją klientowi"
                      : job.quote?.status === "rejected"
                        ? "oferta odrzucona, popraw wycenę"
                        : "przygotuj wycenę"
                  }`}
                  aside={
                    job.quote || aiOff ? undefined : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-ink">
                        <Sparkles aria-hidden="true" size={12} strokeWidth={2} />
                        AI
                      </span>
                    )
                  }
                />
              ))}
            </ul>
          ) : (
            <p className="px-4 pb-4 text-sm text-ink-muted sm:px-5">Brak nowych zapytań bez wyceny.</p>
          )}
        </Card>
      </div>

      <Card title="Do rozliczenia" description="Zakończone zlecenia, które nie są jeszcze w całości opłacone." flush>
        {data.unpaid.length ? (
          <ul className="divide-y divide-line">
            {data.unpaid.map((job) => (
              <ItemLink
                key={job.id}
                href={`/panel/zlecenia/${job.id}/rozliczenie`}
                title={job.title}
                meta={job.client.name}
                aside={
                  <span className="text-right">
                    <span className="block text-xs text-ink-muted">zostało</span>
                    <Money cents={job.financials.remainingCents} className="font-semibold" />
                  </span>
                }
              />
            ))}
          </ul>
        ) : (
          <p className="px-4 pb-4 text-sm text-ink-muted sm:px-5">Wszystkie zakończone zlecenia są opłacone.</p>
        )}
      </Card>
    </div>
  );
}

function Tile({ href, label, value, hint, className = "" }: { href: string; label: string; value: string; hint: string; className?: string }) {
  return (
    <Link
      href={href}
      className={`group flex flex-col justify-between rounded-xl border border-line bg-surface p-5 no-underline transition-colors hover:border-line-strong/50 ${className}`}
    >
      <span className="text-[0.9375rem] text-ink-muted">{label}</span>
      <span className="figure mt-3 block text-3xl leading-none text-ink">{value}</span>
      <span className="mt-3 text-sm text-ink-muted">{hint}</span>
    </Link>
  );
}

/**
 * Sprawy czekające na klienta. Po kilku dniach bez odpowiedzi idą na górę z przyciskami przypomnienia:
 * SMS, WhatsApp albo e-mail z gotowym tekstem i linkiem do strony klienta.
 */
function WaitingForClient({
  data,
  today,
  companyName,
  origin,
}: {
  data: Awaited<ReturnType<typeof getDashboard>>;
  today: ISODate;
  companyName: string;
  origin: string;
}) {
  const items = [
    ...data.waitingQuotes.map((quote) => ({
      id: quote.id,
      kind: "quote" as const,
      href: `/panel/zlecenia/${quote.job.id}/wycena`,
      title: quote.job.title,
      meta: `${quote.job.client.name}, oferta nr ${quote.number}${quote.sentAt ? ` z ${formatDayShort(isoInPoland(quote.sentAt))}` : ""}`,
      aside: null as ReactNode,
      job: quote.job,
      sentAt: quote.sentAt,
      remindedAt: quote.remindedAt,
      topic: {
        kind: "quote",
        number: quote.number,
        jobTitle: quote.job.title,
        validUntil: quote.sentAt ? addDays(isoInPoland(quote.sentAt), quote.validDays) : null,
      } as ReminderTopic | null,
      label: `oferta nr ${quote.number}, ${quote.job.client.name}`,
    })),
    ...data.pendingOrders.map((order) => ({
      id: order.id,
      kind: "changeOrder" as const,
      href: `/panel/zlecenia/${order.job.id}/prace-dodatkowe`,
      title: `Praca dodatkowa: ${order.title}`,
      meta: `${order.job.client.name}, ${order.job.title}`,
      aside: <span className="font-semibold tabular-nums">{formatPLN(order.amountCents)}</span>,
      job: order.job,
      sentAt: order.sentAt,
      remindedAt: order.remindedAt,
      topic: { kind: "changeOrder", title: order.title, jobTitle: order.job.title } as ReminderTopic | null,
      label: `praca dodatkowa ${order.title}, ${order.job.client.name}`,
    })),
    ...data.openHandovers.map((handover) => ({
      id: handover.id,
      kind: "handover" as const,
      href: `/panel/zlecenia/${handover.job.id}/odbior`,
      title: `Odbiór: ${handover.job.title}`,
      meta: `${handover.job.client.name}, ${
        handover.status === "rejected" ? "klient zgłosił uwagi, popraw protokół" : "protokół czeka na potwierdzenie"
      }`,
      aside: null as ReactNode,
      job: handover.job,
      sentAt: handover.sentAt,
      remindedAt: handover.remindedAt,
      // Przy uwagach klienta ruch jest po stronie szefa, więc bez przypomnienia.
      topic: handover.status === "sent" ? ({ kind: "handover", jobTitle: handover.job.title } as ReminderTopic) : null,
      label: `odbiór ${handover.job.title}, ${handover.job.client.name}`,
    })),
  ].map((item) => {
    const days = item.topic ? daysSinceContact(item.sentAt, item.remindedAt, today) : null;
    return { ...item, days, due: days !== null && days >= REMIND_AFTER_DAYS };
  });
  const dueCount = items.filter((item) => item.due).length;

  return (
    <Card
      title="Czeka na klienta"
      description={
        items.length
          ? `${plural(items.length, "sprawa", "sprawy", "spraw")}${dueCount ? `, ${dueCount} do przypomnienia` : ""}`
          : undefined
      }
      flush
    >
      {items.length ? (
        <ul className="divide-y divide-line">
          {[...items.filter((item) => item.due), ...items.filter((item) => !item.due)].map((item) =>
            item.due && item.topic && item.days !== null ? (
              <li key={item.id} className="px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5">
                  <Link href={item.href} className="min-w-0 no-underline">
                    <span className="block font-medium text-ink">{item.title}</span>
                    <span className="block text-sm text-ink-muted">
                      {item.meta}
                      {item.remindedAt ? `, przypomniano ${formatDayShort(isoInPoland(item.remindedAt))}` : ""}
                    </span>
                  </Link>
                  <Chip tone="warning">{item.days} dni bez odpowiedzi</Chip>
                </div>
                <div className="mt-2.5">
                  <ReminderButtons
                    kind={item.kind}
                    id={item.id}
                    phone={item.job.client.phone}
                    email={item.job.client.email}
                    subject={reminderSubject(item.topic)}
                    text={`${reminderMessage(companyName, item.topic, today)} ${origin}/klient/${item.job.clientToken}`}
                    label={item.label}
                  />
                </div>
              </li>
            ) : (
              <ItemLink key={item.id} href={item.href} title={item.title} meta={item.meta} aside={item.aside} />
            ),
          )}
        </ul>
      ) : (
        <p className="px-4 pb-4 text-sm text-ink-muted sm:px-5">Nic nie czeka na odpowiedź klienta.</p>
      )}
    </Card>
  );
}
