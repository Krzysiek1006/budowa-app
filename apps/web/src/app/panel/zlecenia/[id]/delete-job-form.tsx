"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { CheckboxField, FormAlert, SubmitButton } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { deleteJob } from "@/server/actions/jobs";

/** Usunięcie zlecenia: najpierw lista tego, co zniknie, potem świadome potwierdzenie. */
export function DeleteJobForm({ jobId, removed, kept }: { jobId: string; removed: string[]; kept: string | null }) {
  const [state, action] = useActionState(deleteJob, initialFormState);
  return (
    <details className="group rounded-lg border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3.5 font-semibold text-danger sm:px-5 [&::-webkit-details-marker]:hidden">
        <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
        Usuń zlecenie
      </summary>
      <form action={action} noValidate className="space-y-4 border-t border-line px-4 py-4 text-sm sm:px-5">
        <input type="hidden" name="jobId" value={jobId} />
        <p>Razem ze zleceniem znikną: {removed.join(", ")}.</p>
        {kept ? <p>{kept}</p> : null}
        <p className="text-ink-muted">Jeśli zlecenie nie doszło do skutku, lepiej zmień status na „Anulowane”: dane zostaną.</p>
        <CheckboxField
          id="delete-job-confirm"
          name="confirm"
          label="Rozumiem, że usunięcia nie da się cofnąć."
          error={state.errors?.confirm}
        />
        <FormAlert state={state.errors ? {} : state} />
        <SubmitButton variant="danger" pendingLabel="Usuwanie…">
          <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
          Usuń zlecenie na zawsze
        </SubmitButton>
      </form>
    </details>
  );
}
