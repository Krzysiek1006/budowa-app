"use client";

import { useMemo, useReducer, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { RotateCcw } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import {
  INITIAL_STATE,
  JOB,
  buildCalendar,
  demoReducer,
  derive,
  formatDayShort,
  formatPLN,
  nextMonday,
  type Derived,
} from "./model";
import { Flash, OfferStatusBadge } from "./parts";
import { PlanView } from "./plan-view";
import { QuoteView } from "./quote-view";
import { SettlementView } from "./settlement-view";

const TABS = [
  { id: "wycena", label: "Wycena" },
  { id: "plan", label: "Plan pracy" },
  { id: "rozliczenie", label: "Rozliczenie" },
] as const;

type TabId = (typeof TABS)[number]["id"];

// Dzisiejsza data jest znana dopiero w przeglądarce. Na serwerze demo pokazuje same dni tygodnia.
const subscribeToNothing = () => () => {};
const getTodayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};
const getServerTodayKey = () => null;

function dateFromKey(key: string | null) {
  if (!key) return null;
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function Demo() {
  const [state, dispatch] = useReducer(demoReducer, INITIAL_STATE);
  const [active, setActive] = useState<TabId>("wycena");
  const [announcement, setAnnouncement] = useState("");
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  const todayKey = useSyncExternalStore(subscribeToNothing, getTodayKey, getServerTodayKey);
  const today = useMemo(() => dateFromKey(todayKey), [todayKey]);
  const calendar = useMemo(() => buildCalendar(today ? nextMonday(today) : null), [today]);
  const derived = useMemo(() => derive(state, calendar), [state, calendar]);

  function goTo(tab: TabId) {
    setActive(tab);
    tabRefs.current[tab]?.focus();
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    goTo(TABS[keys[event.key]].id);
  }

  function reset() {
    dispatch({ type: "reset" });
    setAnnouncement((previous) =>
      previous === "Przywrócono przykładowe dane." ? "Przywrócono przykładowe dane ponownie." : "Przywrócono przykładowe dane.",
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-window">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Zlecenie</p>
          <h3 className="heading text-xl">{JOB.title}</h3>
          <p className="text-sm text-ink-muted">
            {JOB.client} · {JOB.place} · {JOB.flatArea} m²
          </p>
        </div>
        <OfferStatusBadge status={state.offerStatus} />
        <button type="button" onClick={reset} className={buttonClasses("secondary", "md", "sm:ml-auto")}>
          <RotateCcw aria-hidden="true" size={16} strokeWidth={1.75} />
          Przywróć przykład
        </button>
      </div>

      <div role="tablist" aria-label="Widoki zlecenia w demo" className="grid grid-cols-3 border-b border-line bg-muted">
        {TABS.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              id={`demo-tab-${tab.id}`}
              ref={(element) => {
                tabRefs.current[tab.id] = element;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`demo-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`-mb-px flex h-14 min-w-0 items-center justify-center gap-2 border-b-2 px-2 text-sm font-semibold transition-colors focus-visible:-outline-offset-4 sm:justify-start sm:px-6 ${
                selected ? "border-accent bg-surface text-ink" : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              <span
                aria-hidden="true"
                className={`hidden size-6 shrink-0 items-center justify-center rounded-full text-xs tabular-nums min-[400px]:flex ${
                  selected ? "bg-accent text-ink" : "bg-surface text-ink-muted ring-1 ring-line"
                }`}
              >
                {index + 1}
              </span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div
        key={active}
        id={`demo-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`demo-tab-${active}`}
        tabIndex={0}
        className="animate-fade-in p-4 focus-visible:-outline-offset-2 sm:p-6"
      >
        {active === "wycena" ? (
          <QuoteView
            state={state}
            derived={derived}
            dispatch={dispatch}
            today={today}
            onAnnounce={setAnnouncement}
            onNext={() => goTo("plan")}
          />
        ) : null}
        {active === "plan" ? (
          <PlanView state={state} derived={derived} calendar={calendar} dispatch={dispatch} onNext={() => goTo("rozliczenie")} />
        ) : null}
        {active === "rozliczenie" ? <SettlementView state={state} derived={derived} dispatch={dispatch} /> : null}
      </div>

      <SummaryBar derived={derived} />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

function SummaryBar({ derived }: { derived: Derived }) {
  const end = derived.endDay && derived.endDay.index !== derived.startDay.index ? ` – ${formatDayShort(derived.endDay)}` : "";
  const term = `${derived.team.name}, ${formatDayShort(derived.startDay)}${end}`;
  const overpaid = derived.remainingCents < 0;

  return (
    <dl className="grid divide-y divide-line border-t border-line bg-muted sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <div className="px-4 py-3 sm:px-6">
        <dt className="text-xs text-ink-muted">Wartość oferty, brutto</dt>
        <dd className="mt-0.5 font-semibold tabular-nums">
          <Flash value={derived.grossCents}>{formatPLN(derived.grossCents)}</Flash>
        </dd>
      </div>
      <div className="px-4 py-3 sm:px-6">
        <dt className="text-xs text-ink-muted">Termin</dt>
        <dd className="mt-0.5 font-semibold tabular-nums">
          <Flash value={term}>{term}</Flash>
          {derived.conflicts.length ? (
            <>
              {" "}
              <span className="ml-1 text-xs font-semibold text-danger">konflikt</span>
            </>
          ) : null}
        </dd>
      </div>
      <div className="px-4 py-3 sm:px-6">
        <dt className="text-xs text-ink-muted">{overpaid ? "Nadpłata klienta" : "Pozostało do zapłaty"}</dt>
        <dd className="mt-0.5 font-semibold tabular-nums">
          <Flash value={derived.remainingCents}>{formatPLN(Math.abs(derived.remainingCents))}</Flash>
        </dd>
      </div>
    </dl>
  );
}
