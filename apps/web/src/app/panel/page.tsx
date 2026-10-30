import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Card, EmptyState, LoadingList, Money, PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { formatDateLong, formatDateRange, formatDayShort, isoInPoland, weekdayLong } from "@/lib/dates";
import { formatPLN } from "@/lib/money";
import { requireUser } from "@/server/auth";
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
      title={`Dzień dobry, ${user.name}`}
      actions={
        <Link href="/panel/kalendarz" className={buttonClasses("secondary", "md", "no-underline")}>
          Kalendarz ekip
        </Link>
      }
    />
  );
}

function ItemLink({ href, title, meta, aside }: { href: string; title: string; meta?: string; aside?: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center justify-between gap-4 rounded-md px-2 py-2.5 no-underline transition-colors hover:bg-muted"
      >
        <span className="min-w-0">
          <span className="block font-medium text-ink">{title}</span>
          {meta ? <span className="block text-sm text-ink-muted">{meta}</span> : null}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-sm">
          {aside}
          <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
        </span>
      </Link>
    </li>
  );
}

async function Dashboard() {
  const user = await requireUser();
  const today = await todayInPoland();
  const data = await getDashboard(user.company.id, today);
  const waitingCount = data.waitingQuotes.length + data.pendingOrders.length;
  const firstSteps = [
    {
      href: "/panel/ustawienia",
      title: "Uzupełnij dane firmy",
      meta: "Telefon i adres zobaczy klient na ofercie.",
      done: Boolean(user.company.phone || user.company.address),
    },
    {
      href: "/panel/katalog",
      title: "Ustaw swoje stawki",
      meta: "Katalog ma przykładowe ceny. Zmień je na swoje.",
      done: false,
    },
    { href: "/panel/ekipy", title: "Dodaj ekipę", meta: "Żeby planować, kto i kiedy pracuje.", done: data.crewCount > 0 },
    { href: "/panel/zlecenia/nowe", title: "Utwórz pierwsze zlecenie", meta: "Potem wycena i link dla klienta.", done: false },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {data.jobCount === 0 ? (
        <Card title="Pierwsze kroki" description="Kilka minut i możesz wysłać pierwszą wycenę." className="lg:col-span-2">
          <ol className="-mx-2 divide-y divide-line">
            {firstSteps.map((step, index) => (
              <ItemLink
                key={step.href}
                href={step.href}
                title={`${index + 1}. ${step.title}`}
                meta={step.meta}
                aside={step.done ? <span className="text-xs font-semibold text-success">gotowe</span> : undefined}
              />
            ))}
          </ol>
        </Card>
      ) : null}

      <Card title="Dziś na budowach" description={formatDayShort(today)} className="lg:col-span-2">
        {data.todayAssignments.length ? (
          <ul className="-mx-2 divide-y divide-line">
            {data.todayAssignments.map((assignment) => (
              <ItemLink
                key={assignment.id}
                href={`/panel/zlecenia/${assignment.job.id}/plan`}
                title={`${assignment.crew.name}: ${assignment.job.title}`}
                meta={[assignment.job.address, formatDateRange(assignment.startDate, assignment.endDate)].filter(Boolean).join(" · ")}
              />
            ))}
          </ul>
        ) : (
          <EmptyState title="Na dziś nie ma zaplanowanych prac.">
            Terminy ekip ustawisz przy zleceniu, w zakładce „Plan”.
          </EmptyState>
        )}
      </Card>

      <Card title="Czeka na klienta" description={waitingCount ? `${waitingCount} do potwierdzenia` : undefined}>
        {waitingCount ? (
          <ul className="-mx-2 divide-y divide-line">
            {data.waitingQuotes.map((quote) => (
              <ItemLink
                key={quote.id}
                href={`/panel/zlecenia/${quote.job.id}/wycena`}
                title={quote.job.title}
                meta={`${quote.job.client.name} · oferta nr ${quote.number}${quote.sentAt ? `, udostępniona ${formatDayShort(isoInPoland(quote.sentAt))}` : ""}`}
              />
            ))}
            {data.pendingOrders.map((order) => (
              <ItemLink
                key={order.id}
                href={`/panel/zlecenia/${order.job.id}/prace-dodatkowe`}
                title={`Praca dodatkowa: ${order.title}`}
                meta={`${order.job.client.name} · ${order.job.title}`}
                aside={<span className="font-semibold tabular-nums">{formatPLN(order.amountCents)}</span>}
              />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">Nic nie czeka na odpowiedź klienta.</p>
        )}
      </Card>

      <Card title="Nowe zapytania">
        {data.newJobs.length ? (
          <ul className="-mx-2 divide-y divide-line">
            {data.newJobs.map((job) => (
              <ItemLink
                key={job.id}
                href={`/panel/zlecenia/${job.id}/wycena`}
                title={job.title}
                meta={`${job.client.name} · ${
                  job.quote?.status === "draft"
                    ? "wycena w szkicu, udostępnij ją klientowi"
                    : job.quote?.status === "rejected"
                      ? "oferta odrzucona, popraw wycenę"
                      : "przygotuj wycenę"
                }`}
              />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">Brak nowych zapytań bez wyceny.</p>
        )}
      </Card>

      <Card title="Do rozliczenia" description="Zakończone zlecenia, które nie są jeszcze w całości opłacone." className="lg:col-span-2">
        {data.unpaid.length ? (
          <ul className="-mx-2 divide-y divide-line">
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
          <p className="text-sm text-ink-muted">Wszystkie zakończone zlecenia są opłacone.</p>
        )}
      </Card>
    </div>
  );
}

