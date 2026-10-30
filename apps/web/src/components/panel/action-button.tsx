"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonClasses } from "@/components/ui";

function Button({
  children,
  label,
  confirmText,
  variant,
  iconOnly,
}: {
  children: ReactNode;
  label: string;
  confirmText?: string;
  variant: "primary" | "secondary" | "quiet";
  iconOnly: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      onClick={(event) => {
        if (confirmText && !window.confirm(confirmText)) event.preventDefault();
      }}
      className={
        iconOnly
          ? "flex size-10 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-muted hover:text-ink disabled:opacity-40"
          : buttonClasses(variant, "md")
      }
    >
      {children}
    </button>
  );
}

/** Mały formularz z jednym przyciskiem (usuń, wyślij), opcjonalnie z potwierdzeniem. */
export function ActionButton({
  action,
  fields,
  label,
  children,
  confirmText,
  variant = "secondary",
  iconOnly = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  fields: Record<string, string>;
  label: string;
  children?: ReactNode;
  confirmText?: string;
  variant?: "primary" | "secondary" | "quiet";
  iconOnly?: boolean;
}) {
  return (
    <form action={action}>
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button label={label} confirmText={confirmText} variant={variant} iconOnly={iconOnly}>
        {children ?? label}
      </Button>
    </form>
  );
}
