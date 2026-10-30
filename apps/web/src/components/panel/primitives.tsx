import type { ReactNode } from "react";
import { changeOrderStatusLabel, jobStatusLabel, offerStatusLabel, type DecisionStatus, type JobStatus } from "@/lib/labels";
import { formatPLN } from "@/lib/money";

/** Wspólne elementy panelu. Bez hooków, działają w komponentach serwera i klienta. */

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-1 text-sm text-ink-muted">{eyebrow}</div> : null}
        <h1 className="heading text-2xl break-words text-ink sm:text-3xl">{title}</h1>
        {description ? <div className="mt-1.5 text-ink-muted">{description}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
  className = "",
  id,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  id?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={`rounded-lg border border-line bg-surface ${className}`}>
      {title || actions ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            {title ? (
              <h2 id={headingId} className="text-lg font-semibold">
                {title}
              </h2>
            ) : null}
            {description ? <p className="mt-0.5 text-sm text-ink-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className="px-4 py-4 sm:px-5">{children}</div>
    </section>
  );
}

const jobStatusTone: Record<JobStatus, string> = {
  new: "bg-surface text-ink ring-1 ring-line-strong",
  quoted: "bg-muted text-ink",
  accepted: "bg-accent-soft text-ink ring-1 ring-accent/60",
  in_progress: "bg-ink text-page",
  done: "bg-success-soft text-success",
  settled: "bg-muted text-ink-muted",
  cancelled: "bg-muted text-ink-muted line-through",
};

export function JobStatusChip({ status }: { status: JobStatus }) {
  return <Chip className={jobStatusTone[status]}>{jobStatusLabel[status]}</Chip>;
}

const decisionTone: Record<DecisionStatus, string> = {
  draft: "bg-muted text-ink",
  sent: "bg-accent-soft text-ink ring-1 ring-accent/60",
  accepted: "bg-success-soft text-success",
  rejected: "bg-danger-soft text-danger",
};

export function OfferStatusChip({ status }: { status: DecisionStatus }) {
  return <Chip className={decisionTone[status]}>{offerStatusLabel[status]}</Chip>;
}

export function ChangeOrderStatusChip({ status }: { status: DecisionStatus }) {
  return <Chip className={decisionTone[status]}>{changeOrderStatusLabel[status]}</Chip>;
}

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

export function Money({ cents, className = "" }: { cents: number; className?: string }) {
  return <span className={`whitespace-nowrap tabular-nums ${className}`}>{formatPLN(cents)}</span>;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line-strong bg-surface px-5 py-8 text-center">
      <p className="font-semibold">{title}</p>
      {children ? <div className="mx-auto mt-1 max-w-md text-sm text-ink-muted">{children}</div> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "accent" | "danger" | "success";
}) {
  const tones = {
    default: "bg-surface border-line",
    accent: "bg-accent-soft border-accent/50",
    danger: "bg-danger-soft border-danger/30",
    success: "bg-success-soft border-success/30",
  };
  return (
    <div className={`rounded-lg border px-4 py-3 ${tones[tone]}`}>
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="heading mt-0.5 text-xl tabular-nums">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}

export function SkeletonBlock({ className = "h-24" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-muted ${className}`} />;
}

export function LoadingList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Wczytywanie">
      {Array.from({ length: rows }, (_, index) => (
        <SkeletonBlock key={index} className="h-16" />
      ))}
    </div>
  );
}

export function DefinitionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[minmax(8rem,auto)_1fr]">
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-ink-muted">{item.label}</dt>
          <dd className="font-medium break-words">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
