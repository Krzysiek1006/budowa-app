"use client";

import { useActionState, useState } from "react";
import { CheckboxField, FormAlert, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import { vatLabel } from "@/lib/labels";
import { formatPLN, parseMoneyToCents, totalsFromNet, type VatRate } from "@/lib/money";
import { addChangeOrder } from "@/server/actions/quotes";

export function ChangeOrderForm({ jobId, vatRate }: { jobId: string; vatRate: VatRate }) {
  const [state, action] = useActionState(addChangeOrder, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <Fields key={state.resetKey ?? "initial"} state={state} vatRate={vatRate} />
      <FormAlert state={state} />
      <SubmitButton>Zapisz pracę dodatkową</SubmitButton>
    </form>
  );
}

function Fields({ state, vatRate }: { state: FormState; vatRate: VatRate }) {
  const [amount, setAmount] = useState(state.ok ? "" : valueOf(state, "amount"));
  const net = parseMoneyToCents(amount);
  const errors = state.errors ?? {};
  return (
    <>
      <TextField
        id="co-title"
        name="title"
        label="Jaka praca"
        placeholder="np. Przesunięcie gniazdka w kuchni"
        defaultValue={state.ok ? "" : valueOf(state, "title")}
        error={errors.title}
      />
      <TextAreaField
        id="co-description"
        name="description"
        label="Zakres i ustalenia"
        optional
        placeholder="Co dokładnie, z jakim materiałem, czy wpływa na termin"
        defaultValue={state.ok ? "" : valueOf(state, "description")}
        error={errors.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="co-amount"
          name="amount"
          label="Cena netto, zł"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          hint={
            net !== null
              ? `Z ${vatLabel[vatRate]}: ${formatPLN(totalsFromNet(net, vatRate).grossCents)}`
              : `Stawka jak w ofercie: ${vatLabel[vatRate]}.`
          }
          error={errors.amount}
        />
      </div>
      <CheckboxField
        id="co-send"
        name="sendNow"
        label="Udostępnij klientowi do potwierdzenia"
        description="Klient zobaczy pracę na swojej stronie i potwierdzi ją przed wykonaniem."
        // React czyści formularz po wysyłce: po błędzie przywracamy wybór, zamiast znów zaznaczać.
        defaultChecked={state.values && !state.ok ? state.values.sendNow === "on" : true}
      />
    </>
  );
}
