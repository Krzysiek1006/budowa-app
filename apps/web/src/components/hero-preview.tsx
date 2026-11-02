import { Check, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/ui";

/**
 * Pierwszy ekran: szkic wyceny z AI ze zdjęć i opisu, na przykładowych danych.
 * Dla czytników ekranu to jeden obrazek z opisem. Pozycje pojawiają się po kolei, jak przy generowaniu.
 */

type PriceSource = "katalog" | "szacunek";

const lines: { name: string; quantity: string; source: PriceSource; amount: string }[] = [
  { name: "Skucie starych płytek ze ścian i podłogi", quantity: "24 m² × 45,00 zł", source: "katalog", amount: "1 080,00 zł" },
  { name: "Układanie płytek 60×60 na ścianach", quantity: "19 m² × 140,00 zł", source: "katalog", amount: "2 660,00 zł" },
  { name: "Układanie płytek na podłodze", quantity: "5 m² × 150,00 zł", source: "szacunek", amount: "750,00 zł" },
  { name: "Montaż stelaża WC z miską", quantity: "1 szt. × 650,00 zł", source: "szacunek", amount: "650,00 zł" },
  { name: "Wywóz gruzu", quantity: "ryczałt", source: "szacunek", amount: "400,00 zł" },
];

const sourceBadge: Record<PriceSource, { label: string; className: string }> = {
  katalog: { label: "cena z katalogu", className: "bg-success-soft text-success" },
  szacunek: { label: "cena szacunkowa", className: "bg-warning-soft text-warning" },
};

/** Ściana z popękanymi płytkami nad wanną. */
function PhotoWall() {
  return (
    <svg viewBox="0 0 160 120" className="block h-full w-full" aria-hidden="true">
      <rect width="160" height="120" fill="#c3cdd7" />
      <g stroke="#e4e9ee" strokeWidth="1.2">
        {[16, 32, 48, 64].map((y) => (
          <path key={`h${y}`} d={`M0 ${y}H160`} />
        ))}
        {[16, 32, 48, 64, 80, 96, 112, 128, 144].map((x) => (
          <path key={`v${x}`} d={`M${x} 0V80`} />
        ))}
      </g>
      <rect x="96.6" y="32.6" width="14.8" height="14.8" fill="#97a3af" />
      <path d="M40 2l5 11-4 9 6 13-3 8" stroke="#6f7b88" strokeWidth="1.2" fill="none" />
      <rect x="0" y="84" width="160" height="36" fill="#f3f5f7" />
      <rect x="-4" y="78" width="168" height="9" rx="4.5" fill="#ffffff" stroke="#d6dce2" />
      <path d="M131 54v14M125 54h12" stroke="#7d8894" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Podłoga i stary kompakt WC. */
function PhotoFloor() {
  return (
    <svg viewBox="0 0 160 120" className="block h-full w-full" aria-hidden="true">
      <rect width="160" height="74" fill="#dde3e9" />
      <g stroke="#eef2f5" strokeWidth="1.2">
        {[18, 36, 54].map((y) => (
          <path key={`h${y}`} d={`M0 ${y}H160`} />
        ))}
        {[20, 40, 60, 80, 100, 120, 140].map((x) => (
          <path key={`v${x}`} d={`M${x} 0V74`} />
        ))}
      </g>
      <path d="M0 74H160V120H0Z" fill="#aab5c0" />
      <g stroke="#c6cfd8" strokeWidth="1.2">
        {[0, 32, 64, 96, 128, 160].map((x) => (
          <path key={`p${x}`} d={`M${x} 74L${80 + (x - 80) * 2} 120`} />
        ))}
        <path d="M0 88H160M0 104H160" />
      </g>
      <rect x="64" y="34" width="32" height="24" rx="3" fill="#ffffff" stroke="#d2d9e0" />
      <path d="M58 60h44v4c0 12-9 20-22 20s-22-8-22-20z" fill="#ffffff" stroke="#d2d9e0" />
      <path d="M72 83h16l-2 11H74z" fill="#ffffff" stroke="#d2d9e0" />
      <path d="M96 46h22V30" stroke="#8a94a1" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** `aiSoon`: wyceny AI jeszcze nie działają na tym serwerze, więc przykład jest opisany jako funkcja, która dopiero będzie. */
export function HeroPreview({ aiSoon }: { aiSoon: boolean }) {
  return (
    <figure className="m-0 min-w-0">
      <div
        role="img"
        aria-label={`${aiSoon ? "Wyceny AI, funkcja dostępna wkrótce. " : ""}Przykład: szkic wyceny remontu łazienki przygotowany przez AI z dwóch zdjęć i krótkiego opisu. Pięć pozycji, razem 5 540 zł netto. Dwie ceny pochodzą z katalogu stawek, trzy są szacunkowe.`}
        className="overflow-hidden rounded-xl bg-surface shadow-window"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <LogoMark className="size-6 shrink-0" />
          <p className="min-w-0 truncate text-sm">
            <span className="font-semibold">Wycena</span>
            <span className="text-ink-muted">, Łazienka, ul. Polna 12</span>
          </p>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-ink">
            <Sparkles aria-hidden="true" size={13} strokeWidth={2} />
            {aiSoon ? "Szkic z AI, wkrótce" : "Szkic z AI"}
          </span>
        </div>

        <div className="grid sm:grid-cols-[12.5rem_minmax(0,1fr)]">
          <div className="space-y-4 border-b border-line bg-page/60 p-4 sm:border-r sm:border-b-0">
            <div>
              <p className="text-xs font-semibold text-ink-muted">Zdjęcia z oględzin</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="aspect-[4/3] overflow-hidden rounded-sm ring-1 ring-line">
                  <PhotoWall />
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-sm ring-1 ring-line">
                  <PhotoFloor />
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-ink-muted">Opis</p>
              <p className="mt-2 rounded-sm border border-line bg-surface p-2.5 text-sm leading-snug">
                Łazienka ok. 5 m². Skuć stare płytki ze ścian i podłogi, nowe płytki 60×60. WC podwieszane zamiast kompaktu.
              </p>
            </div>
          </div>

          <div className="min-w-0 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold">Proponowane pozycje</p>
              <p className="text-xs text-ink-muted">wszystkie zaznaczone</p>
            </div>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {lines.map((line, index) => (
                <li
                  key={line.name}
                  className="flex animate-fade-in gap-3 py-2.5 [animation-fill-mode:both] motion-reduce:animate-none"
                  style={{ animationDelay: `${250 + index * 180}ms` }}
                >
                  <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-xs bg-ink text-white">
                    <Check aria-hidden="true" size={12} strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-snug font-medium">{line.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                      <span className="whitespace-nowrap">{line.quantity}</span>
                      <span className={`rounded-full px-2 py-px font-semibold ${sourceBadge[line.source].className}`}>
                        {sourceBadge[line.source].label}
                      </span>
                    </span>
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{line.amount}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded-sm bg-info-soft px-3 py-2 text-xs text-ink">
              <span className="font-semibold">Do ustalenia z klientem:</span> kto kupuje płytki i klej?
            </p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">Razem netto</p>
                <p className="figure text-2xl leading-none">5 540,00 zł</p>
              </div>
              <span className="inline-flex h-9 items-center rounded-md bg-ink px-3 text-sm font-semibold text-white">
                Dodaj zaznaczone do wyceny
              </span>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-ink-muted">
        {aiSoon
          ? "Przykład na przykładowych danych. Wyceny AI włączymy wkrótce. Każdą pozycję szkicu sprawdzisz i poprawisz, zanim trafi do oferty."
          : "Przykład na przykładowych danych. Każdą pozycję szkicu sprawdzasz i poprawiasz, zanim trafi do oferty."}
      </figcaption>
    </figure>
  );
}
