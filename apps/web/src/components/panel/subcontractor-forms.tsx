"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { FormAlert, SelectField, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import {
  addSubcontract,
  addSubcontractor,
  deleteSubcontract,
  deleteSubcontractor,
  paySubcontract,
  updateSubcontractor,
} from "@/server/actions/subcontractors";

interface SubcontractorData {
  id: string;
  name: string;
  trade: string | null;
  nip: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
}

export function SubcontractorForm({ subcontractor }: { subcontractor?: SubcontractorData }) {
  const [state, action] = useActionState(subcontractor ? updateSubcontractor : addSubcontractor, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      {subcontractor ? <input type="hidden" name="subcontractorId" value={subcontractor.id} /> : null}
      <SubcontractorFields key={subcontractor ? "edit" : (state.resetKey ?? "initial")} state={state} subcontractor={subcontractor} />
      <FormAlert state={state} />
      <SubmitButton variant={subcontractor ? "secondary" : "primary"}>{subcontractor ? "Zapisz zmiany" : "Dodaj podwykonawcę"}</SubmitButton>
    </form>
  );
}

function SubcontractorFields({ state, subcontractor }: { state: FormState; subcontractor?: SubcontractorData }) {
  const errors = state.errors ?? {};
  const fresh = state.ok && !subcontractor;
  const pick = (key: string, current: string | null | undefined) => (fresh ? "" : valueOf(state, key, current));
  const prefix = subcontractor ? "sub-edit" : "sub-new";
  return (
    <>
      <TextField id={`${prefix}-name`} name="name" label="Nazwa firmy albo imię i nazwisko" defaultValue={pick("name", subcontractor?.name)} error={errors.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={`${prefix}-trade`}
          name="trade"
          label="Branża"
          optional
          placeholder="np. elektryka"
          defaultValue={pick("trade", subcontractor?.trade)}
          error={errors.trade}
        />
        <TextField id={`${prefix}-nip`} name="nip" label="NIP" optional defaultValue={pick("nip", subcontractor?.nip)} error={errors.nip} />
        <TextField id={`${prefix}-phone`} name="phone" type="tel" label="Telefon" optional defaultValue={pick("phone", subcontractor?.phone)} error={errors.phone} />
        <TextField id={`${prefix}-email`} name="email" type="email" label="E-mail" optional defaultValue={pick("email", subcontractor?.email)} error={errors.email} />
      </div>
      <TextAreaField id={`${prefix}-notes`} name="notes" label="Notatki" optional defaultValue={pick("notes", subcontractor?.notes)} error={errors.notes} />
    </>
  );
}

export function DeleteSubcontractorForm({ subcontractorId, name }: { subcontractorId: string; name: string }) {
  const [state, action] = useActionState(deleteSubcontractor, initialFormState);
  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={(event) => {
        if (!window.confirm(`Usunąć podwykonawcę „${name}”?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="subcontractorId" value={subcontractorId} />
      <SubmitButton variant="quiet" pendingLabel="Usuwanie…">
        <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
        Usuń podwykonawcę<span className="sr-only"> {name}</span>
      </SubmitButton>
      <FormAlert state={state} />
    </form>
  );
}

// ---------- Prace podwykonawców przy zleceniu ----------

export function SubcontractForm({ jobId, subcontractors }: { jobId: string; subcontractors: { id: string; name: string; trade: string | null }[] }) {
  const [state, action] = useActionState(addSubcontract, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <SubcontractFields key={state.resetKey ?? "initial"} state={state} subcontractors={subcontractors} />
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Dodaj pracę podwykonawcy</SubmitButton>
    </form>
  );
}

function SubcontractFields({ state, subcontractors }: { state: FormState; subcontractors: { id: string; name: string; trade: string | null }[] }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <>
      <SelectField
        id="subc-who"
        name="subcontractorId"
        label="Podwykonawca"
        defaultValue={fresh ? "" : valueOf(state, "subcontractorId")}
        error={errors.subcontractorId}
      >
        <option value="">Wybierz</option>
        {subcontractors.map((sub) => (
          <option key={sub.id} value={sub.id}>
            {sub.name}
            {sub.trade ? `, ${sub.trade}` : ""}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <TextField
          id="subc-scope"
          name="scope"
          label="Zakres"
          placeholder="np. instalacja elektryczna"
          defaultValue={fresh ? "" : valueOf(state, "scope")}
          error={errors.scope}
        />
        <TextField
          id="subc-amount"
          name="amount"
          label="Umówiona kwota netto, zł"
          inputMode="decimal"
          defaultValue={fresh ? "" : valueOf(state, "amount")}
          error={errors.amount}
        />
      </div>
    </>
  );
}

export function SubcontractPaymentForm({ subcontractId, today, idPrefix }: { subcontractId: string; today: string; idPrefix: string }) {
  const [state, action] = useActionState(paySubcontract, initialFormState);
  return (
    <form action={action} noValidate className="space-y-3">
      <input type="hidden" name="subcontractId" value={subcontractId} />
      <PaymentFields key={state.resetKey ?? "initial"} state={state} today={today} idPrefix={idPrefix} />
      <FormAlert state={state} />
    </form>
  );
}

function PaymentFields({ state, today, idPrefix }: { state: FormState; today: string; idPrefix: string }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-36">
        <TextField
          id={`${idPrefix}-amount`}
          name="amount"
          label="Płatność netto, zł"
          inputMode="decimal"
          defaultValue={fresh ? "" : valueOf(state, "amount")}
          error={errors.amount}
        />
      </div>
      <div className="w-40">
        <TextField id={`${idPrefix}-date`} name="paidOn" type="date" label="Data" defaultValue={fresh ? today : valueOf(state, "paidOn", today)} error={errors.paidOn} />
      </div>
      <SubmitButton variant="secondary">Zapisz płatność</SubmitButton>
    </div>
  );
}

export function DeleteSubcontractForm({ subcontractId, label }: { subcontractId: string; label: string }) {
  const [state, action] = useActionState(deleteSubcontract, initialFormState);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Usunąć tę pracę podwykonawcy?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="subcontractId" value={subcontractId} />
      <button
        type="submit"
        aria-label={label}
        title={label}
        className="flex size-10 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-muted hover:text-ink"
      >
        <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
      </button>
      {state.message && !state.ok ? <p className="mt-1 max-w-56 text-xs text-danger">{state.message}</p> : null}
    </form>
  );
}
