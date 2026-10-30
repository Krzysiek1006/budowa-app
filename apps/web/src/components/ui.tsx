import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "quiet";
type ButtonSize = "md" | "lg";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors duration-150 select-none disabled:cursor-not-allowed";

const buttonSizes: Record<ButtonSize, string> = {
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-ink hover:bg-accent-hover active:bg-accent-active disabled:bg-muted disabled:text-ink-muted",
  secondary:
    "border border-line-strong bg-surface text-ink hover:bg-muted active:bg-line disabled:text-ink-muted disabled:hover:bg-surface",
  quiet: "px-2 text-ink underline-offset-4 hover:underline",
};

/** Klasy przycisku z DESIGN.md, do użycia na <a> i <button>. */
export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `${buttonBase} ${buttonSizes[size]} ${buttonVariants[variant]} ${extra}`.trim();
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

/**
 * Polska typografia: twarda spacja po jednoliterowych wyrazach (a, i, o, u, w, z),
 * żeby nie zostawały same na końcu wiersza.
 */
export function pl(text: string) {
  return text.replace(/(?<=^|[\s(„])([aiouwzAIOUWZ])\s+(?=\S)/g, "$1\u00a0");
}

/** Oznaczone pole do uzupełnienia, np. [CENA]. */
export function Placeholder({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-baseline rounded-sm border border-dashed border-line-strong bg-accent-soft px-[0.35em] py-[0.05em] font-semibold whitespace-nowrap text-ink"
      title="Pole do uzupełnienia"
    >
      [{label}]<span className="sr-only">, pole do uzupełnienia</span>
    </span>
  );
}

/** Wartość z konfiguracji albo oznaczone pole, gdy jej brakuje. */
export function Fill({ value, label }: { value: string | null | undefined; label: string }) {
  return value ? <>{value}</> : <Placeholder label={label} />;
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden="true" className="size-3 rounded-[2px] bg-accent ring-1 ring-ink/15" />
      <span className="wordmark text-lg leading-none">BUDOWA</span>
    </span>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
}: {
  id: string;
  eyebrow?: ReactNode;
  title: string;
  lead?: ReactNode;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? <div className="mb-4">{eyebrow}</div> : null}
      <h2 id={id} className="heading text-2xl text-ink md:text-3xl">
        {pl(title)}
      </h2>
      {lead ? <p className="mt-4 text-lg text-ink-muted">{typeof lead === "string" ? pl(lead) : lead}</p> : null}
    </div>
  );
}
