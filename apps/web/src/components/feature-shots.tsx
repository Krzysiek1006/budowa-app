import type { ReactNode } from "react";
import { CircleCheck, HardHat, Wrench } from "lucide-react";
import { Avatar, Chip } from "@/components/panel/primitives";

/**
 * Fragmenty programu do sekcji „Możliwości”, rysowane w HTML na przykładowych danych.
 * Każdy fragment to dla czytników ekranu jeden obrazek z opisem (atrybut `label`).
 */

function Shot({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`min-w-0 ${className}`}>
      {children}
    </div>
  );
}

const frame = "overflow-hidden rounded-xl bg-surface shadow-window";

/** Strona oferty na telefonie klienta i powiadomienie w panelu wykonawcy. */
export function ClientOfferShot() {
  return (
    <Shot
      label="Przykład: strona oferty na telefonie klienta. Malowanie mieszkania, do zapłaty 5 907,60 zł brutto, przycisk akceptacji. Obok powiadomienie w panelu: klientka zaakceptowała ofertę."
      className="relative mx-auto w-full max-w-md pb-20"
    >
      <div className="mx-auto w-[17.5rem] rounded-[2rem] bg-ink p-2 shadow-window">
        <div className="overflow-hidden rounded-[1.5rem] bg-page">
          <div className="flex items-center gap-2.5 border-b border-line bg-surface px-3.5 py-3">
            <Avatar name="Twoja firma" className="size-8 text-xs" />
            <div className="min-w-0">
              <p className="heading text-sm leading-tight">Twoja firma</p>
              <p className="truncate text-xs text-ink-muted">ul. Przykładowa 1, Wrocław</p>
            </div>
          </div>
          <div className="space-y-3 p-3.5">
            <div>
              <p className="text-xs text-ink-muted">Zlecenie dla: Anna Nowak</p>
              <p className="heading mt-0.5 text-lg leading-tight">Malowanie mieszkania</p>
              <Chip tone="warning" className="mt-2">
                oferta czeka na Twoją decyzję
              </Chip>
            </div>
            <div className="rounded-lg bg-ink p-3.5 text-white">
              <p className="text-xs text-white/70">Oferta nr 1, do zapłaty brutto</p>
              <p className="figure mt-1 text-[1.75rem] leading-none">5 907,60 zł</p>
              <p className="mt-1.5 text-xs text-white/70">Ważna do 7 listopada</p>
              <span className="mt-3 flex h-9 items-center justify-center rounded-md bg-accent text-sm font-semibold text-ink">
                Przejdź do akceptacji
              </span>
            </div>
            <ul className="divide-y divide-line rounded-lg bg-surface px-3 text-xs">
              {[
                ["Malowanie ścian, 2 warstwy", "3 552,00 zł"],
                ["Malowanie sufitów, 2 warstwy", "1 568,00 zł"],
                ["Zabezpieczenie podłóg i mebli", "350,00 zł"],
              ].map(([name, amount]) => (
                <li key={name} className="flex justify-between gap-2 py-2">
                  <span className="min-w-0 truncate">{name}</span>
                  <span className="font-semibold whitespace-nowrap tabular-nums">{amount}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="absolute right-0 bottom-0 flex w-[15.5rem] gap-2.5 rounded-lg bg-surface p-3 shadow-pop sm:-right-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
          <CircleCheck aria-hidden="true" size={16} strokeWidth={2} />
        </span>
        <p className="text-sm leading-snug">
          <span className="block text-xs text-ink-muted">W Twoim panelu</span>
          <span className="font-semibold">Anna Nowak zaakceptowała ofertę nr 1</span>
          <span className="mt-0.5 block text-xs text-ink-muted">sob. 24.10, 14:32</span>
        </p>
      </div>
    </Shot>
  );
}

const payroll = [
  { name: "Marek Lis", hours: "171 h", rate: "40 zł", advances: "1 500,00 zł", remaining: "5 340,00 zł" },
  { name: "Oleh Kowal", hours: "168 h", rate: "42 zł", advances: "1 000,00 zł", remaining: "6 056,00 zł" },
  { name: "Tomasz Bąk", hours: "171 h", rate: "28 zł", advances: "0,00 zł", remaining: "4 788,00 zł" },
];

/** Lista płac za miesiąc: godziny, zaliczki i kwota do wypłaty. */
export function PayrollShot() {
  return (
    <Shot
      label="Przykład: lista płac za październik. Trzech pracowników, godziny, stawki, zaliczki i kwoty do wypłaty. Razem do wypłaty 16 184 zł."
      className={frame}
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <p className="heading text-lg">Lista płac: październik</p>
        <p className="text-xs text-ink-muted">3 osoby</p>
      </div>
      <ul className="divide-y divide-line">
        {payroll.map((row) => (
          <li key={row.name} className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <Avatar name={row.name} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{row.name}</span>
              <span className="block text-xs text-ink-muted">
                {row.hours} po {row.rate}, zaliczki {row.advances}
              </span>
            </span>
            <span className="text-right">
              <span className="block text-xs text-ink-muted">do wypłaty</span>
              <span className="block text-sm font-semibold whitespace-nowrap tabular-nums">{row.remaining}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="m-3 flex flex-wrap items-end justify-between gap-3 rounded-lg bg-accent px-4 py-3.5">
        <div>
          <p className="text-sm">Zostało do wypłaty na koniec miesiąca</p>
          <p className="figure mt-1 text-3xl leading-none">16 184,00 zł</p>
        </div>
        <p className="text-xs">po odjęciu 2 500 zł zaliczek</p>
      </div>
    </Shot>
  );
}

type Block = { col: number; span: number; title: string; place: string; tone: "work" | "sub" | "conflict" };

const scheduleRows: { name: string; meta: string; kind: "crew" | "sub" | "worker"; blocks: Block[] }[] = [
  {
    name: "Ekipa 1",
    meta: "Marek, Tomasz",
    kind: "crew",
    blocks: [
      { col: 1, span: 2, title: "Malowanie mieszkania", place: "ul. Klonowa 7/12", tone: "work" },
      { col: 4, span: 2, title: "Gładzie", place: "ul. Leśna 3", tone: "work" },
    ],
  },
  {
    name: "Ekipa 2",
    meta: "Oleh, Paweł",
    kind: "crew",
    blocks: [
      { col: 1, span: 2, title: "Łazienka: płytki", place: "ul. Polna 12", tone: "work" },
      { col: 4, span: 2, title: "Łazienka: płytki", place: "ul. Polna 12", tone: "work" },
    ],
  },
  {
    name: "Tomasz Bąk",
    meta: "pracownik",
    kind: "worker",
    blocks: [{ col: 2, span: 1, title: "Pomiar", place: "konflikt", tone: "conflict" }],
  },
  {
    name: "Klima-Serwis",
    meta: "podwykonawca",
    kind: "sub",
    blocks: [{ col: 4, span: 2, title: "Montaż klimatyzacji", place: "Rynek 5", tone: "sub" }],
  },
];

const days = ["pon. 9.11", "wt. 10.11", "śr. 11.11", "czw. 12.11", "pt. 13.11"];

const blockTone: Record<Block["tone"], string> = {
  work: "border-l-ink bg-accent-soft",
  sub: "border-l-info bg-info-soft",
  conflict: "border-l-danger bg-danger-soft ring-1 ring-danger/50",
};

function RowIcon({ kind, name }: { kind: "crew" | "sub" | "worker"; name: string }) {
  if (kind === "worker") return <Avatar name={name} className="size-7 text-xs" />;
  return (
    <span
      className={`flex size-7 shrink-0 items-center justify-center rounded-full ${kind === "crew" ? "bg-ink text-accent" : "bg-info-soft text-info"}`}
    >
      {kind === "crew" ? (
        <HardHat aria-hidden="true" size={14} strokeWidth={2} />
      ) : (
        <Wrench aria-hidden="true" size={14} strokeWidth={2} />
      )}
    </span>
  );
}

/** Tydzień w kalendarzu: ekipy, pracownik z konfliktem, podwykonawca i święto. */
export function ScheduleShot() {
  return (
    <Shot
      label="Przykład: tydzień w kalendarzu. Dwie ekipy, pracownik i podwykonawca na budowach od poniedziałku do piątku. Środa to święto. Pracownik ma we wtorek dwie roboty naraz i program to zaznacza."
      className={frame}
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <p className="heading text-lg">Kalendarz: 9–13 listopada</p>
        <p className="text-xs text-ink-muted">ten tydzień</p>
      </div>

      {/* Szerszy ekran: siatka tygodnia. */}
      <div className="hidden p-4 md:block">
        <div
          className="grid grid-cols-[8.25rem_repeat(5,minmax(0,1fr))] gap-y-2"
          style={{ gridTemplateRows: `auto repeat(${scheduleRows.length}, 3.25rem)` }}
        >
          {days.map((day, index) => (
            <div key={day} className="px-1 pb-1 text-xs font-semibold text-ink-muted" style={{ gridColumn: index + 2, gridRow: 1 }}>
              {day}
              {index === 2 ? <span className="block font-normal text-warning">święto</span> : null}
            </div>
          ))}
          <div
            aria-hidden="true"
            className="rounded-sm bg-warning-soft/70"
            style={{ gridColumn: 4, gridRow: `2 / span ${scheduleRows.length}` }}
          />
          {scheduleRows.map((row, rowIndex) => (
            <div key={row.name} className="contents">
              <div className="flex items-center gap-2 pr-2" style={{ gridColumn: 1, gridRow: rowIndex + 2 }}>
                <RowIcon kind={row.kind} name={row.name} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{row.name}</span>
                  <span className="block truncate text-xs text-ink-muted">{row.meta}</span>
                </span>
              </div>
              {row.blocks.map((block) => (
                <div
                  key={`${block.col}-${block.title}`}
                  className={`mx-0.5 min-w-0 rounded-sm border-l-[3px] px-1.5 py-1.5 ${blockTone[block.tone]}`}
                  style={{ gridColumn: `${block.col + 1} / span ${block.span}`, gridRow: rowIndex + 2 }}
                >
                  <p className="truncate text-xs font-semibold">{block.title}</p>
                  <p className={`truncate text-xs ${block.tone === "conflict" ? "font-semibold text-danger" : "text-ink-muted"}`}>
                    {block.place}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Telefon: lista dnia. */}
      <div className="space-y-3 p-4 md:hidden">
        <p className="text-sm font-semibold">wt. 10.11</p>
        <ul className="space-y-2">
          <li className="flex items-center gap-2.5 rounded-sm border-l-[3px] border-l-ink bg-accent-soft px-3 py-2">
            <RowIcon kind="crew" name="Ekipa 1" />
            <span className="min-w-0 text-sm">
              <span className="block font-semibold">Malowanie mieszkania</span>
              <span className="block text-xs text-ink-muted">Ekipa 1, ul. Klonowa 7/12</span>
            </span>
          </li>
          <li className="flex items-center gap-2.5 rounded-sm border-l-[3px] border-l-danger bg-danger-soft px-3 py-2 ring-1 ring-danger/50">
            <RowIcon kind="worker" name="Tomasz Bąk" />
            <span className="min-w-0 text-sm">
              <span className="block font-semibold">Pomiar, Tomasz Bąk</span>
              <span className="block text-xs text-danger">Ta sama osoba jest też w Ekipie 1</span>
            </span>
          </li>
        </ul>
        <p className="text-sm font-semibold">
          śr. 11.11 <span className="font-normal text-warning">Święto Niepodległości</span>
        </p>
      </div>
    </Shot>
  );
}

const result = [
  { label: "Wartość netto: oferta i prace dodatkowe", value: "4 890,00 zł" },
  { label: "Materiały i inne koszty", value: "−340,00 zł" },
  { label: "Robocizna z godzin pracowników", value: "−2 461,00 zł" },
  { label: "Podwykonawcy", value: "−900,00 zł" },
];

/** Wynik zlecenia i kafel z pulpitu. */
export function ResultShot() {
  return (
    <Shot
      label="Przykład: wynik zlecenia. Wartość 4 890 zł netto minus materiały, robocizna i podwykonawcy daje 1 189 zł, czyli 24 procent. Obok kafel z pulpitu: do zebrania od klientów 18 344,52 zł."
      className="relative pb-24"
    >
      <div className={frame}>
        <div className="border-b border-line px-4 py-3 sm:px-5">
          <p className="text-xs text-ink-muted">Łazienka: płytki, ul. Polna 12</p>
          <p className="heading text-lg">Wynik zlecenia</p>
        </div>
        <dl className="space-y-2.5 px-4 py-4 text-sm sm:px-5">
          {result.map((row) => (
            <div key={row.label} className="flex justify-between gap-4">
              <dt className="text-ink-muted">{row.label}</dt>
              <dd className="whitespace-nowrap tabular-nums">{row.value}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
            <dt className="font-semibold">Wynik</dt>
            <dd className="flex items-baseline gap-2">
              <span className="figure text-2xl">1 189,00 zł</span>
              <Chip tone="success">24%</Chip>
            </dd>
          </div>
        </dl>
      </div>
      <div className="absolute bottom-0 left-4 w-[15rem] rounded-lg bg-accent p-4 shadow-pop sm:left-auto sm:right-[-0.5rem]">
        <p className="text-sm">Do zebrania od klientów</p>
        <p className="figure mt-1 text-[1.75rem] leading-none">18 344,52 zł</p>
        <p className="mt-1.5 text-xs">4 zaakceptowane zlecenia</p>
      </div>
    </Shot>
  );
}
