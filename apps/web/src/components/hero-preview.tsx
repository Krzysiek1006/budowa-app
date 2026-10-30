/**
 * Statyczny podgląd programu na pierwszym ekranie (przykładowe dane).
 * Dla czytników ekranu to jeden obrazek z opisem.
 */

type BlockTone = "progress" | "planned" | "highlight";

interface PlanBlock {
  start: number; // kolumna dnia 1..5
  span: number;
  title: string;
  place: string;
  tone: BlockTone;
}

interface PlanRow {
  team: string;
  members: string;
  blocks: PlanBlock[];
}

const days = ["Pon", "Wt", "Śr", "Czw", "Pt"];

const rows: PlanRow[] = [
  {
    team: "Ekipa 1",
    members: "Marek, Tomasz",
    blocks: [
      { start: 1, span: 2, title: "Gładzie", place: "ul. Leśna 3", tone: "progress" },
      { start: 3, span: 3, title: "Malowanie mieszkania", place: "ul. Klonowa 7/12", tone: "highlight" },
    ],
  },
  {
    team: "Ekipa 2",
    members: "Oleh, Paweł, Wiktor",
    blocks: [{ start: 1, span: 5, title: "Łazienka: płytki", place: "ul. Polna 12", tone: "progress" }],
  },
  {
    team: "Kamil",
    members: "malowanie",
    blocks: [{ start: 2, span: 2, title: "Pokój", place: "ul. Ogrodowa 9", tone: "planned" }],
  },
  {
    team: "Adam",
    members: "klimatyzacja",
    blocks: [
      { start: 1, span: 2, title: "Montaż klimatyzacji", place: "Rynek 5", tone: "progress" },
      { start: 4, span: 1, title: "Serwis", place: "ul. Krótka 4", tone: "planned" },
    ],
  },
];

type StatusTone = "dark" | "neutral" | "accent" | "outline";

const jobs: { title: string; place: string; status: string; tone: StatusTone; amount: string }[] = [
  { title: "Malowanie mieszkania", place: "ul. Klonowa 7/12", status: "Zaplanowane", tone: "neutral", amount: "5 907,60 zł" },
  { title: "Łazienka: płytki", place: "ul. Polna 12", status: "W realizacji", tone: "dark", amount: "18 450,00 zł" },
  { title: "Montaż klimatyzacji", place: "Rynek 5", status: "Do rozliczenia", tone: "accent", amount: "6 300,00 zł" },
  { title: "Czyszczenie kostki", place: "ul. Sadowa 2", status: "Oferta wysłana", tone: "outline", amount: "1 480,00 zł" },
];

const statusClasses: Record<StatusTone, string> = {
  dark: "bg-ink text-page",
  neutral: "bg-muted text-ink",
  accent: "bg-accent-soft text-ink ring-1 ring-accent/60",
  outline: "bg-surface text-ink ring-1 ring-line-strong",
};

const blockClasses: Record<BlockTone, string> = {
  progress: "bg-surface border-line border-l-ink",
  planned: "bg-surface border-line border-l-line-strong",
  highlight: "bg-accent-soft border-accent/70 border-l-accent",
};

