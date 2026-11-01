"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, BookmarkPlus, CircleCheck, Plus, Save, Send, Trash2, TriangleAlert, Undo2 } from "lucide-react";
import { FormAlert, SubmitButton } from "@/components/panel/forms";
import { OfferStatusChip } from "@/components/panel/primitives";
import { ShareLink } from "@/components/panel/share-link";
import { buttonClasses } from "@/components/ui";
import { initialFormState } from "@/lib/form-state";
import { plural, UNITS, unitLabel, vatHint, vatLabel, type DecisionStatus, type Unit } from "@/lib/labels";
import {
  amountInputValue,
  formatPLN,
  lineNetCents,
  parseMoneyToCents,
  parseQuantityToMilli,
  quantityInputValue,
  quoteTotals,
  VAT_RATES,
  type VatRate,
} from "@/lib/money";
import type { DraftLine } from "@/lib/ai-quote";
import { saveQuote, saveQuoteTemplate, sendQuote, withdrawQuote, type SaveQuoteResult, type SaveTemplateInput } from "@/server/actions/quotes";
import { AiQuotePanel, type AiMode } from "./ai-quote-panel";

/** Pozycja w postaci zapisanej w bazie: w wycenie i w szablonie. */
type SavedLine = { name: string; unit: Unit; quantityMilli: number; unitPriceCents: number };

export interface QuoteTemplateOption {
  id: string;
  name: string;
  lines: SavedLine[];
}

export interface QuoteEditorProps {
  jobId: string;
  jobTitle: string;
  companyName: string;
  quote: {
    number: number;
    status: DecisionStatus;
    vatRate: VatRate;
    validDays: number;
    depositCents: number | null;
    terms: string | null;
    lines: SavedLine[];
    sentLabel: string | null;
    decidedLabel: string | null;
    decidedName: string | null;
    decidedIp: string | null;
    earlyStartRequested: boolean;
  } | null;
  catalog: { id: string; name: string; unit: Unit; priceCents: number }[];
  templates: QuoteTemplateOption[];
  suggestedVat: { rate: VatRate; reason: string } | null;
  share: { url: string; phone: string | null; email: string | null };
  ai: AiMode;
}

interface EditorLine {
  key: string;
  name: string;
  unit: Unit;
  quantity: string;
  price: string;
}

/** Wynik ostatniego zapisu przeżywa ponowne zamontowanie edytora po zmianie statusu oferty. */
const lastResults = new Map<string, SaveQuoteResult>();
function takeLastResult(jobId: string) {
  const result = lastResults.get(jobId) ?? null;
  lastResults.delete(jobId);
  return result;
}

function fromSaved(line: SavedLine): Omit<EditorLine, "key"> {
  return { name: line.name, unit: line.unit, quantity: quantityInputValue(line.quantityMilli), price: amountInputValue(line.unitPriceCents) };
}

/** Klucze z pozycji na liście: takie same na serwerze i w przeglądarce, więc identyfikatory pól się zgadzają. */
function toEditorLines(lines: SavedLine[]): EditorLine[] {
  return lines.map((line, index) => ({ key: `line-${index + 1}`, ...fromSaved(line) }));
}

