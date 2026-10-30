"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/panel/action-button";
import { FormAlert, SelectField, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import { UNITS, unitLabel, type Unit } from "@/lib/labels";
import { amountInputValue } from "@/lib/money";
import { addPriceItem, deletePriceItem, updatePriceItem } from "@/server/actions/company";

export function AddPriceItemForm() {
  const [state, action] = useActionState(addPriceItem, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <NewItemFields key={state.resetKey ?? "initial"} state={state} />
      <FormAlert state={state} />
      <SubmitButton>Dodaj do katalogu</SubmitButton>
    </form>
  );
}

function NewItemFields({ state }: { state: FormState }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <>
      <TextField
        id="item-new-name"
        name="name"
        label="Nazwa pozycji"
        placeholder="np. Malowanie ścian, 2 warstwy"
        defaultValue={fresh ? "" : valueOf(state, "name")}
        error={errors.name}
      />
      <div className="grid grid-cols-2 gap-4">
        <SelectField id="item-new-unit" name="unit" label="Jednostka" defaultValue={fresh ? "m2" : valueOf(state, "unit", "m2")}>
          {UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {unitLabel[unit]}
            </option>
          ))}
        </SelectField>
        <TextField
          id="item-new-price"
          name="price"
          label="Cena netto, zł"
          inputMode="decimal"
          defaultValue={fresh ? "" : valueOf(state, "price")}
          error={errors.price}
        />
      </div>
    </>
  );
}

export function PriceItemRow({ item }: { item: { id: string; name: string; unit: Unit; priceCents: number } }) {
  // Na telefonie „Zapisz” pokazujemy dopiero po zmianie w wierszu, żeby lista nie była trzy razy dłuższa.
  const [dirty, setDirty] = useState(false);
  const [state, action] = useActionState(async (previous: FormState, formData: FormData) => {
    const result = await updatePriceItem(previous, formData);
    if (result.ok) setDirty(false);
    return result;
  }, initialFormState);
  const errors = state.errors ?? {};
  const base = `item-${item.id}`;
  return (
    <li className="px-4 py-3 sm:px-5">
      <div className="flex items-start gap-2">
        <form
          action={action}
          onChange={() => setDirty(true)}
          noValidate
          className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto] sm:items-start"
        >
          <input type="hidden" name="itemId" value={item.id} />
          <div>
            <label htmlFor={`${base}-name`} className="sr-only">
              Nazwa
            </label>
            <input
              id={`${base}-name`}
              name="name"
              defaultValue={valueOf(state, "name", item.name)}
              aria-invalid={errors.name ? true : undefined}
              className="h-11 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:contents">
            <div>
              <label htmlFor={`${base}-unit`} className="sr-only">
                Jednostka, {item.name}
              </label>
              <select
                id={`${base}-unit`}
                name="unit"
                defaultValue={valueOf(state, "unit", item.unit)}
                className="h-11 w-full rounded-md border border-line-strong bg-surface px-2"
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unitLabel[unit]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${base}-price`} className="sr-only">
                Cena netto w złotych, {item.name}
              </label>
              <div className="flex h-11 items-center rounded-md border border-line-strong bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
                <input
                  id={`${base}-price`}
                  name="price"
                  inputMode="decimal"
                  defaultValue={valueOf(state, "price", amountInputValue(item.priceCents))}
                  aria-invalid={errors.price ? true : undefined}
                  className="h-full w-full min-w-0 bg-transparent pl-3 text-right tabular-nums outline-none"
                />
                <span className="pr-3 pl-1 text-sm text-ink-muted">zł</span>
              </div>
            </div>
          </div>
          <div className={dirty ? "" : "hidden sm:block"}>
            <SubmitButton variant="secondary" pendingLabel="…" className="w-full sm:w-auto">
              Zapisz
            </SubmitButton>
          </div>
          {state.errors || state.message ? (
            <p className={`text-sm sm:col-span-4 ${state.ok ? "text-success" : "text-danger"}`} aria-live="polite">
              {state.errors ? Object.values(state.errors)[0] : state.message}
            </p>
          ) : null}
        </form>
        <ActionButton
          action={deletePriceItem}
          fields={{ itemId: item.id }}
          label={`Usuń z katalogu: ${item.name}`}
          confirmText={`Usunąć „${item.name}” z katalogu? Wyceny, w których już jest, się nie zmienią.`}
          iconOnly
        >
          <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
        </ActionButton>
      </div>
    </li>
  );
}
