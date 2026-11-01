"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { FormAlert, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import type { DecisionStatus } from "@/lib/labels";
import { saveHandover } from "@/server/actions/handovers";

export function HandoverForm({
  jobId,
  status,
  defaults,
}: {
  jobId: string;
  status: DecisionStatus | null;
  defaults: { handoverDate: string; defects: string; fixBy: string; notes: string };
}) {
  const [state, action] = useActionState(saveHandover, initialFormState);
  const errors = state.errors ?? {};
  const sent = status === "sent";
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="jobId" value={jobId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="handover-date"
          name="handoverDate"
          type="date"
          label="Dzień odbioru"
          defaultValue={valueOf(state, "handoverDate", defaults.handoverDate)}
          error={errors.handoverDate}
        />
      </div>
      <TextAreaField
        id="handover-defects"
        name="defects"
        label="Usterki do poprawki"
        optional
        rows={4}
        hint="Każda usterka w osobnej linii. Zostaw puste, jeśli wszystko jest gotowe."
        placeholder={"np. Poprawić fugę przy wannie\nDomalować narożnik w przedpokoju"}
        defaultValue={valueOf(state, "defects", defaults.defects)}
        error={errors.defects}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="handover-fix-by"
          name="fixBy"
          type="date"
          label="Termin usunięcia usterek"
          hint="Potrzebny, gdy są usterki."
          defaultValue={valueOf(state, "fixBy", defaults.fixBy)}
          error={errors.fixBy}
        />
      </div>
      <TextAreaField
        id="handover-notes"
        name="notes"
        label="Uwagi dla klienta"
        optional
        rows={3}
        placeholder="np. warunki gwarancji, użyte materiały, jak dbać o fugi"
        defaultValue={valueOf(state, "notes", defaults.notes)}
        error={errors.notes}
      />
      <FormAlert state={state} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton name="intent" value="send" pendingLabel="Zapisywanie…">
          <Send aria-hidden="true" size={16} strokeWidth={1.75} />
          {sent ? "Zapisz i udostępnij ponownie" : "Udostępnij klientowi"}
        </SubmitButton>
        <SubmitButton name="intent" value="draft" variant="secondary" pendingLabel="Zapisywanie…">
          {sent ? "Wycofaj do poprawek" : "Zapisz szkic"}
        </SubmitButton>
      </div>
    </form>
  );
}
