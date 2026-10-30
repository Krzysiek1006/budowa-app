"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { FormAlert, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { AssigneeIcon } from "@/components/panel/people";
import { initialFormState, type FormState } from "@/lib/form-state";
import { addAssignment } from "@/server/actions/work";

export interface PersonOption {
  value: string;
  kind: "crew" | "worker" | "sub";
  name: string;
  detail?: string | null;
}

const groupLabel: Record<PersonOption["kind"], string> = {
  crew: "Ekipy",
  worker: "Pracownicy",
  sub: "Podwykonawcy",
};

export function AssignmentForm({ jobId, people, today }: { jobId: string; people: PersonOption[]; today: string }) {
  const [state, action] = useActionState(addAssignment, initialFormState);
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="jobId" value={jobId} />
      <Fields key={state.resetKey ?? "initial"} state={state} people={people} today={today} />
      <FormAlert state={state} />
      <SubmitButton>Zaplanuj</SubmitButton>
    </form>
  );
}

function Fields({ state, people, today }: { state: FormState; people: PersonOption[]; today: string }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  // Zaznaczenia trzymamy w stanie: React czyści formularz po wysyłce, a lista ma zostać po błędzie.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const groups = (["crew", "worker", "sub"] as const)
    .map((kind) => ({ kind, items: people.filter((person) => person.kind === kind) }))
    .filter((group) => group.items.length);

  function toggle(value: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  return (
    <>
      {groups.length ? (
        <fieldset className="min-w-0">
          <legend className="mb-1 text-sm font-medium">Kto pracuje</legend>
          <p className="mb-3 text-xs text-ink-muted">
            Zaznacz jedną albo kilka pozycji. Bez zaznaczenia termin dotyczy Ciebie.
          </p>
          <div className="space-y-4">
            {groups.map((group) => (
              <div key={group.kind}>
                {groups.length > 1 ? <p className="mb-1.5 text-xs font-medium text-ink-muted">{groupLabel[group.kind]}</p> : null}
                <ul className="grid gap-2 sm:grid-cols-2">
                  {group.items.map((person) => {
                    const checked = selected.has(person.value);
                    return (
                      <li key={person.value}>
                        <label
                          className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${
                            checked ? "border-ink bg-accent-soft" : "border-line hover:border-line-strong/60"
                          }`}
                        >
                          <input
                            type="checkbox"
                            name="assignee"
                            value={person.value}
                            checked={checked}
                            onChange={() => toggle(person.value)}
                            className="sr-only"
                          />
                          <AssigneeIcon kind={person.kind} name={person.name} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{person.name}</span>
                            {person.detail ? <span className="block truncate text-xs text-ink-muted">{person.detail}</span> : null}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                              checked ? "border-ink bg-ink text-white" : "border-line-strong"
                            }`}
                          >
                            {checked ? <Check size={13} strokeWidth={3} /> : null}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          {errors.assignee ? <p className="mt-2 text-sm text-danger">{errors.assignee}</p> : null}
        </fieldset>
      ) : null}
      <div className="grid grid-cols-2 gap-4">
        <TextField
          id="plan-start"
          name="startDate"
          type="date"
          label="Od"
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
        label="Uwagi"
        optional
        placeholder="np. wejście od podwórza, klucze u klienta"
        defaultValue={fresh ? "" : valueOf(state, "note")}
      />
    </>
  );
}
