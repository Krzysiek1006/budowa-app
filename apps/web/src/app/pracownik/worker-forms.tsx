"use client";

import { useActionState } from "react";
import { FormAlert, SelectField, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import { addOwnTimeEntry } from "@/server/actions/worker-app";

type JobOption = { id: string; name: string; client: string };

export function OwnTimeEntryForm({ jobs, today, earliest }: { jobs: JobOption[]; today: string; earliest: string }) {
  const [state, action] = useActionState(addOwnTimeEntry, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <OwnTimeEntryFields key={state.resetKey ?? "initial"} state={state} jobs={jobs} today={today} earliest={earliest} />
      <FormAlert state={state} />
      <SubmitButton variant="accent" size="lg" className="w-full">
        Zapisz godziny
      </SubmitButton>
    </form>
  );
}

function OwnTimeEntryFields({ state, jobs, today, earliest }: { state: FormState; jobs: JobOption[]; today: string; earliest: string }) {
  const errors = state.errors ?? {};
  return (
    <div className="space-y-4">
      <SelectField id="own-job" name="jobId" label="Zlecenie" optional defaultValue={valueOf(state, "jobId")} error={errors.jobId}>
        <option value="">Bez zlecenia</option>
        {jobs.map((job) => (
          <option key={job.id} value={job.id}>
            {job.name}, {job.client}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 gap-4">
        <TextField
          id="own-date"
          name="workDate"
          type="date"
          label="Dzień"
          min={earliest}
          max={today}
          defaultValue={valueOf(state, "workDate", today)}
          error={errors.workDate}
        />
        <TextField
          id="own-hours"
          name="hours"
          label="Godziny"
          inputMode="decimal"
          placeholder="np. 8 albo 7,5"
          defaultValue={state.ok ? "" : valueOf(state, "hours")}
          error={errors.hours}
        />
      </div>
      <TextField
        id="own-note"
        name="note"
        label="Uwagi"
        optional
        placeholder="np. zakupy w hurtowni"
        defaultValue={state.ok ? "" : valueOf(state, "note")}
        error={errors.note}
      />
    </div>
  );
}
