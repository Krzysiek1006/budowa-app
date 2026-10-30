"use client";

import type { Dispatch } from "react";
import { ArrowRight, CircleCheck, Send } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import {
  FIELD_LIMITS,
  JOB,
  amountError,
  formatDateLong,
  formatDayGenitive,
  formatNumber,
  formatPLN,
  workingDaysLabel,
  type DemoAction,
  type DemoState,
  type Derived,
  type FieldId,
} from "./model";
import { Flash, Notice, NumberField, SumRow } from "./parts";

interface QuoteViewProps {
  state: DemoState;
  derived: Derived;
  dispatch: Dispatch<DemoAction>;
  today: Date | null;
  onAnnounce: (message: string) => void;
  onNext: () => void;
}

type Editable = { field: FieldId; label: string; suffix: string };

export function QuoteView({ state, derived, dispatch, today, onAnnounce, onNext }: QuoteViewProps) {
  const fields = state.fields;
  const errorFor = (field: FieldId) => amountError(fields[field], FIELD_LIMITS[field]);
  const setField = (field: FieldId) => (value: string) => dispatch({ type: "setField", field, value });

  const rows: { lineIndex: number; quantity: Editable | null; rate: Editable }[] = [
    {
      lineIndex: 0,
      quantity: { field: "wallsArea", label: "Ilość", suffix: "m²" },
      rate: { field: "wallsRate", label: "Stawka", suffix: "zł/m²" },
    },
    {
      lineIndex: 1,
      quantity: { field: "ceilingsArea", label: "Ilość", suffix: "m²" },
      rate: { field: "ceilingsRate", label: "Stawka", suffix: "zł/m²" },
    },
    { lineIndex: 2, quantity: null, rate: { field: "protectionPrice", label: "Cena", suffix: "zł" } },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="min-w-0">
        <h3 className="text-lg font-semibold">Zakres prac</h3>
        <p className="mt-1 text-sm text-ink-muted">
          Zmień metraż albo stawkę. Sumy i podgląd oferty przeliczają się od razu.
        </p>

        <div className="mt-4 overflow-hidden rounded-md border border-line">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,1fr)_7.5rem_7.5rem_7rem] gap-3 bg-muted px-3 py-2 text-xs font-semibold text-ink-muted sm:grid"
          >
            <span>Pozycja</span>
            <span>Ilość</span>
            <span>Stawka</span>
            <span className="text-right">Wartość</span>
          </div>
          <ul className="divide-y divide-line">
            {rows.map(({ lineIndex, quantity, rate }) => {
              const line = derived.lines[lineIndex];
              return (
                <li
                  key={line.id}
                  className="grid grid-cols-2 gap-x-3 gap-y-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem_7rem] sm:items-center"
                >
                  <p className="col-span-2 font-medium sm:col-span-1">{line.name}</p>
                  {quantity ? (
                    <NumberField
                      id={`demo-${quantity.field}`}
                      label={quantity.label}
                      srContext={line.name}
                      suffix={quantity.suffix}
                      value={fields[quantity.field]}
                      onChange={setField(quantity.field)}
                      error={errorFor(quantity.field)}
                      labelClassName="mb-1 block text-xs font-medium text-ink-muted sm:sr-only"
                    />
                  ) : (
                    <p className="self-end text-sm text-ink-muted sm:self-center">
                      <span className="mb-1 block text-xs font-medium sm:sr-only">Rozliczenie</span>
                      <span className="flex h-11 items-center sm:pl-1">ryczałt</span>
                    </p>
                  )}
                  <NumberField
                    id={`demo-${rate.field}`}
                    label={rate.label}
                    srContext={line.name}
                    suffix={rate.suffix}
                    value={fields[rate.field]}
                    onChange={setField(rate.field)}
                    error={errorFor(rate.field)}
                    labelClassName="mb-1 block text-xs font-medium text-ink-muted sm:sr-only"
                  />
                  <p className="col-span-2 flex items-baseline justify-between sm:col-span-1 sm:block sm:text-right">
                    <span className="text-sm text-ink-muted sm:sr-only">Wartość</span>
                    <span className="font-semibold tabular-nums">
                      <Flash value={line.valueCents}>{formatPLN(line.valueCents)}</Flash>
                    </span>
                  </p>
                </li>
              );
            })}
          </ul>
          <dl className="space-y-1.5 border-t border-line bg-page px-3 py-3 text-sm">
            <SumRow label="Razem netto" value={formatPLN(derived.netCents)} />
            <SumRow label="VAT 8%" value={formatPLN(derived.vatCents)} />
            <SumRow
              label="Razem brutto"
              strong
              value={<Flash value={derived.grossCents}>{formatPLN(derived.grossCents)}</Flash>}
            />
          </dl>
        </div>
        <p className="mt-2 text-xs text-ink-muted">VAT 8%: remont lokalu mieszkalnego do 150 m².</p>
      </div>

      <OfferPreview state={state} derived={derived} dispatch={dispatch} today={today} onAnnounce={onAnnounce} />

      <div className="flex justify-end lg:col-span-2">
        <button type="button" onClick={onNext} className={buttonClasses("secondary", "md")}>
          Dalej: plan pracy
          <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

