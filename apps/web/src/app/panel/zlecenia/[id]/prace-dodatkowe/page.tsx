import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FilePlus2, Send, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { Card, ChangeOrderStatusChip, EmptyState, LoadingList, Money } from "@/components/panel/primitives";
import { ShareLink } from "@/components/panel/share-link";
import { formatDateTime } from "@/lib/dates";
import { plural, vatLabel } from "@/lib/labels";
import { totalsFromNet } from "@/lib/money";
import { deleteChangeOrder, sendChangeOrder } from "@/server/actions/quotes";
import { requireUser } from "@/server/auth";
import { clientPageUrl } from "@/server/origin";
import { getJob } from "@/server/queries";
import { ChangeOrderForm } from "./change-order-form";

export const metadata: Metadata = { title: "Prace dodatkowe" };

type Params = Promise<{ id: string }>;

export default function ChangeOrdersPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={3} />}>
      <ChangeOrders params={params} />
    </Suspense>
  );
}

async function ChangeOrders({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const job = await getJob(user.company.id, id);
  if (!job) notFound();
  const vatRate = job.quote?.vatRate ?? "8";
  const pending = job.changeOrders.filter((order) => order.status === "sent");
  const f = job.financials;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0 space-y-4">
        {pending.length ? (
          <Card
            id="co-share"
            title={`${plural(pending.length, "praca czeka", "prace czekają", "prac czeka")} na potwierdzenie klienta`}
            description="Wyślij klientowi link. Potwierdzi pracę na swojej stronie, a Ty zobaczysz to tutaj."
          >
            <ShareLink
              url={await clientPageUrl(job.clientToken)}
              phone={job.client.phone}
              email={job.client.email}
              subject={`Prace dodatkowe: ${job.title}`}
              message={`Dzień dobry, tu ${user.company.name}. Prosimy o potwierdzenie prac dodatkowych przy zleceniu „${job.title}”:`}
            />
          </Card>
        ) : null}

        {job.changeOrders.length ? (
          <ul className="space-y-3">
            {job.changeOrders.map((order) => {
              const gross = totalsFromNet(order.amountCents, vatRate).grossCents;
              return (
                <li key={order.id} className="rounded-lg border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{order.title}</p>
                      {order.description ? <p className="mt-1 text-sm whitespace-pre-line text-ink-muted">{order.description}</p> : null}
                    </div>
                    <ChangeOrderStatusChip status={order.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                    <p className="text-sm">
                      <Money cents={order.amountCents} className="font-semibold" /> netto
                      <span className="text-ink-muted">
                        , <Money cents={gross} /> z {vatLabel[vatRate]}
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === "draft" ? (
                        <ActionButton action={sendChangeOrder} fields={{ changeOrderId: order.id }} label="Udostępnij klientowi">
                          <Send aria-hidden="true" size={16} strokeWidth={1.75} />
                          Udostępnij klientowi
                        </ActionButton>
                      ) : null}
                      {order.status === "draft" || order.status === "rejected" ? (
                        <ActionButton
                          action={deleteChangeOrder}
                          fields={{ changeOrderId: order.id }}
                          label={`Usuń: ${order.title}`}
                          confirmText="Usunąć tę pracę dodatkową?"
                          iconOnly
                        >
                          <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                        </ActionButton>
                      ) : null}
                    </div>
                  </div>
                  {order.status === "sent" && order.sentAt ? (
                    <p className="mt-2 text-xs text-ink-muted">Udostępniona {formatDateTime(order.sentAt)}.</p>
                  ) : null}
                  {(order.status === "accepted" || order.status === "rejected") && order.decidedAt ? (
                    <p className="mt-2 text-xs text-ink-muted">
                      {order.status === "accepted" ? "Potwierdzona" : "Odrzucona"} przez: {order.decidedName}, {formatDateTime(order.decidedAt)}
                      {order.decidedIp ? `, IP ${order.decidedIp}` : ""}.
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={<FilePlus2 size={20} strokeWidth={1.75} aria-hidden="true" />} title="Brak prac dodatkowych.">
            Gdy klient poprosi o coś spoza oferty, zapisz to tutaj z ceną i daj mu do potwierdzenia, zanim zaczniesz.
          </EmptyState>
        )}

        {f.extrasAccepted.netCents || f.extrasPending.netCents ? (
          <p className="text-sm text-ink-muted">
            Potwierdzone: <Money cents={f.extrasAccepted.grossCents} className="font-semibold text-ink" /> brutto. Czeka na
            klienta: <Money cents={f.extrasPending.grossCents} className="font-semibold text-ink" /> brutto.
          </p>
        ) : null}
      </div>

      <Card id="co-new" title="Nowa praca dodatkowa" className="self-start">
        <ChangeOrderForm jobId={job.id} vatRate={vatRate} />
      </Card>
    </div>
  );
}
