"use client";

import { useActionState } from "react";
import { Printer } from "lucide-react";
import { CheckboxField, FormAlert, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { buttonClasses } from "@/components/ui";
import { initialFormState, type FormState } from "@/lib/form-state";
import { acceptQuote, confirmHandover, decideChangeOrder, rejectHandover, rejectQuote } from "@/server/actions/portal";

/** Imię w zleceniach z konta demo: zmyślone od razu, bo to, co ktoś tu wpisze, widzą inni odwiedzający. */
const DEMO_NAME = "Jan Przykładowy";

/** Imię i nazwisko osoby, która decyduje. W demo bez podpowiedzi z przeglądarki, która podsunęłaby prawdziwe nazwisko. */
function NameField({ id, demo, state, error }: { id: string; demo: boolean; state: FormState; error?: string }) {
  return (
    <TextField
      id={id}
      name="name"
      label="Imię i nazwisko"
      autoComplete={demo ? "off" : "name"}
      defaultValue={valueOf(state, "name", demo ? DEMO_NAME : null)}
      hint={demo ? "Konto demo: zostaw zmyślone imię i nazwisko." : undefined}
      error={error}
    />
  );
}

export function AcceptQuoteForm({ token, offerLabel, demo }: { token: string; offerLabel: string; demo: boolean }) {
  const [state, action] = useActionState(acceptQuote, initialFormState);
  const errors = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <NameField id="accept-name" demo={demo} state={state} error={errors.name} />
      {/* Po błędzie (np. brak nazwiska) React czyści formularz, więc przywracamy zaznaczenia klienta. */}
      <CheckboxField
        id="accept-ok"
        name="accept"
        label={`Akceptuję ${offerLabel} i jej warunki.`}
        defaultChecked={valueOf(state, "accept") === "on"}
        error={errors.accept}
      />
      <CheckboxField
        id="accept-early"
        name="earlyStart"
        defaultChecked={valueOf(state, "earlyStart") === "on"}
        label="Proszę o rozpoczęcie prac przed upływem 14 dni od akceptacji."
        description="Jeśli odstąpię od umowy po rozpoczęciu prac, zapłacę za prace wykonane do tego czasu. Wiem, że po wykonaniu całej usługi utracę prawo odstąpienia od umowy."
      />
      <FormAlert state={state.ok ? state : { ok: false, message: state.errors ? undefined : state.message }} />
      <SubmitButton size="lg" className="w-full sm:w-auto" pendingLabel="Zapisywanie…">
        Akceptuję ofertę
      </SubmitButton>
      <p className="text-xs text-ink-muted">
        Zapisujemy imię i nazwisko, datę i godzinę akceptacji. Potwierdzenie możesz potem wydrukować albo zapisać jako PDF.
      </p>
    </form>
  );
}

export function RejectQuoteForm({ token, demo }: { token: string; demo: boolean }) {
  const [state, action] = useActionState(rejectQuote, initialFormState);
  return (
    <form action={action} noValidate className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <NameField id="reject-name" demo={demo} state={state} error={state.errors?.name} />
      <FormAlert state={state.errors ? {} : state} />
      <SubmitButton variant="secondary" pendingLabel="Zapisywanie…">
        Nie akceptuję oferty
      </SubmitButton>
    </form>
  );
}

export function DecideChangeOrderForm({
  token,
  changeOrderId,
  title,
  demo,
}: {
  token: string;
  changeOrderId: string;
  title: string;
  demo: boolean;
}) {
  const [state, action] = useActionState(decideChangeOrder, initialFormState);
  const id = `decide-${changeOrderId}`;
  return (
    <form action={action} noValidate className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="changeOrderId" value={changeOrderId} />
      <NameField id={`${id}-name`} demo={demo} state={state} error={state.errors?.name} />
      <FormAlert state={state.errors ? {} : state} />
      <div className="flex flex-wrap gap-2">
        {/* Tytuł pracy tylko dla czytników ekranu: na telefonie długi napis wychodził poza kartę. */}
        <SubmitButton name="decision" value="accept" pendingLabel="Zapisywanie…">
          Potwierdzam<span className="sr-only">: {title}</span>
        </SubmitButton>
        <SubmitButton name="decision" value="reject" variant="secondary" pendingLabel="Zapisywanie…">
          Nie zgadzam się<span className="sr-only">: {title}</span>
        </SubmitButton>
      </div>
    </form>
  );
}

export function ConfirmHandoverForm({
  token,
  version,
  confirmLabel,
  demo,
}: {
  token: string;
  version: number;
  confirmLabel: string;
  demo: boolean;
}) {
  const [state, action] = useActionState(confirmHandover, initialFormState);
  const errors = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="version" value={version} />
      <NameField id="handover-name" demo={demo} state={state} error={errors.name} />
      <CheckboxField
        id="handover-ok"
        name="confirm"
        label={confirmLabel}
        defaultChecked={valueOf(state, "confirm") === "on"}
        error={errors.confirm}
      />
      <FormAlert state={state.ok ? state : { ok: false, message: state.errors ? undefined : state.message }} />
      <SubmitButton size="lg" className="w-full sm:w-auto" pendingLabel="Zapisywanie…">
        Potwierdzam odbiór
      </SubmitButton>
      <p className="text-xs text-ink-muted">
        Zapisujemy imię i nazwisko, datę i godzinę potwierdzenia. Protokół możesz potem wydrukować albo zapisać jako PDF.
      </p>
    </form>
  );
}

export function HandoverRemarksForm({ token, demo }: { token: string; demo: boolean }) {
  const [state, action] = useActionState(rejectHandover, initialFormState);
  const errors = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <TextAreaField
        id="handover-comment"
        name="comment"
        label="Co trzeba poprawić"
        rows={3}
        defaultValue={valueOf(state, "comment")}
        error={errors.comment}
      />
      <NameField id="handover-remarks-name" demo={demo} state={state} error={errors.name} />
      <FormAlert state={state.errors ? {} : state} />
      <SubmitButton variant="secondary" pendingLabel="Zapisywanie…">
        Zgłaszam uwagi
      </SubmitButton>
    </form>
  );
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClasses("secondary", "md", "print:hidden")}>
      <Printer aria-hidden="true" size={16} strokeWidth={1.75} />
      Drukuj albo zapisz jako PDF
    </button>
  );
}