function OfferPreview({
  state,
  derived,
  dispatch,
  today,
  onAnnounce,
}: Omit<QuoteViewProps, "onNext">) {
  const term = derived.days.length
    ? `${workingDaysLabel(derived.duration)}, od ${formatDayGenitive(derived.startDay)}`
    : "do ustalenia";

  return (
    <section aria-labelledby="demo-offer-title" className="min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="demo-offer-title" className="text-lg font-semibold">
          Podgląd oferty
        </h3>
        <span className="text-xs text-ink-muted">tak zobaczy ją klient</span>
      </div>

      <div className="mt-4 rounded-md border border-line bg-page p-3 sm:p-4">
        <article className="rounded-sm border border-line bg-surface p-4 text-sm sm:p-5">
          <header className="flex items-start justify-between gap-4 border-b border-line pb-3">
            <div>
              <p className="heading text-base">Twoja firma</p>
              <p className="text-xs text-ink-muted">logo i dane firmy</p>
            </div>
            <div className="text-right text-xs text-ink-muted">
              <p className="font-semibold text-ink">Oferta nr {JOB.offerNumber}</p>
              {today ? <p>{formatDateLong(today)}</p> : null}
            </div>
          </header>

          <div className="mt-3">
            <p className="text-xs text-ink-muted">Dla</p>
            <p>
              {JOB.client}, {JOB.place}
            </p>
          </div>

          <p className="mt-3 font-semibold">
            {JOB.title}, {JOB.flatArea} m²
          </p>
          <ul className="mt-2 space-y-2">
            {derived.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="block">{line.name}</span>
                  <span className="block text-xs text-ink-muted tabular-nums">
                    {line.unit === "m2"
                      ? `${formatNumber(line.quantity)} m² × ${formatNumber(line.rate)} zł/m²`
                      : "ryczałt"}
                  </span>
                </span>
                <span className="whitespace-nowrap tabular-nums">{formatPLN(line.valueCents)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-1 border-t border-line pt-3">
            <SumRow label="Netto" value={formatPLN(derived.netCents)} />
            <SumRow label="VAT 8%" value={formatPLN(derived.vatCents)} />
            <SumRow label="Do zapłaty brutto" strong value={formatPLN(derived.grossCents)} />
          </dl>

          <p className="mt-3 text-xs text-ink-muted">
            Termin: {term}. {derived.team.name}.
          </p>
        </article>

        <OfferActions state={state} dispatch={dispatch} onAnnounce={onAnnounce} />
      </div>
    </section>
  );
}

function OfferActions({
  state,
  dispatch,
  onAnnounce,
}: {
  state: DemoState;
  dispatch: Dispatch<DemoAction>;
  onAnnounce: (message: string) => void;
}) {
  if (state.offerStatus === "draft") {
    return (
      <div className="mt-3 space-y-2">
        {state.offerReset ? <Notice>Wycena się zmieniła, więc oferta wróciła do szkicu.</Notice> : null}
        <button
          type="button"
          className={buttonClasses("primary", "md", "w-full")}
          onClick={() => {
            dispatch({ type: "sendOffer" });
            onAnnounce("Symulacja: oferta ma status wysłana. Nic nie zostało wysłane.");
          }}
        >
          <Send aria-hidden="true" size={16} strokeWidth={1.75} />
          Symuluj wysłanie oferty
        </button>
        <p className="text-xs text-ink-muted">To demonstracja. Oferta nie zostanie nigdzie wysłana.</p>
      </div>
    );
  }

  if (state.offerStatus === "sent") {
    return (
      <div className="mt-3 space-y-2">
        <Notice tone="demo">
          <strong>Symulacja.</strong> Oferta ma status „wysłana”, ale nie wyszła poza tę stronę. W programie klient otwiera
          ofertę z linku i może ją zaakceptować.
        </Notice>
        <button
          type="button"
          className={buttonClasses("secondary", "md", "w-full")}
          onClick={() => {
            dispatch({ type: "acceptOffer" });
            onAnnounce("Symulacja: klient zaakceptował ofertę.");
          }}
        >
          <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} />
          Symuluj akceptację klienta
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <Notice tone="success">
        <strong>Symulacja.</strong> Tak wygląda oferta zaakceptowana przez klienta. W demo nikt niczego nie potwierdził.
      </Notice>
    </div>
  );
}
