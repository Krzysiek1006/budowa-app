import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Mail, Phone, Plus } from "lucide-react";
import { Avatar, Card, EmptyState, JobStatusChip, LoadingList, PageHeader } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { getCurrentOwner, requireUser } from "@/server/auth";
import { getClient } from "@/server/queries";
import { ClientForm } from "../client-form";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentOwner();
  const client = user ? await getClient(user.company.id, id) : null;
  return { title: client?.name ?? "Klient" };
}

export default function ClientPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<LoadingList rows={4} />}>
      <ClientDetail params={params} />
    </Suspense>
  );
}

async function ClientDetail({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const client = await getClient(user.company.id, id);
  if (!client) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Link href="/panel/klienci" className="text-ink-muted underline">
            Klienci
          </Link>
        }
        title={
          <span className="flex items-center gap-3">
            <Avatar name={client.name} className="size-11 text-base" />
            {client.name}
          </span>
        }
        description={
          client.phone || client.email || client.address ? (
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {client.phone ? (
                <a href={`tel:${client.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 text-ink">
                  <Phone aria-hidden="true" size={14} strokeWidth={1.75} />
                  {client.phone}
                </a>
              ) : null}
              {client.email ? (
                <a href={`mailto:${client.email}`} className="inline-flex items-center gap-1 break-all text-ink">
                  <Mail aria-hidden="true" size={14} strokeWidth={1.75} />
                  {client.email}
                </a>
              ) : null}
              {client.address ? <span>{client.address}</span> : null}
            </span>
          ) : undefined
        }
        actions={
          <Link href={`/panel/zlecenia/nowe?klient=${client.id}`} className={buttonClasses("primary", "md", "no-underline")}>
            <Plus aria-hidden="true" size={18} strokeWidth={2} />
            Nowe zlecenie
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card id="client-jobs" title="Zlecenia" className="self-start">
          {client.jobs.length ? (
            <ul className="-mx-2 divide-y divide-line">
              {client.jobs.map((job) => (
                <li key={job.id}>
                  <Link
                    href={`/panel/zlecenia/${job.id}`}
                    className="flex items-center justify-between gap-3 rounded-md px-2 py-2.5 no-underline hover:bg-muted"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">{job.title}</span>
                      {job.address ? <span className="block truncate text-sm text-ink-muted">{job.address}</span> : null}
                    </span>
                    <JobStatusChip status={job.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Ten klient nie ma jeszcze zleceń." />
          )}
        </Card>
        <Card id="client-edit" title="Dane klienta" className="self-start">
          <ClientForm client={client} />
        </Card>
      </div>
    </div>
  );
}
