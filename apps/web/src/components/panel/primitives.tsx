import type { ReactNode } from "react";
import { changeOrderStatusLabel, handoverStatusLabel, jobStatusLabel, offerStatusLabel, type DecisionStatus, type JobStatus } from "@/lib/labels";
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
        {eyebrow ? <div className="mb-1.5 text-sm text-ink-muted">{eyebrow}</div> : null}
        <h1 className="heading text-[1.75rem] leading-tight break-words text-ink sm:text-3xl">{title}</h1>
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
  flush = false,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  id?: string;
  /** Treść bez wewnętrznych marginesów, np. lista od krawędzi do krawędzi. */
  flush?: boolean;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={`rounded-lg border border-line bg-surface ${className}`}>
      {title || actions ? (
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <div className="min-w-0">
            {title ? (
              <h2 id={headingId} className="heading text-lg">
                {title}
              </h2>
            ) : null}
            {description ? <p className="mt-0.5 text-sm text-ink-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={flush ? "pt-2 pb-1" : "px-4 pt-3 pb-4 sm:px-5 sm:pb-5"}>{children}</div>
    </section>
  );
}

export type ChipTone = "neutral" | "warning" | "info" | "accent" | "success" | "muted" | "danger";
type Tone = ChipTone;

const toneClass: Record<Tone, { chip: string; dot: string }> = {
  neutral: { chip: "bg-muted text-ink", dot: "bg-ink-muted" },
  warning: { chip: "bg-warning-soft text-warning", dot: "bg-warning" },
  info: { chip: "bg-info-soft text-info", dot: "bg-info" },
  accent: { chip: "bg-accent text-ink", dot: "bg-ink" },
  success: { chip: "bg-success-soft text-success", dot: "bg-success" },
  muted: { chip: "bg-muted text-ink-muted", dot: "bg-line-strong" },
  danger: { chip: "bg-danger-soft text-danger", dot: "bg-danger" },
};

export function Chip({ children, tone = "neutral", className = "" }: { children: ReactNode; tone?: Tone; className?: string }) {
  const { chip, dot } = toneClass[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full py-0.5 pr-2.5 pl-2 text-xs font-semibold whitespace-nowrap ${chip} ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
      {children}
    </span>
  );
}

/** W realizacji = kolor odblaskowy: ludzie są właśnie na budowie. */
const jobStatusTone: Record<JobStatus, Tone> = {
  new: "neutral",
  quoted: "warning",
  accepted: "info",
  in_progress: "accent",
  done: "success",
  settled: "muted",
  cancelled: "muted",
};

export function JobStatusChip({ status }: { status: JobStatus }) {
  return (
    <Chip tone={jobStatusTone[status]} className={status === "cancelled" ? "line-through" : ""}>
      {jobStatusLabel[status]}
    </Chip>
  );
}

const decisionTone: Record<DecisionStatus, Tone> = {
  draft: "neutral",
  sent: "warning",
  accepted: "success",
  rejected: "danger",
};

export function OfferStatusChip({ status }: { status: DecisionStatus }) {
  return <Chip tone={decisionTone[status]}>{offerStatusLabel[status]}</Chip>;
}

export function ChangeOrderStatusChip({ status }: { status: DecisionStatus }) {
  return <Chip tone={decisionTone[status]}>{changeOrderStatusLabel[status]}</Chip>;
}

export function HandoverStatusChip({ status }: { status: DecisionStatus }) {
  return <Chip tone={decisionTone[status]}>{handoverStatusLabel[status]}</Chip>;
}

export function Money({ cents, className = "" }: { cents: number; className?: string }) {
  return <span className={`whitespace-nowrap tabular-nums ${className}`}>{formatPLN(cents)}</span>;
}

export function EmptyState({
  title,
  children,
  action,
  icon,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed border-line-strong/50 bg-surface px-5 py-8 text-center">
      {icon ? (
        <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-muted text-ink-muted">{icon}</div>
      ) : null}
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
    accent: "bg-accent border-accent",
    danger: "bg-danger-soft border-danger/25",
    success: "bg-success-soft border-success/25",
  };
  return (
    <div className={`rounded-lg border px-4 py-3.5 ${tones[tone]}`}>
      <p className={`text-sm ${tone === "accent" ? "text-ink" : "text-ink-muted"}`}>{label}</p>
      <p className="figure mt-1 text-2xl leading-none">{value}</p>
      {hint ? <p className={`mt-1.5 text-xs ${tone === "accent" ? "text-ink/80" : "text-ink-muted"}`}>{hint}</p> : null}
    </div>
  );
}

const avatarTones = ["bg-accent-soft", "bg-info-soft", "bg-warning-soft", "bg-success-soft", "bg-muted"];

/** Inicjały na kolorowym kółku. Kolor zależy od imienia, więc jest stały dla tej samej osoby. */
export function Avatar({ name, className = "size-9 text-sm" }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-ink ${avatarTones[Math.abs(hash) % avatarTones.length]} ${className}`}
    >
      {initials || "?"}
    </span>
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

/** Pasek postępu wpłat: ile z wartości zlecenia już wpłynęło. */
export function PaidBar({ paidCents, totalCents, className = "" }: { paidCents: number; totalCents: number; className?: string }) {
  const percent = totalCents > 0 ? Math.min(100, Math.max(0, Math.round((paidCents / totalCents) * 100))) : 0;
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-muted ${className}`} role="presentation">
      <div className="h-full rounded-full bg-ink" style={{ width: `${percent}%` }} />
    </div>
  );
}
