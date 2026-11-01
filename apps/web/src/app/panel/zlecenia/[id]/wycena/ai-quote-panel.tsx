"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Camera, Check, CircleHelp, ImagePlus, Info, Sparkles, X } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import { AI_MAX_PHOTOS, type DraftLine } from "@/lib/ai-quote";
import { plural, unitLabel } from "@/lib/labels";
import { formatPLN, lineNetCents, parseMoneyToCents, parseQuantityToMilli } from "@/lib/money";
import { draftQuoteWithAi, type AiQuoteState } from "@/server/actions/ai";

export type AiMode = "on" | "example" | "off";

interface Photo {
  id: string;
  blob: Blob;
  url: string;
}

/** Zmniejsza zdjęcie w przeglądarce: dłuższy bok do 1568 px, JPEG. Szybciej i taniej, a AI widzi to samo. */
async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1568 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Nie udało się przygotować zdjęcia."))), "image/jpeg", 0.82),
  );
}

function lineValue(line: DraftLine) {
  const quantity = parseQuantityToMilli(line.quantity);
  const price = parseMoneyToCents(line.price);
  return quantity !== null && price !== null ? lineNetCents(quantity, price) : null;
}

export function AiQuotePanel({ jobId, mode, onApply }: { jobId: string; mode: AiMode; onApply: (lines: DraftLine[]) => void }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<AiQuoteState, FormData>(draftQuoteWithAi, {});
  const [, startTransition] = useTransition();
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [applied, setApplied] = useState<{ key: string; count: number } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const photoUrls = useRef<string[]>([]);
  const draft = state.draft;

  // Nowy wynik: wszystkie pozycje zaznaczone. Ustawiamy to w trakcie renderu, a nie w efekcie.
  const [seenResult, setSeenResult] = useState<string | undefined>(undefined);
  if (state.resultKey !== seenResult) {
    setSeenResult(state.resultKey);
    setSelected(new Set(state.draft?.lines.map((line) => line.key) ?? []));
    setApplied(null);
  }

  // Przewiń do listy, gdy przyjdzie nowy wynik.
  useEffect(() => {
    if (state.resultKey) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [state.resultKey]);

  // Podglądy zdjęć zwalniamy dopiero przy usunięciu zdjęcia albo opuszczeniu strony.
  useEffect(() => {
    const urls = photoUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  if (mode === "off") {
    return (
      <p className="flex gap-2 rounded-lg border border-dashed border-line-strong/50 p-4 text-sm text-ink-muted">
        <Sparkles aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        Wycena AI nie jest włączona na tym serwerze.
      </p>
    );
  }

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setPhotoError(null);
    const room = AI_MAX_PHOTOS - photos.length;
    if (room <= 0) {
      setPhotoError(`Możesz dodać najwyżej ${AI_MAX_PHOTOS} zdjęć.`);
      return;
    }
    setPreparing(true);
    try {
      const added: Photo[] = [];
      for (const file of [...files].slice(0, room)) {
        const blob = await compressImage(file);
        const url = URL.createObjectURL(blob);
        photoUrls.current.push(url);
        added.push({ id: crypto.randomUUID(), blob, url });
      }
      setPhotos((current) => [...current, ...added]);
      if (files.length > room) setPhotoError(`Dodano ${room} z ${files.length} zdjęć. Limit to ${AI_MAX_PHOTOS}.`);
    } catch {
      setPhotoError("Nie udało się odczytać zdjęcia. Spróbuj z innym plikiem.");
    } finally {
      setPreparing(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function submit() {
    const data = new FormData();
    data.set("jobId", jobId);
    data.set("description", description);
    if (mode === "example") data.set("mode", "example");
    photos.forEach((photo, index) => data.append("photos", photo.blob, `zdjecie-${index + 1}.jpg`));
    startTransition(() => action(data));
  }

  function apply() {
    if (!draft) return;
    const lines = draft.lines.filter((line) => selected.has(line.key));
    onApply(lines);
    setApplied({ key: state.resultKey ?? "", count: lines.length });
  }

  if (!open) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-ink p-4 text-white sm:p-5">
        <div className="flex min-w-0 gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent text-ink">
            <Sparkles aria-hidden="true" size={20} strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h2 className="heading text-lg">Wycena AI ze zdjęć i opisu</h2>
            <p className="text-sm text-white/75">Opisz prace albo dodaj zdjęcia. AI zaproponuje pozycje z Twojego katalogu.</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={buttonClasses("accent", "md")}>
          <Sparkles aria-hidden="true" size={16} strokeWidth={2} />
          Przygotuj z AI
        </button>
      </section>
    );
  }

  const selectedLines = draft?.lines.filter((line) => selected.has(line.key)) ?? [];
  const selectedTotal = selectedLines.reduce((sum, line) => sum + (lineValue(line) ?? 0), 0);

  return (
    <section aria-labelledby="ai-quote-title" className="overflow-hidden rounded-lg border border-ink/80">
      <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3 text-white sm:px-5">
        <h2 id="ai-quote-title" className="heading flex items-center gap-2 text-lg">
          <Sparkles aria-hidden="true" size={18} strokeWidth={1.75} className="text-accent" />
          Wycena AI
        </h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex size-9 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Zwiń wycenę AI"
        >
          <X aria-hidden="true" size={18} strokeWidth={1.75} />
        </button>
      </div>

      <div className="space-y-4 bg-surface px-4 py-4 sm:px-5 sm:py-5">
        {mode === "example" ? (
          <p className="flex gap-2 rounded-md bg-warning-soft p-3 text-sm">
            <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-warning" />
            <span>
              Na tym serwerze nie ma klucza ANTHROPIC_API_KEY, więc zobaczysz <strong>przykład bez AI</strong>: pozycje z katalogu
              dobrane po słowach z opisu. Po dodaniu klucza szkic przygotuje model na podstawie opisu i zdjęć.
            </span>
          </p>
        ) : null}

        <div>
          <label htmlFor="ai-description" className="mb-1 block text-sm font-medium">
            Co jest do zrobienia
          </label>
          <textarea
            id="ai-description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="np. Malowanie salonu 4 × 5 m i przedpokoju, wysokość 2,6 m, dwie warstwy, farbę kupujemy my. Albo wklej wiadomość od klienta."
            className="w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 py-2.5 text-base placeholder:text-ink-muted/80 hover:border-ink-muted focus:border-ink"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">
            Zdjęcia <span className="font-normal text-ink-muted">(opcjonalnie, do {AI_MAX_PHOTOS})</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => (
              <div key={photo.id} className="relative size-20 overflow-hidden rounded-md border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element -- podgląd lokalnego pliku, bez optymalizacji Next */}
                <img src={photo.url} alt={`Zdjęcie ${index + 1}`} className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(photo.url);
                    setPhotos((current) => current.filter((item) => item.id !== photo.id));
                  }}
                  className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-ink/80 text-white hover:bg-ink"
                  aria-label={`Usuń zdjęcie ${index + 1}`}
                >
                  <X aria-hidden="true" size={14} strokeWidth={2} />
                </button>
              </div>
            ))}
            {photos.length < AI_MAX_PHOTOS ? (
              <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong text-xs text-ink-muted transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink hover:border-ink hover:text-ink">
                {preparing ? "Wczytuję…" : (
                  <>
                    <ImagePlus aria-hidden="true" size={20} strokeWidth={1.75} />
                    Dodaj
                  </>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={preparing}
                  onChange={(event) => addPhotos(event.target.files)}
                  className="sr-only"
                  aria-label="Dodaj zdjęcia"
                />
              </label>
            ) : null}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
            <Camera aria-hidden="true" size={14} strokeWidth={1.75} />
            Na telefonie możesz zrobić zdjęcie od razu. Najlepiej całe ściany i podłogę, z dobrym światłem.
          </p>
          {photoError ? <p className="mt-1 text-sm text-danger">{photoError}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={pending || preparing || (!description.trim() && !photos.length)}
            className={buttonClasses("primary", "md")}
          >
            <Sparkles aria-hidden="true" size={16} strokeWidth={2} />
            {pending ? "AI przygotowuje szkic…" : draft ? "Przygotuj jeszcze raz" : "Przygotuj szkic wyceny"}
          </button>
          {pending ? <span className="text-sm text-ink-muted">Zwykle trwa to od kilkunastu sekund do minuty.</span> : null}
        </div>

        {state.ok === false && state.message ? (
          <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm">
            {state.message}
          </p>
        ) : null}

        {draft ? (
          <div ref={resultRef} className="space-y-4 border-t border-line pt-4" aria-live="polite">
            {state.example ? (
              <p className="text-xs font-semibold text-warning">Przykład bez AI, ilości przykładowe.</p>
            ) : null}
            <p className="text-sm">{draft.summary}</p>
            {draft.lines.length ? (
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Proponowane pozycje</legend>
                <ul className="divide-y divide-line rounded-md border border-line">
                  {draft.lines.map((line) => {
                    const checked = selected.has(line.key);
                    const value = lineValue(line);
                    return (
                      <li key={line.key}>
                        <label className="flex cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors hover:bg-page">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelected((current) => {
                                const next = new Set(current);
                                if (next.has(line.key)) next.delete(line.key);
                                else next.add(line.key);
                                return next;
                              })
                            }
                            className="mt-1 size-4 shrink-0 cursor-pointer accent-ink"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium">{line.name}</span>
                            <span className="block text-xs text-ink-muted">
                              {line.unit === "ryczalt" ? "ryczałt" : `${line.quantity} ${unitLabel[line.unit]}`} × {line.price} zł netto
                              {line.note ? `, ${line.note}` : ""}
                            </span>
                            <span
                              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold ${
                                line.fromCatalog ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
                              }`}
                            >
                              {line.fromCatalog ? "cena z katalogu" : "cena szacunkowa"}
                            </span>
                          </span>
                          <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{value !== null ? formatPLN(value) : "–"}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ) : (
              <p className="text-sm text-ink-muted">AI nie zaproponowało żadnych pozycji.</p>
            )}

            {draft.assumptions.length || draft.questions.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {draft.assumptions.length ? (
                  <div>
                    <p className="mb-1.5 text-sm font-medium">Założenia</p>
                    <ul className="space-y-1 text-sm text-ink-muted">
                      {draft.assumptions.map((item) => (
                        <li key={item} className="flex gap-2">
                          <Check aria-hidden="true" size={14} strokeWidth={2.25} className="mt-0.5 shrink-0 text-success" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {draft.questions.length ? (
                  <div>
                    <p className="mb-1.5 text-sm font-medium">Do sprawdzenia przed wysłaniem</p>
                    <ul className="space-y-1 text-sm text-ink-muted">
                      {draft.questions.map((item) => (
                        <li key={item} className="flex gap-2">
                          <CircleHelp aria-hidden="true" size={14} strokeWidth={2} className="mt-0.5 shrink-0 text-warning" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {draft.lines.length ? (
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={apply} disabled={!selectedLines.length} className={buttonClasses("accent", "md")}>
                  Dodaj zaznaczone do wyceny
                </button>
                <span className="text-sm text-ink-muted">
                  {selectedLines.length} z {draft.lines.length}, razem {formatPLN(selectedTotal)} netto
                </span>
              </div>
            ) : null}
            {applied && applied.key === state.resultKey ? (
              <p className="rounded-md bg-success-soft p-3 text-sm" role="status">
                Dodano {plural(applied.count, "pozycję", "pozycje", "pozycji")} do wyceny poniżej. Sprawdź ilości i zapisz wycenę.
              </p>
            ) : null}
            {typeof state.remaining === "number" && state.limit ? (
              <p className="text-xs text-ink-muted">
                Pozostało {state.remaining} z {state.limit} szkiców AI na dobę.
              </p>
            ) : null}
          </div>
        ) : null}

        <p className="text-xs text-ink-muted">
          Opis i zdjęcia wysyłamy do modelu AI (Anthropic, Claude) tylko po to, żeby przygotować szkic. Każdą pozycję sprawdzasz Ty,
          zanim oferta trafi do klienta.
        </p>
      </div>
    </section>
  );
}
