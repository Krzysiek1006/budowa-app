import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CircleCheck, ClipboardCheck, Printer, TriangleAlert } from "lucide-react";
import { HandoverFindings, HandoverScopeList } from "@/components/handover";
import { Card, EmptyState, HandoverStatusChip, LoadingList } from "@/components/panel/primitives";
import { ShareLink } from "@/components/panel/share-link";
import { buttonClasses } from "@/components/ui";
import { formatDateLong, formatDateTime } from "@/lib/dates";
import { handoverScope } from "@/lib/handover";
import { requireUser } from "@/server/auth";
import { clientPageUrl } from "@/server/origin";
import { getJob } from "@/server/queries";
import { todayInPoland } from "@/server/today";
import { HandoverForm } from "./handover-form";

export const metadata: Metadata = { title: "Odbiór" };

type Params = Promise<{ id: string }>;

export default function HandoverPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={3} />}>
      <Handover params={params} />
    </Suspense>
  );
}

async function Handover({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const job = await getJob(user.company.id, id);
  if (!job) notFound();
  const handover = job.handover;
  const started = job.quote?.status === "accepted" || ["accepted", "in_progress", "done", "settled"].includes(job.status);
  if (!handover && !started) {
    return (
      <EmptyState icon={<ClipboardCheck size={20} strokeWidth={1.75} aria-hidden="true" />} title="Protokół odbioru przygotujesz po akceptacji oferty.">
        Gdy skończycie prace, wpiszesz tu dzień odbioru i ewentualne usterki. Klient potwierdzi odbiór na swojej stronie.
      </EmptyState>
    );
  }

  const url = await clientPageUrl(job.clientToken);
  const accepted = handover?.status === "accepted";
  const scope = handoverScope(job.quote?.lines ?? [], job.changeOrders, accepted ? handover.decidedAt : null);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0 space-y-4">
        {accepted && handover.decidedAt ? (
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-success/30 bg-success-soft p-4 text-sm">
            <p className="flex gap-2">
              <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
              <span>
                Odbiór potwierdzony {formatDateTime(handover.decidedAt)} przez: <strong>{handover.decidedName}</strong>.
                {handover.decidedIp ? ` Adres IP: ${handover.decidedIp}.` : ""}
              </span>
            </p>
            <a href={`${url}/protokol`} target="_blank" rel="noreferrer" className={buttonClasses("secondary", "md", "no-underline")}>
              <Printer aria-hidden="true" size={16} strokeWidth={1.75} />
              Protokół do druku
            </a>
          </div>
        ) : null}

        {handover?.clientComment && !accepted ? (
          <div className="rounded-lg border border-danger/40 bg-danger-soft p-4 text-sm">
            <p className="flex gap-2">
              <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-danger" />
              <span>
                Klient zgłosił uwagi
                {handover.decidedAt ? ` ${formatDateTime(handover.decidedAt)}` : ""}
                {handover.decidedName ? ` (${handover.decidedName})` : ""}:
              </span>
            </p>
            <blockquote className="mt-2 border-l-2 border-danger/40 pl-3 whitespace-pre-line">{handover.clientComment}</blockquote>
            <p className="mt-2 text-ink-muted">Popraw protokół, a gdy usterki będą usunięte, udostępnij go ponownie.</p>
          </div>
        ) : null}

        {handover?.status === "sent" ? (
          <Card
            id="handover-share"
            title="Protokół czeka na klienta"
            description="Klient potwierdzi odbiór albo zgłosi uwagi na swojej stronie. Wyślij mu link."
          >
            <ShareLink
              url={url}
              phone={job.client.phone}
              email={job.client.email}
              subject={`Protokół odbioru: ${job.title}`}
              message={`Dzień dobry, tu ${user.company.name}. Prosimy o sprawdzenie i potwierdzenie odbioru prac „${job.title}”:`}
            />
          </Card>
        ) : null}

        {accepted ? (
          <Card id="handover-details" title="Protokół odbioru" actions={<HandoverStatusChip status={handover.status} />}>
            <p className="mb-4 text-sm">
              Dzień odbioru: <strong>{formatDateLong(handover.handoverDate)}</strong>
            </p>
            <HandoverFindings defects={handover.defects} fixBy={handover.fixBy} notes={handover.notes} />
          </Card>
        ) : (
          <Card
            id="handover-form"
            title="Protokół odbioru"
            description="Klient zobaczy go na swojej stronie i potwierdzi odbiór prac albo zgłosi uwagi."
            actions={handover ? <HandoverStatusChip status={handover.status} /> : undefined}
          >
            <HandoverForm
              jobId={job.id}
              status={handover?.status ?? null}
              defaults={{
                handoverDate: handover?.handoverDate ?? (await todayInPoland()),
                defects: handover?.defects ?? "",
                fixBy: handover?.fixBy ?? "",
                notes: handover?.notes ?? "",
              }}
            />
          </Card>
        )}
      </div>

      <Card
        id="handover-scope"
        title="Zakres prac w protokole"
        description="Z oferty i potwierdzonych prac dodatkowych. Zmieniasz go w wycenie i w pracach dodatkowych."
        className="self-start"
      >
        <HandoverScopeList scope={scope} />
      </Card>
    </div>
  );
}
