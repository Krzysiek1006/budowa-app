"use client";

import { useRef, useState, type Dispatch, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import {
  DAY_RATE_PER_PERSON,
  FIELD_LIMITS,
  amountError,
  formatPLN,
  parseAmount,
  peopleLabel,
  toCents,
  workingDaysLabel,
  type DemoAction,
  type DemoState,
  type Derived,
} from "./model";
import { Flash, Notice, NumberField } from "./parts";

interface SettlementViewProps {
  state: DemoState;
  derived: Derived;
  dispatch: Dispatch<DemoAction>;
}

export function SettlementView({ state, derived, dispatch }: SettlementViewProps) {
  const overpaid = derived.remainingCents < 0;
  const paidPercent = Math.round(derived.paidShare * 100);
  const marginPercent = derived.netCents > 0 ? Math.round((derived.marginCents / derived.netCents) * 100) : 0;
  const costShare = derived.netCents > 0 ? Math.min(1, derived.costsCents / derived.netCents) : 1;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section aria-labelledby="demo-client-title" className="rounded-md border border-line p-4 sm:p-5">
        <h3 id="demo-client-title" className="text-lg font-semibold">
          Rozliczenie z klientem
        </h3>
        <dl className="mt-4 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt>Wartość zlecenia (brutto)</dt>
            <dd className="font-semibold tabular-nums">
              <Flash value={derived.grossCents}>{formatPLN(derived.grossCents)}</Flash>
            </dd>
          </div>
        </dl>
        <p className="mt-1 text-xs text-ink-muted">Z wyceny: {formatPLN(derived.netCents)} netto i VAT 8%.</p>

        <div className="mt-4 max-w-60">
          <NumberField
            id="demo-deposit"
            label="Wpłacona zaliczka"
            suffix="zł"
            value={state.deposit}
            onChange={(value) => dispatch({ type: "setDeposit", value })}
            error={amountError(state.deposit, FIELD_LIMITS.deposit)}
            labelClassName="mb-1 block text-sm font-medium"
          />
        </div>

        <div className="mt-5 rounded-md bg-accent-soft p-4">
          <p className="text-sm">{overpaid ? "Nadpłata klienta" : "Pozostało do zapłaty"}</p>
          <p className="heading mt-1 text-2xl tabular-nums sm:text-3xl" aria-live="polite">
            <Flash value={derived.remainingCents}>{formatPLN(Math.abs(derived.remainingCents))}</Flash>
          </p>
        </div>

        <div aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-ink transition-[width] duration-200" style={{ width: `${paidPercent}%` }} />
        </div>
        <p className="mt-2 text-sm text-ink-muted">Wpłacono {paidPercent}% wartości zlecenia.</p>
      </section>

      <CostsCard state={state} derived={derived} dispatch={dispatch} />

      <section aria-labelledby="demo-result-title" className="rounded-md border border-line p-4 sm:p-5 lg:col-span-2">
        <h3 id="demo-result-title" className="text-lg font-semibold">
          Zostaje na zleceniu
        </h3>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm tabular-nums">
          <span>{formatPLN(derived.netCents)} netto</span>
          <span aria-hidden="true">−</span>
          <span className="sr-only">minus</span>
          <span>{formatPLN(derived.costsCents)} kosztów</span>
          <span aria-hidden="true">=</span>
          <span className="sr-only">równa się</span>
          <span className={`heading text-2xl ${derived.marginCents < 0 ? "text-danger" : "text-ink"}`} aria-live="polite">
            <Flash value={derived.marginCents}>{formatPLN(derived.marginCents)}</Flash>
          </span>
        </p>

        <div aria-hidden="true" className="mt-4 flex h-3 overflow-hidden rounded-full bg-accent">
          <div className="h-full bg-ink transition-[width] duration-200" style={{ width: `${costShare * 100}%` }} />
        </div>
        <div aria-hidden="true" className="mt-2 flex justify-between text-xs text-ink-muted">
          <span>koszty</span>
          <span>zostaje</span>
        </div>

        {derived.marginCents < 0 ? (
          <Notice tone="danger" className="mt-4">
            Przy tych stawkach i kosztach zlecenie przynosi stratę.
          </Notice>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            To {marginPercent}% wartości netto zlecenia, przed podatkiem dochodowym.
          </p>
        )}
      </section>
    </div>
  );
}

function CostsCard({ state, derived, dispatch }: SettlementViewProps) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  function addCost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = parseAmount(amount);
    const problem = amountError(amount, FIELD_LIMITS.costAmount) ?? (value === 0 ? "Wpisz kwotę większą od zera." : null);
    if (problem || value === null) {
      setError(problem ?? "Wpisz liczbę.");
      document.getElementById("demo-cost-amount")?.focus();
      return;
    }
    dispatch({ type: "addCost", name, amountCents: toCents(value) });
    setName("");
    setAmount("");
    setError(null);
    nameRef.current?.focus();
  }

  return (
    <section aria-labelledby="demo-costs-title" className="rounded-md border border-line p-4 sm:p-5">
      <h3 id="demo-costs-title" className="text-lg font-semibold">
        Koszty zlecenia <span className="text-sm font-normal text-ink-muted">netto</span>
      </h3>

      <ul className="mt-3 divide-y divide-line text-sm">
        <li className="flex items-start justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <p className="font-medium">Robocizna: {derived.team.name}</p>
            <p className="text-xs text-ink-muted">
              {workingDaysLabel(derived.duration)} × {peopleLabel(derived.team.members.length)} × {DAY_RATE_PER_PERSON} zł, z
              planu pracy
            </p>
          </div>
          <p className="font-semibold whitespace-nowrap tabular-nums">
            <Flash value={derived.laborCents}>{formatPLN(derived.laborCents)}</Flash>
          </p>
        </li>
        {state.costs.map((cost) => (
          <li key={cost.id} className="flex items-center justify-between gap-3 py-1.5">
            <p className="min-w-0">{cost.name}</p>
            <div className="flex shrink-0 items-center gap-1">
              <p className="whitespace-nowrap tabular-nums">{formatPLN(cost.amountCents)}</p>
              <button
                type="button"
                onClick={() => dispatch({ type: "removeCost", id: cost.id })}
                aria-label={`Usuń koszt: ${cost.name}`}
                className="flex size-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-muted hover:text-ink"
              >
                <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form
        onSubmit={addCost}
        noValidate
        className="mt-1 grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2 border-t border-line pt-3 sm:grid-cols-[minmax(0,1fr)_7.5rem_auto]"
      >
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <label htmlFor="demo-cost-name" className="mb-1 block text-xs font-medium text-ink-muted">
            Nowy koszt
          </label>
          <input
            id="demo-cost-name"
            ref={nameRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            autoComplete="off"
            placeholder="np. paliwo, kontener"
            className="h-11 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 placeholder:text-ink-muted"
          />
        </div>
        <NumberField
          id="demo-cost-amount"
          label="Kwota"
          suffix="zł"
          value={amount}
          onChange={(value) => {
            setAmount(value);
            if (error) setError(null);
          }}
          error={error}
        />
        <div className="flex items-end">
          <button type="submit" className={buttonClasses("secondary", "md", "w-full")}>
            <Plus aria-hidden="true" size={16} strokeWidth={1.75} />
            Dodaj
          </button>
        </div>
      </form>

      <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-line pt-3 font-semibold">
        <span>Suma kosztów</span>
        <span className="tabular-nums">
          <Flash value={derived.costsCents}>{formatPLN(derived.costsCents)}</Flash>
        </span>
      </div>
    </section>
  );
}
