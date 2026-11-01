import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ActiveJobTabs } from "@/components/panel/nav";
import { PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { getCurrentOwner, requireUser } from "@/server/auth";
import { getJob } from "@/server/queries";
import { brand } from "@/content/brand";
import { StatusSelect } from "./status-select";

type Params = Promise<{ id: string }>;

/** Tytuł karty: „Malowanie mieszkania · Ekipo”, a w zakładkach „Wycena · Malowanie mieszkania · Ekipo”. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentOwner();
  const job = user ? await getJob(user.company.id, id) : null;
  if (!job) return {};
  return { title: { default: job.title, template: `%s · ${job.title} · ${brand.name}` } };
}

export default function JobLayout({ children, params }: { children: ReactNode; params: Params }) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Suspense fallback={<SkeletonBlock className="h-20" />}>
          <JobHeader params={params} />
        </Suspense>
        <Suspense fallback={<div className="h-11 border-b border-line" />}>
          <JobTabsFor params={params} />
        </Suspense>
      </div>
      {children}
    </div>
  );
}

async function JobHeader({ params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser();
  const job = await getJob(user.company.id, id);
  if (!job) notFound();
  return (
    <PageHeader
      eyebrow={
        <Link href="/panel/zlecenia" className="text-ink-muted underline">
          Zlecenia
        </Link>
      }
      title={job.title}
      description={
        <>
          <Link href={`/panel/klienci/${job.client.id}`} className="font-medium text-ink underline">
            {job.client.name}
          </Link>
          {job.address ? <span>, {job.address}</span> : null}
        </>
      }
      actions={<StatusSelect jobId={job.id} status={job.status} />}
    />
  );
}

async function JobTabsFor({ params }: { params: Params }) {
  const { id } = await params;
  return <ActiveJobTabs jobId={id} />;
}
