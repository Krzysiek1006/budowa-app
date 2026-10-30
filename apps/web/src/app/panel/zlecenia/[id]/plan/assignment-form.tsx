"use client";

import { useActionState } from "react";
import { FormAlert, SelectField, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import { addAssignment } from "@/server/actions/work";

export function AssignmentForm({
  jobId,
  crews,
  today,
}: {
  jobId: string;
  crews: { id: string; name: string; members: string | null }[];
  today: string;
}) {
  const [state, action] = useActionState(addAssignment, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <Fields key={state.resetKey ?? "initial"} state={state} crews={crews} today={today} />
      <FormAlert state={state} />
      <SubmitButton>Zaplanuj</SubmitButton>
    </form>
  );
}

function Fields({ state, crews, today }: { state: FormState; crews: { id: string; name: string; members: string | null }[]; today: string }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <>
      <SelectField id="plan-crew" name="crewId" label="Ekipa" defaultValue={fresh ? "" : valueOf(state, "crewId")} error={errors.crewId}>
        <option value="">Wybierz ekipę</option>
        {crews.map((crew) => (
          <option key={crew.id} value={crew.id}>
            {crew.name}
            {crew.members ? ` (${crew.members})` : ""}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 gap-4">
        <TextField
          id="plan-start"
          name="startDate"
          type="date"
          label="Od"
          min={fresh ? today : undefined}
          defaultValue={fresh ? today : valueOf(state, "startDate", today)}
          error={errors.startDate}
        />
        <TextField
          id="plan-end"
          name="endDate"
          type="date"
          label="Do"
          defaultValue={fresh ? today : valueOf(state, "endDate", today)}
          error={errors.endDate}
        />
      </div>
      <TextField
        id="plan-note"
        name="note"
        label="Uwagi dla ekipy"
        optional
        placeholder="np. wejście od podwórza, klucze u klienta"
        defaultValue={fresh ? "" : valueOf(state, "note")}
      />
    </>
  );
}
