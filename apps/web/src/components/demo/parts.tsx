"use client";

import type { ReactNode } from "react";
import { CircleCheck, Info, Send, TriangleAlert } from "lucide-react";
import type { OfferStatus } from "./model";

/** Krótkie podświetlenie kwoty po zmianie (nowy klucz = nowa animacja). */
export function Flash({ value, children }: { value: string | number; children: ReactNode }) {
  return (
    <span key={String(value)} className="-mx-1 animate-flash rounded-sm px-1">
      {children}
    </span>
  );
}

const statusStyle: Record<OfferStatus, { label: string; className: string; icon: ReactNode }> = {
  draft: {
    label: "Szkic oferty",
    className: "bg-muted text-ink ring-1 ring-line",
    icon: null,
  },
  sent: {
    label: "Wysłana (symulacja)",
    className: "bg-surface text-ink ring-1 ring-line-strong",
    icon: <Send aria-hidden="true" size={14} strokeWidth={1.75} />,
  },
  accepted: {
    label: "Zaakceptowana (symulacja)",
    className: "bg-success-soft text-success ring-1 ring-success/30",
    icon: <CircleCheck aria-hidden="true" size={14} strokeWidth={1.75} />,
  },
};

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  const style = statusStyle[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-xs font-semibold ${style.className}`}>
      {style.icon}
      <span>
        <span className="sr-only">Status oferty: </span>
        {style.label}
      </span>
    </span>
  );
}

type NoticeTone = "info" | "demo" | "danger" | "success";

const noticeStyle: Record<NoticeTone, { className: string; icon: ReactNode }> = {
  info: {
    className: "border-line-strong bg-surface text-ink",
    icon: <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />,
  },
  demo: {
    className: "border-dashed border-line-strong bg-accent-soft text-ink",
    icon: <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />,
  },
  danger: {
    className: "border-danger/40 bg-danger-soft text-ink",
    icon: <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-danger" />,
  },
  success: {
    className: "border-success/30 bg-success-soft text-ink",
    icon: <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />,
  },
};

export function Notice({ tone = "info", children, className = "" }: { tone?: NoticeTone; children: ReactNode; className?: string }) {
  const style = noticeStyle[tone];
  return (
    <div className={`flex gap-2 rounded-md border p-3 text-sm ${style.className} ${className}`}>
      {style.icon}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function NumberField({
  id,
  label,
  srContext,
  suffix,
  value,
  onChange,
  error,
  labelClassName = "mb-1 block text-xs font-medium text-ink-muted",
}: {
  id: string;
  label: string;
  srContext?: string;
  suffix?: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  labelClassName?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClassName}>
        {label}
        {srContext ? <span className="sr-only">, {srContext}</span> : null}
      </label>
      <div
        className={`flex h-11 items-center rounded-md border bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${
          error ? "border-danger" : "border-line-strong"
        }`}
      >
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          maxLength={10}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-full w-full min-w-0 bg-transparent pl-3 text-right tabular-nums outline-none"
        />
        <span className="shrink-0 pr-3 pl-1.5 text-sm text-ink-muted">{suffix}</span>
      </div>
      {error ? (
        <p id={errorId} className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SumRow({ label, value, strong = false }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "text-base font-semibold text-ink" : "text-ink-muted"}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums text-ink">{value}</dd>
    </div>
  );
}