export function QuoteEditor({ jobId, jobTitle, companyName, quote, catalog, templates, suggestedVat, share, ai }: QuoteEditorProps) {
  const locked = quote?.status === "accepted";
  const [lines, setLines] = useState<EditorLine[]>(() => (quote ? toEditorLines(quote.lines) : []));
  const [vatRate, setVatRate] = useState<VatRate>(quote?.vatRate ?? suggestedVat?.rate ?? "8");
  const [validDays, setValidDays] = useState(String(quote?.validDays ?? 14));
  const [deposit, setDeposit] = useState(quote?.depositCents ? amountInputValue(quote.depositCents) : "");
  const [terms, setTerms] = useState(quote?.terms ?? "");
  const [result, setResult] = useState<SaveQuoteResult | null>(() => takeLastResult(jobId));
  const [inserted, setInserted] = useState("");
  const [saving, startSaving] = useTransition();
  const lastAdded = useRef<string | null>(null);
  const addedCount = useRef(0);

  const parsed = useMemo(
    () =>
      lines.map((line) => {
        const quantityMilli = parseQuantityToMilli(line.quantity);
        const unitPriceCents = parseMoneyToCents(line.price);
        return {
          ...line,
          quantityMilli,
          unitPriceCents,
          valueCents: quantityMilli !== null && unitPriceCents !== null ? lineNetCents(quantityMilli, unitPriceCents) : null,
          nameError: line.name.trim() === "",
        };
      }),
    [lines],
  );
  const totals = quoteTotals(
    parsed.filter((line) => line.valueCents !== null).map((line) => ({ quantityMilli: line.quantityMilli!, unitPriceCents: line.unitPriceCents! })),
    vatRate,
  );
  const linesInvalid = parsed.some((line) => line.valueCents === null || line.nameError);
  const savedLines: SavedLine[] | null = linesInvalid
    ? null
    : parsed.map((line) => ({ name: line.name.trim(), unit: line.unit, quantityMilli: line.quantityMilli!, unitPriceCents: line.unitPriceCents! }));
  const depositCents = deposit.trim() ? parseMoneyToCents(deposit) : null;
  const validDaysNumber = Number(validDays);
  const invalid =
    linesInvalid ||
    (deposit.trim() !== "" && depositCents === null) ||
    !Number.isInteger(validDaysNumber) ||
    validDaysNumber < 1 ||
    validDaysNumber > 365;

  const payload = useMemo(
    () =>
      JSON.stringify({
        vatRate,
        validDays,
        deposit,
        terms,
        lines: lines.map(({ name, unit, quantity, price }) => [name, unit, quantity, price]),
      }),
    [vatRate, validDays, deposit, terms, lines],
  );
  const [savedPayload, setSavedPayload] = useState(payload);
  const dirty = payload !== savedPayload;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!lastAdded.current) return;
    document.getElementById(`${lastAdded.current}-name`)?.focus();
    lastAdded.current = null;
  }, [lines]);

  function update(key: string, patch: Partial<EditorLine>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  function move(index: number, delta: number) {
    setLines((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const copy = [...current];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  function addLine(line?: Omit<EditorLine, "key">) {
    addedCount.current += 1;
    const key = `new-${addedCount.current}`;
    lastAdded.current = line ? null : key;
    setLines((current) => [...current, { key, name: "", unit: "m2", quantity: "1", price: "", ...line }]);
  }

  /** Pozycje z AI albo z szablonu trafiają na koniec listy; zapisuje się je razem z resztą. */
  function appendLines(newLines: Omit<EditorLine, "key">[]) {
    const added = newLines.map((line) => {
      addedCount.current += 1;
      return { key: `new-${addedCount.current}`, ...line };
    });
    setLines((current) => [...current, ...added]);
  }

  function addDraftLines(draftLines: DraftLine[]) {
    appendLines(draftLines.map(({ name, unit, quantity, price }) => ({ name, unit, quantity, price })));
  }

  function insertTemplate(template: QuoteTemplateOption) {
    appendLines(template.lines.map(fromSaved));
    setInserted(
      `Wstawiono ${plural(template.lines.length, "pozycję", "pozycje", "pozycji")} z szablonu „${template.name}”. Popraw ilości i zapisz wycenę.`,
    );
  }

  function save() {
    if (invalid) {
      setResult({ ok: false, message: "Popraw zaznaczone pola, zanim zapiszesz." });
      return;
    }
    const snapshot = payload;
    startSaving(async () => {
      const response = await saveQuote({ jobId, vatRate, validDays: validDaysNumber, depositCents, terms, lines: savedLines ?? [] });
      setResult(response);
      if (response.ok) {
        setSavedPayload(snapshot);
        setInserted("");
        lastResults.set(jobId, response);
      }
    });
  }

  return (
    <div className="space-y-6">
      {locked ? (
        <p className="flex gap-2 rounded-md border border-success/30 bg-success-soft p-3 text-sm">
          <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
          <span>
            Oferta jest zaakceptowana przez klienta, więc nie można jej już zmieniać. Dodatkowe roboty zapisz w zakładce{" "}
            <Link href={`/panel/zlecenia/${jobId}/prace-dodatkowe`} className="font-semibold text-ink underline">
              Prace dodatkowe
            </Link>
            .
          </span>
        </p>
      ) : null}

      {!locked ? <AiQuotePanel jobId={jobId} mode={ai} onApply={addDraftLines} /> : null}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="space-y-6"
        aria-label="Wycena"
      >
        <section aria-labelledby="quote-lines-title" className="rounded-lg border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <h2 id="quote-lines-title" className="heading text-lg">
                Zakres prac
              </h2>
              {quote ? <p className="text-sm text-ink-muted">Oferta nr {quote.number}</p> : null}
            </div>
            {quote ? <OfferStatusChip status={quote.status} /> : null}
          </div>

          {lines.length ? (
            <div>
              <div
                aria-hidden="true"
                className="hidden grid-cols-[minmax(0,1fr)_6rem_6.5rem_7.5rem_7.5rem_6.5rem] gap-2 border-b border-line bg-page px-5 py-2 text-xs font-medium text-ink-muted lg:grid"
              >
                <span>Pozycja</span>
                <span>Ilość</span>
                <span>Jednostka</span>
                <span>Cena netto</span>
                <span className="text-right">Wartość netto</span>
                <span />
              </div>
              <ol className="divide-y divide-line">
                {parsed.map((line, index) => (
                  <li
                    key={line.key}
                    className="grid grid-cols-2 gap-2 px-4 py-3 sm:grid-cols-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_6rem_6.5rem_7.5rem_7.5rem_6.5rem] lg:items-start"
                  >
                    <div className="col-span-2 sm:col-span-4 lg:col-span-1">
                      <label htmlFor={`${line.key}-name`} className="mb-1 block text-xs font-medium text-ink-muted lg:sr-only">
                        Pozycja {index + 1}
                      </label>
                      <input
                        id={`${line.key}-name`}
                        value={line.name}
                        disabled={locked}
                        onChange={(event) => update(line.key, { name: event.target.value })}
                        placeholder="np. Malowanie ścian"
                        aria-invalid={line.nameError ? true : undefined}
                        className={`h-11 w-full min-w-0 rounded-md border bg-surface px-3 disabled:bg-muted ${
                          line.nameError ? "border-danger" : "border-line-strong"
                        }`}
                      />
                    </div>
                    <LineNumber
                      id={`${line.key}-qty`}
                      label="Ilość"
                      context={line.name}
                      value={line.quantity}
                      invalid={line.quantityMilli === null}
                      disabled={locked}
                      onChange={(value) => update(line.key, { quantity: value })}
                    />
                    <div>
                      <label htmlFor={`${line.key}-unit`} className="mb-1 block text-xs font-medium text-ink-muted lg:sr-only">
                        Jednostka<span className="sr-only">, {line.name}</span>
                      </label>
                      <select
                        id={`${line.key}-unit`}
                        value={line.unit}
                        disabled={locked}
                        onChange={(event) => update(line.key, { unit: event.target.value as Unit })}
                        className="h-11 w-full rounded-md border border-line-strong bg-surface px-2 disabled:bg-muted"
                      >
                        {UNITS.map((unit) => (
                          <option key={unit} value={unit}>
                            {unitLabel[unit]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <LineNumber
                      id={`${line.key}-price`}
                      label="Cena netto, zł"
                      context={line.name}
                      value={line.price}
                      invalid={line.unitPriceCents === null}
                      disabled={locked}
                      onChange={(value) => update(line.key, { price: value })}
                    />
                    <p className="flex h-11 items-center justify-between gap-2 sm:col-span-2 lg:col-span-1 lg:mt-0 lg:justify-end">
                      <span className="text-xs text-ink-muted lg:sr-only">Wartość netto</span>
                      <span className="font-semibold tabular-nums">
                        {line.valueCents !== null ? formatPLN(line.valueCents) : "–"}
                      </span>
                    </p>
                    <div className="col-span-2 flex items-center justify-end gap-1 sm:col-span-2 lg:col-span-1">
                      <IconButton label={`Przesuń wyżej: ${line.name || `pozycja ${index + 1}`}`} disabled={locked || index === 0} onClick={() => move(index, -1)}>
                        <ArrowUp aria-hidden="true" size={16} strokeWidth={1.75} />
                      </IconButton>
                      <IconButton
                        label={`Przesuń niżej: ${line.name || `pozycja ${index + 1}`}`}
                        disabled={locked || index === lines.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <ArrowDown aria-hidden="true" size={16} strokeWidth={1.75} />
                      </IconButton>
                      <IconButton
                        label={`Usuń: ${line.name || `pozycja ${index + 1}`}`}
                        disabled={locked}
                        onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))}
                      >
                        <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
                      </IconButton>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="px-4 py-6 text-sm text-ink-muted sm:px-5">
              {templates.length
                ? "Wycena jest pusta. Wstaw szablon, dodaj pozycje z katalogu stawek albo wpisz własne."
                : "Wycena jest pusta. Dodaj pozycje z katalogu stawek albo wpisz własne."}
            </p>
          )}

          {!locked || lines.length ? (
            <div className="space-y-3 border-t border-line px-4 py-3 sm:px-5">
              {!locked ? (
                <div className="flex flex-col gap-2 md:flex-row md:items-center">
                  {templates.length ? (
                    <>
                      <label htmlFor="add-template" className="sr-only">
                        Wstaw wszystkie pozycje z szablonu
                      </label>
                      <select
                        id="add-template"
                        value=""
                        onChange={(event) => {
                          const template = templates.find((entry) => entry.id === event.target.value);
                          if (template) insertTemplate(template);
                        }}
                        className="h-11 min-w-0 rounded-md border border-line-strong bg-surface px-3 md:flex-1"
                      >
                        <option value="">Wstaw szablon…</option>
                        {templates.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.name}, {plural(template.lines.length, "pozycja", "pozycje", "pozycji")}
                          </option>
                        ))}
                      </select>
                    </>
                  ) : null}
                  <label htmlFor="add-from-catalog" className="sr-only">
                    Dodaj pozycję z katalogu stawek
                  </label>
                  <select
                    id="add-from-catalog"
                    value=""
                    onChange={(event) => {
                      const item = catalog.find((entry) => entry.id === event.target.value);
                      if (item) addLine({ name: item.name, unit: item.unit, quantity: "1", price: amountInputValue(item.priceCents) });
                    }}
                    className="h-11 min-w-0 rounded-md border border-line-strong bg-surface px-3 md:flex-1"
                  >
                    <option value="">Dodaj z katalogu stawek…</option>
                    {catalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}, {formatPLN(item.priceCents)}
                        {item.unit === "ryczalt" ? ", ryczałt" : `/${unitLabel[item.unit]}`}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => addLine()} className={buttonClasses("secondary", "md")}>
                    <Plus aria-hidden="true" size={16} strokeWidth={2} />
                    Własna pozycja
                  </button>
                </div>
              ) : null}
              <p aria-live="polite" className="text-sm empty:hidden">
                {inserted}
              </p>
              {lines.length ? (
                <SaveAsTemplate lines={savedLines} suggestedName={jobTitle} templateNames={templates.map((template) => template.name)} />
              ) : null}
            </div>
          ) : null}
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="quote-terms-title" className="space-y-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
            <h2 id="quote-terms-title" className="text-lg font-semibold">
              Warunki
            </h2>
            <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
              <div className="sm:col-span-3">
                <label htmlFor="quote-vat" className="mb-1 block text-sm font-medium">
                  Stawka VAT
                </label>
                <select
                  id="quote-vat"
                  value={vatRate}
                  disabled={locked}
                  onChange={(event) => setVatRate(event.target.value as VatRate)}
                  aria-describedby="quote-vat-hint"
                  className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 disabled:bg-muted sm:w-64"
                >
                  {VAT_RATES.map((rate) => (
                    <option key={rate} value={rate}>
                      {vatLabel[rate]}
                    </option>
                  ))}
                </select>
                <p id="quote-vat-hint" className="mt-1 text-xs text-ink-muted">
                  {vatHint[vatRate]}
                  {suggestedVat && suggestedVat.rate !== vatRate ? ` Dla tego zlecenia zwykle: ${vatLabel[suggestedVat.rate]} (${suggestedVat.reason}).` : ""}
                </p>
              </div>
              <PlainField
                id="quote-deposit"
                label="Zaliczka po akceptacji, zł brutto"
                optional
                value={deposit}
                disabled={locked}
                invalid={deposit.trim() !== "" && depositCents === null}
                onChange={setDeposit}
              />
              <PlainField
                id="quote-valid"
                label="Oferta ważna, dni"
                value={validDays}
                disabled={locked}
                invalid={!Number.isInteger(validDaysNumber) || validDaysNumber < 1 || validDaysNumber > 365}
                onChange={setValidDays}
              />
            </div>
            <div>
              <label htmlFor="quote-terms" className="mb-1 block text-sm font-medium">
                Uwagi dla klienta <span className="font-normal text-ink-muted">(opcjonalnie)</span>
              </label>
              <textarea
                id="quote-terms"
                rows={3}
                value={terms}
                disabled={locked}
                onChange={(event) => setTerms(event.target.value)}
                placeholder="np. materiały po stronie klienta, prace trwają ok. 4 dni robocze"
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 disabled:bg-muted"
              />
            </div>
          </section>

          <section aria-labelledby="quote-totals-title" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
            <h2 id="quote-totals-title" className="text-lg font-semibold">
              Podsumowanie
            </h2>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Netto</dt>
                <dd className="tabular-nums">{formatPLN(totals.netCents)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">{vatLabel[vatRate]}</dt>
                <dd className="tabular-nums">{formatPLN(totals.vatCents)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2">
                <dt className="font-semibold">Do zapłaty brutto</dt>
                <dd className="heading text-2xl tabular-nums" aria-live="polite">
                  {formatPLN(totals.grossCents)}
                </dd>
              </div>
              {depositCents ? (
                <div className="flex justify-between gap-4 text-ink-muted">
                  <dt>Zaliczka</dt>
                  <dd className="tabular-nums">{formatPLN(depositCents)}</dd>
                </div>
              ) : null}
            </dl>
            {!locked ? (
              <div className="mt-4 space-y-2">
                <button type="submit" disabled={saving} className={buttonClasses("primary", "lg", "w-full")}>
                  <Save aria-hidden="true" size={18} strokeWidth={1.75} />
                  {saving ? "Zapisywanie…" : dirty ? "Zapisz wycenę" : "Zapisano"}
                </button>
                {dirty ? <p className="text-center text-xs text-ink-muted">Masz niezapisane zmiany.</p> : null}
              </div>
            ) : null}
            <div className="mt-3">
              <FormAlert state={result ? { ok: result.ok, message: result.message } : {}} />
            </div>
          </section>
        </div>

        {/* Telefon i tablet: zapis zawsze pod ręką, nad dolnym menu, bez przewijania do podsumowania. */}
        {!locked && dirty ? (
          <>
            <div aria-hidden="true" className="h-16 lg:hidden" />
            <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-surface/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
                <p className="min-w-0 text-sm">
                  <span className="block text-xs text-ink-muted">Niezapisane zmiany</span>
                  <span className="font-semibold tabular-nums">{formatPLN(totals.grossCents)} brutto</span>
                </p>
                <button type="submit" disabled={saving} className={buttonClasses("primary", "md", "shrink-0")}>
                  <Save aria-hidden="true" size={16} strokeWidth={1.75} />
                  {saving ? "Zapisywanie…" : "Zapisz"}
                </button>
              </div>
            </div>
          </>
        ) : null}
      </form>

      <SharePanel jobId={jobId} jobTitle={jobTitle} companyName={companyName} quote={quote} share={share} dirty={dirty} hasLines={lines.length > 0} />
    </div>
  );
}

/** Zapis pozycji jako szablonu bez osobnego formularza: pole jest w formularzu wyceny, więc Enter zapisuje tylko szablon. */
function SaveAsTemplate({
  lines,
  suggestedName,
  templateNames,
}: {
  lines: SaveTemplateInput["lines"] | null;
  suggestedName: string;
  templateNames: string[];
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [result, setResult] = useState<SaveQuoteResult | null>(null);
  const [saving, startSaving] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const trimmed = name.trim();
  const replaces = templateNames.includes(trimmed);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      toggleRef.current?.focus();
    }
  }, [open]);

  function close() {
    returnFocus.current = true;
    setOpen(false);
  }

  function cancel() {
    setResult(null);
    close();
  }

  function save() {
    if (saving) return;
    if (!lines) {
      setResult({ ok: false, message: "Popraw zaznaczone pozycje, zanim zapiszesz szablon." });
      return;
    }
    if (!trimmed) {
      setResult({ ok: false, message: "Wpisz nazwę szablonu." });
      return;
    }
    startSaving(async () => {
      const response = await saveQuoteTemplate({ name: trimmed, lines });
      setResult(response);
      if (response.ok) close();
    });
  }

  if (!open) {
    return (
      <div className="space-y-2">
        <button
          ref={toggleRef}
          type="button"
          onClick={() => {
            setName((current) => current || suggestedName);
            setResult(null);
            setOpen(true);
          }}
          className={buttonClasses("quiet", "md")}
        >
          <BookmarkPlus aria-hidden="true" size={16} strokeWidth={1.75} />
          Zapisz jako szablon
        </button>
        <FormAlert state={result ?? {}} />
      </div>
    );
  }

  return (
    <div className="rounded-md border border-line bg-page p-3">
      <label htmlFor="template-name" className="mb-1 block text-sm font-medium">
        Nazwa szablonu
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          id="template-name"
          value={name}
          maxLength={120}
          autoComplete="off"
          onChange={(event) => {
            setName(event.target.value);
            if (result && !result.ok) setResult(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              save();
            } else if (event.key === "Escape") {
              event.preventDefault();
              cancel();
            }
          }}
          aria-describedby="template-name-hint"
          className="h-11 min-w-0 rounded-md border border-line-strong bg-surface px-3 sm:flex-1"
        />
        <div className="flex gap-2">
          <button type="button" onClick={save} disabled={saving} className={buttonClasses("secondary", "md", "flex-1 sm:flex-none")}>
            <BookmarkPlus aria-hidden="true" size={16} strokeWidth={1.75} />
            {saving ? "Zapisywanie…" : replaces ? "Zastąp szablon" : "Zapisz szablon"}
          </button>
          <button type="button" onClick={cancel} className={buttonClasses("quiet", "md")}>
            Anuluj
          </button>
        </div>
      </div>
      <p id="template-name-hint" className="mt-1.5 text-xs text-ink-muted">
        {replaces
          ? "Szablon o tej nazwie już jest. Zapis zastąpi jego pozycje pozycjami z tej wyceny."
          : "Szablon zapamięta wszystkie pozycje z ilościami i cenami. Wstawisz go potem w każdej wycenie."}
      </p>
      {result && !result.ok ? (
        <div className="mt-2">
          <FormAlert state={result} />
        </div>
      ) : null}
    </div>
  );
}

function SharePanel({
  jobId,
  jobTitle,
  companyName,
  quote,
  share,
  dirty,
  hasLines,
}: Pick<QuoteEditorProps, "jobId" | "jobTitle" | "companyName" | "quote" | "share"> & { dirty: boolean; hasLines: boolean }) {
  const [state, action] = useActionState(sendQuote, initialFormState);
  const status = quote?.status ?? "draft";

  return (
    <section aria-labelledby="quote-share-title" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <h2 id="quote-share-title" className="text-lg font-semibold">
        Oferta dla klienta
      </h2>

      {status === "draft" || status === "rejected" ? (
        <div className="mt-3 space-y-3">
          {status === "rejected" ? (
            <p className="flex gap-2 rounded-md border border-danger/40 bg-danger-soft p-3 text-sm">
              <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-danger" />
              <span>
                Oferta odrzucona {quote?.decidedLabel}
                {quote?.decidedName ? ` (${quote.decidedName})` : ""}. Popraw wycenę, zapisz i udostępnij ją ponownie.
              </span>
            </p>
          ) : (
            <p className="text-sm text-ink-muted">
              Klient zobaczy ofertę na swojej stronie i zaakceptuje ją online. Zapisujemy imię, datę i godzinę akceptacji.
            </p>
          )}
          {dirty || !quote ? (
            <p className="text-sm font-medium">Najpierw zapisz wycenę.</p>
          ) : !hasLines ? (
            <p className="text-sm font-medium">Dodaj co najmniej jedną pozycję.</p>
          ) : (
            <form action={action}>
              <input type="hidden" name="jobId" value={jobId} />
              <SubmitButton size="lg" pendingLabel="Udostępnianie…">
                <Send aria-hidden="true" size={18} strokeWidth={1.75} />
                Udostępnij ofertę klientowi
              </SubmitButton>
            </form>
          )}
          <FormAlert state={state.ok ? {} : state} />
        </div>
      ) : null}

      {status === "sent" ? (
        <div className="mt-3 space-y-4">
          <p className="text-sm">
            Oferta czeka na klienta{quote?.sentLabel ? `, udostępniona ${quote.sentLabel}` : ""}. Link do wysłania:
          </p>
          <ShareLink
            url={share.url}
            phone={share.phone}
            email={share.email}
            subject={`Oferta nr ${quote?.number}: ${jobTitle}`}
            message={`Dzień dobry, tu ${companyName}. Przesyłam ofertę nr ${quote?.number} na „${jobTitle}”. Można ją przejrzeć i zaakceptować tutaj:`}
          />
          <form action={withdrawQuote}>
            <input type="hidden" name="jobId" value={jobId} />
            <SubmitButton variant="quiet" pendingLabel="Wycofywanie…">
              <Undo2 aria-hidden="true" size={16} strokeWidth={1.75} />
              Wycofaj do poprawek
            </SubmitButton>
          </form>
        </div>
      ) : null}

      {status === "accepted" ? (
        <div className="mt-3 space-y-3 text-sm">
          <p className="flex gap-2 rounded-md border border-success/30 bg-success-soft p-3">
            <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
            <span>
              Zaakceptowana {quote?.decidedLabel} przez: <strong>{quote?.decidedName}</strong>.
              {quote?.decidedIp ? ` Adres IP: ${quote.decidedIp}.` : ""}{" "}
              {quote?.earlyStartRequested
                ? "Z prośbą o rozpoczęcie prac przed upływem 14 dni na odstąpienie od umowy."
                : "Bez prośby o rozpoczęcie prac przed upływem 14 dni na odstąpienie od umowy."}
            </span>
          </p>
          <ShareLink
            url={share.url}
            phone={share.phone}
            email={share.email}
            subject={`Zlecenie: ${jobTitle}`}
            message={`Dzień dobry, tu ${companyName}. Szczegóły zlecenia „${jobTitle}”:`}
          />
        </div>
      ) : null}
    </section>
  );
}

function LineNumber({
  id,
  label,
  context,
  value,
  invalid,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  context: string;
  value: string;
  invalid: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink-muted lg:sr-only">
        {label}
        <span className="sr-only">, {context}</span>
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid ? true : undefined}
        className={`h-11 w-full min-w-0 rounded-md border bg-surface px-3 text-right tabular-nums disabled:bg-muted ${
          invalid ? "border-danger" : "border-line-strong"
        }`}
      />
    </div>
  );
}

function PlainField({
  id,
  label,
  value,
  onChange,
  invalid,
  disabled,
  optional,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  disabled: boolean;
  optional?: boolean;
}) {
  return (
    <div className="sm:col-span-1">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {optional ? <span className="font-normal text-ink-muted"> (opcjonalnie)</span> : null}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid ? true : undefined}
        className={`h-11 w-full rounded-md border bg-surface px-3 tabular-nums disabled:bg-muted ${invalid ? "border-danger" : "border-line-strong"}`}
      />
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-muted hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent lg:size-9"
    >
      {children}
    </button>
  );
}
