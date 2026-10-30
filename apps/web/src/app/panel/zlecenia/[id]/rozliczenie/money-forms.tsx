"use client";

import { useActionState } from "react";
import { FormAlert, SelectField, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import {
  COST_CATEGORIES,
  costCategoryLabel,
  PAYMENT_KINDS,
  PAYMENT_METHODS,
  paymentKindLabel,
  paymentMethodLabel,
} from "@/lib/labels";
import { addCost, addPayment } from "@/server/actions/work";

export function PaymentForm({ jobId, today }: { jobId: string; today: string }) {
  const [state, action] = useActionState(addPayment, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <PaymentFields key={state.resetKey ?? "initial"} state={state} today={today} />
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Zapisz wpłatę</SubmitButton>
    </form>
  );
}

function PaymentFields({ state, today }: { state: FormState; today: string }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <TextField
          id="pay-amount"
          name="amount"
          label="Kwota brutto, zł"
          inputMode="decimal"
          defaultValue={fresh ? "" : valueOf(state, "amount")}
          error={errors.amount}
        />
        <TextField
          id="pay-date"
          name="paidOn"
          type="date"
          label="Data"
          defaultValue={fresh ? today : valueOf(state, "paidOn", today)}
          error={errors.paidOn}
        />
        <SelectField id="pay-kind" name="kind" label="Rodzaj" defaultValue={fresh ? "zaliczka" : valueOf(state, "kind", "zaliczka")}>
          {PAYMENT_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {paymentKindLabel[kind]}
            </option>
          ))}
        </SelectField>
        <SelectField id="pay-method" name="method" label="Sposób" defaultValue={fresh ? "przelew" : valueOf(state, "method", "przelew")}>
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {paymentMethodLabel[method]}
            </option>
          ))}
        </SelectField>
      </div>
      <TextField id="pay-note" name="note" label="Uwagi" optional defaultValue={fresh ? "" : valueOf(state, "note")} />
    </>
  );
}

export function CostForm({ jobId, today }: { jobId: string; today: string }) {
  const [state, action] = useActionState(addCost, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <CostFields key={state.resetKey ?? "initial"} state={state} today={today} />
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Dodaj koszt</SubmitButton>
    </form>
  );
}

function CostFields({ state, today }: { state: FormState; today: string }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <>
      <TextField
        id="cost-name"
        name="name"
        label="Za co"
        placeholder="np. farba, 45 l"
        defaultValue={fresh ? "" : valueOf(state, "name")}
        error={errors.name}
      />
      <div className="grid grid-cols-2 gap-4">
        <TextField
          id="cost-amount"
          name="amount"
          label="Kwota netto, zł"
          inputMode="decimal"
          defaultValue={fresh ? "" : valueOf(state, "amount")}
          error={errors.amount}
        />
        <TextField
          id="cost-date"
          name="incurredOn"
          type="date"
          label="Data"
          defaultValue={fresh ? today : valueOf(state, "incurredOn", today)}
          error={errors.incurredOn}
        />
      </div>
      <SelectField id="cost-category" name="category" label="Rodzaj" defaultValue={fresh ? "materialy" : valueOf(state, "category", "materialy")}>
        {COST_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {costCategoryLabel[category]}
          </option>
        ))}
      </SelectField>
    </>
  );
}
