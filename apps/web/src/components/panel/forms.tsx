"use client";

import { useFormStatus } from "react-dom";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { CircleCheck, Info, TriangleAlert } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import type { FormState } from "@/lib/form-state";

/** Pola formularzy panelu: etykieta nad polem, błąd pod polem, powiązane przez aria. */

const controlClass =
  "w-full min-w-0 rounded-md border bg-surface px-3 text-base text-ink transition-colors placeholder:text-ink-muted/80 hover:border-ink-muted focus:border-ink disabled:bg-muted disabled:text-ink-muted";

function errorProps(id: string, error?: string, hint?: string) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ");
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy || undefined,
    className: `${controlClass} ${error ? "border-danger" : "border-line-strong"}`,
  };
}

function FieldShell({
  id,
  label,
  hint,
  error,
  children,
  optional,
}: {
  id: string;
  label: ReactNode;
  hint?: string;
  error?: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {optional ? <span className="font-normal text-ink-muted"> (opcjonalnie)</span> : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type BaseProps = { id: string; label: ReactNode; hint?: string; error?: string; optional?: boolean };

export function TextField({ id, label, hint, error, optional, className, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const props = errorProps(id, error, hint);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <input id={id} {...rest} {...props} className={`${props.className} h-11 ${className ?? ""}`} />
    </FieldShell>
  );
}

export function SelectField({
  id,
  label,
  hint,
  error,
  optional,
  children,
  ...rest
}: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const props = errorProps(id, error, hint);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <select id={id} {...rest} {...props} className={`${props.className} h-11 pr-8`}>
        {children}
      </select>
    </FieldShell>
  );
}

export function TextAreaField({ id, label, hint, error, optional, ...rest }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const props = errorProps(id, error, hint);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <textarea id={id} rows={3} {...rest} {...props} className={`${props.className} py-2.5`} />
    </FieldShell>
  );
}

export function CheckboxField({
  id,
  label,
  description,
  error,
  ...rest
}: { id: string; label: ReactNode; description?: ReactNode; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          {...rest}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
        />
        <span>
          <span className="block font-medium">{label}</span>
          {description ? <span className="mt-0.5 block text-sm text-ink-muted">{description}</span> : null}
        </span>
      </label>
      {error ? (
        <p id={`${id}-error`} className="mt-1 pl-8 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Przycisk wysyłki, który sam pokazuje, że trwa zapisywanie. */
export function SubmitButton({
  children,
  pendingLabel = "Zapisywanie…",
  variant = "primary",
  size = "md",
  className = "",
  name,
  value,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "accent" | "secondary" | "quiet" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={buttonClasses(variant, size, className)}>
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Komunikat po zapisie: sukces, ostrzeżenie albo błąd ogólny. */
export function FormAlert({ state }: { state: FormState }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {state.message ? (
        <p
          className={`flex gap-2 rounded-md p-3 text-sm ${state.ok ? "bg-success-soft text-ink" : "bg-danger-soft text-ink"}`}
        >
          {state.ok ? (
            <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
          ) : (
            <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-danger" />
          )}
          <span>{state.message}</span>
        </p>
      ) : null}
      {state.warning ? (
        <p className="mt-2 flex gap-2 rounded-md bg-warning-soft p-3 text-sm text-ink">
          <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-warning" />
          <span>{state.warning}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Wartość pola po błędzie walidacji albo wartość początkowa. */
export function valueOf(state: FormState, key: string, fallback?: string | number | null) {
  return state.values?.[key] ?? (fallback === null || fallback === undefined ? "" : String(fallback));
}
