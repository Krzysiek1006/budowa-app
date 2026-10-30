"use client";

import { useActionState } from "react";
import { FormAlert, SelectField, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { PROPERTY_TYPES, propertyTypeLabel, type PropertyType } from "@/lib/labels";
import { updateJob } from "@/server/actions/jobs";

export function JobDetailsForm({
  job,
}: {
  job: { id: string; title: string; address: string | null; propertyType: PropertyType; usableArea: number | null; notes: string | null };
}) {
  const [state, action] = useActionState(updateJob, initialFormState);
  const errors = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={job.id} />
      <TextField id="edit-title" name="title" label="Czego dotyczy" defaultValue={valueOf(state, "title", job.title)} error={errors.title} />
      <TextField
        id="edit-address"
        name="address"
        label="Adres prac"
        optional
        defaultValue={valueOf(state, "address", job.address)}
        error={errors.address}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="edit-property"
          name="propertyType"
          label="Rodzaj obiektu"
          defaultValue={valueOf(state, "propertyType", job.propertyType)}
        >
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {propertyTypeLabel[type]}
            </option>
          ))}
        </SelectField>
        <TextField
          id="edit-area"
          name="usableArea"
          label="Powierzchnia użytkowa, m²"
          optional
          inputMode="decimal"
          defaultValue={valueOf(state, "usableArea", job.usableArea)}
          error={errors.usableArea}
        />
      </div>
      <TextAreaField id="edit-notes" name="notes" label="Notatki" optional defaultValue={valueOf(state, "notes", job.notes)} />
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Zapisz dane zlecenia</SubmitButton>
    </form>
  );
}
