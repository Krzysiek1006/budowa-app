import type { ReactNode } from "react";
import { brand } from "@/content/brand";

type ButtonVariant = "primary" | "accent" | "secondary" | "quiet" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors duration-150 select-none disabled:cursor-not-allowed";

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

const buttonVariants: Record<ButtonVariant, string> = {
  /** Główna akcja formularza: grafit. */
  primary: "bg-ink text-white hover:bg-ink-soft active:bg-ink disabled:bg-muted disabled:text-ink-muted",
  /** Najważniejsza akcja na ekranie (np. nowe zlecenie): kolor odblaskowy, ciemny tekst. */
  accent: "bg-accent text-ink hover:bg-accent-hover active:bg-accent-active disabled:bg-muted disabled:text-ink-muted",
  secondary:
    "border border-line-strong/60 bg-surface text-ink hover:border-line-strong hover:bg-page active:bg-muted disabled:text-ink-muted disabled:hover:bg-surface",
  quiet: "px-2 text-ink underline-offset-4 hover:underline",
  /** Nieodwracalne usunięcie, zawsze po potwierdzeniu. */
  danger: "bg-danger text-white hover:bg-danger/90 active:bg-danger disabled:bg-muted disabled:text-ink-muted",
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
  return text.replace(/(?<=^|[\s(„])([aiouwzAIOUWZ])\s+(?=\S)/g, "$1 ");
}

/** Oznaczone pole do uzupełnienia, np. [TELEFON]. */
export function Placeholder({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-baseline rounded-xs border border-dashed border-line-strong bg-accent-soft px-[0.35em] py-[0.05em] font-semibold whitespace-nowrap text-ink"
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

/**
 * Znak: libella poziomicy na grafitowym kafelku. Pęcherzyk między kreskami,
 * czyli „na poziomie”: robota zrobiona porządnie.
 */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="9" fill="#172031" />
      <rect x="5.25" y="11.25" width="21.5" height="9.5" rx="4.75" fill="none" stroke="#d4f04c" strokeWidth="2.25" />
      <path d="M11.75 13.5v5M20.25 13.5v5" stroke="#d4f04c" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.4" fill="#d4f04c" />
    </svg>
  );
}

export function Wordmark({ className = "", size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <span className={`inline-flex items-center ${size === "lg" ? "gap-2.5" : "gap-2"} ${className}`}>
      <LogoMark className={size === "lg" ? "size-9" : "size-7"} />
      <span className={`wordmark leading-none lowercase ${size === "lg" ? "text-3xl" : "text-2xl"}`}>{brand.name}</span>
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
      <h2 id={id} className="heading text-3xl text-ink md:text-4xl">
        {pl(title)}
      </h2>
      {lead ? <p className="mt-4 text-lg text-ink-muted">{typeof lead === "string" ? pl(lead) : lead}</p> : null}
    </div>
  );
}