function Status({ tone, children }: { tone: StatusTone; children: string }) {
  return (
    <span className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-xs font-medium whitespace-nowrap ${statusClasses[tone]}`}>
      {children}
    </span>
  );
}

function DesktopPreview() {
  return (
    <div className="hidden overflow-hidden rounded-lg border border-line bg-surface shadow-window md:block">
      <div className="flex h-12 items-center gap-5 border-b border-line px-4">
        <span className="wordmark text-sm">BUDOWA</span>
        <span className="flex gap-1 text-sm text-ink-muted">
          <span className="rounded-sm bg-muted px-2 py-1 font-semibold text-ink">Plan pracy</span>
          <span className="px-2 py-1">Zlecenia</span>
          <span className="px-2 py-1">Wyceny</span>
          <span className="px-2 py-1">Koszty</span>
        </span>
        <span className="ml-auto text-xs text-ink-muted">Ten tydzień</span>
      </div>

      <div className="px-4 pt-3 pb-4">
        <div className="grid grid-cols-[8.5rem_repeat(5,minmax(0,1fr))] text-xs text-ink-muted">
          <span />
          {days.map((day) => (
            <span key={day} className="px-1 pb-2 font-semibold">
              {day}
            </span>
          ))}
        </div>
        <div className="divide-y divide-line border-y border-line">
          {rows.map((row) => (
            <div key={row.team} className="grid grid-cols-[8.5rem_repeat(5,minmax(0,1fr))] items-stretch py-1.5">
              <div className="pr-2">
                <p className="text-sm font-semibold leading-5">{row.team}</p>
                <p className="truncate text-xs text-ink-muted">{row.members}</p>
              </div>
              {row.blocks.map((block) => (
                <div
                  key={block.title + block.start}
                  style={{ gridColumn: `${block.start + 1} / span ${block.span}`, gridRow: 1 }}
                  className={`mx-0.5 min-w-0 rounded-sm border border-l-[3px] px-2 py-1 ${blockClasses[block.tone]}`}
                >
                  <p className="truncate text-xs font-semibold text-ink">{block.title}</p>
                  <p className="truncate text-xs text-ink-muted">{block.place}</p>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <p className="text-sm font-semibold">Zlecenia</p>
          <p className="text-xs text-ink-muted">4 aktywne</p>
        </div>
        <ul className="mt-2 divide-y divide-line rounded-md border border-line">
          {jobs.map((job) => (
            <li key={job.title} className="grid grid-cols-[minmax(0,1fr)_auto_7rem] items-center gap-3 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{job.title}</p>
                <p className="truncate text-xs text-ink-muted">{job.place}</p>
              </div>
              <Status tone={job.tone}>{job.status}</Status>
              <p className="text-right text-sm font-semibold tabular-nums">{job.amount}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const today = [
  { team: "Ekipa 1", job: "Gładzie", place: "ul. Leśna 3", time: "7:30" },
  { team: "Ekipa 2", job: "Łazienka: płytki", place: "ul. Polna 12", time: "8:00" },
  { team: "Kamil", job: "Pokój", place: "ul. Ogrodowa 9", time: "8:00" },
];

function MobilePreview() {
  return (
    <div className="mx-auto max-w-sm overflow-hidden rounded-lg border border-line bg-surface shadow-window md:hidden">
      <div className="flex h-11 items-center justify-between border-b border-line px-4">
        <span className="wordmark text-sm">BUDOWA</span>
        <span className="text-xs text-ink-muted">Wtorek</span>
      </div>
      <div className="p-4">
        <p className="text-sm font-semibold">Dziś na budowach</p>
        <ul className="mt-2 space-y-2">
          {today.map((item) => (
            <li key={item.team} className="rounded-sm border border-line border-l-[3px] border-l-ink px-3 py-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{item.team}</p>
                <p className="text-xs text-ink-muted tabular-nums">od {item.time}</p>
              </div>
              <p className="text-sm">{item.job}</p>
              <p className="text-xs text-ink-muted">{item.place}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold">Zlecenia</p>
        <ul className="mt-2 divide-y divide-line rounded-md border border-line">
          {jobs.slice(0, 3).map((job) => (
            <li key={job.title} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{job.title}</p>
                <Status tone={job.tone}>{job.status}</Status>
              </div>
              <p className="text-sm font-semibold whitespace-nowrap tabular-nums">{job.amount}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function HeroPreview() {
  return (
    <figure className="m-0 min-w-0">
      <div
        role="img"
        aria-label="Podgląd programu: plan pracy czterech ekip na bieżący tydzień i lista zleceń ze statusami i kwotami. Przykładowe dane."
      >
        <DesktopPreview />
        <MobilePreview />
      </div>
      <figcaption className="mt-3 text-xs text-ink-muted">Podgląd programu na przykładowych danych.</figcaption>
    </figure>
  );
}
