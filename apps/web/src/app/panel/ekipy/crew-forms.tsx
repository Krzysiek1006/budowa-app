"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { FormAlert, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { Avatar } from "@/components/panel/primitives";
import { initialFormState, type FormState } from "@/lib/form-state";
import { addCrew, deleteCrew, updateCrew } from "@/server/actions/company";

export function AddCrewForm() {
  const [state, action] = useActionState(addCrew, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <CrewFields key={state.resetKey ?? "initial"} prefix="crew-new" state={state} fresh={!!state.ok} />
      <FormAlert state={state} />
      <SubmitButton>Dodaj ekipę</SubmitButton>
    </form>
  );
}

function CrewFields({
  prefix,
  state,
  fresh,
  crew,
}: {
  prefix: string;
  state: FormState;
  fresh: boolean;
  crew?: { name: string; members: string | null; phone: string | null };
}) {
  const errors = state.errors ?? {};
  return (
    <>
      <TextField
        id={`${prefix}-name`}
        name="name"
        label="Nazwa"
        placeholder="np. Ekipa 1"
        defaultValue={fresh ? "" : valueOf(state, "name", crew?.name)}
        error={errors.name}
      />
      <TextField
        id={`${prefix}-members`}
        name="members"
        label="Czym się zajmuje"
        optional
        placeholder="np. łazienki i płytki"
        defaultValue={fresh ? "" : valueOf(state, "members", crew?.members)}
        error={errors.members}
      />
      <TextField
        id={`${prefix}-phone`}
        name="phone"
        type="tel"
        label="Telefon do brygadzisty"
        optional
        defaultValue={fresh ? "" : valueOf(state, "phone", crew?.phone)}
        error={errors.phone}
      />
    </>
  );
}

export function CrewCard({
  crew,
  workers,
}: {
  crew: { id: string; name: string; members: string | null; phone: string | null };
  workers: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(updateCrew, initialFormState);
  const [deleteState, deleteAction] = useActionState(deleteCrew, initialFormState);
  return (
    <li className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <h2 className="heading text-lg">{crew.name}</h2>
      <div className="mt-3 mb-5">
        <p className="mb-2 text-sm font-medium">Pracownicy w ekipie</p>
        {workers.length ? (
          <ul className="flex flex-wrap gap-2">
            {workers.map((worker) => (
              <li key={worker.id}>
                <Link
                  href={`/panel/pracownicy/${worker.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 text-sm text-ink no-underline transition-colors hover:border-line-strong/60"
                >
                  <Avatar name={worker.name} className="size-6 text-[0.625rem]" />
                  {worker.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">
            Nikt nie jest jeszcze przypisany. Wybierz tę ekipę na stronie{" "}
            <Link href="/panel/pracownicy" className="text-ink underline">
              pracownika
            </Link>
            .
          </p>
        )}
      </div>
      <form action={action} noValidate className="space-y-4">
        <input type="hidden" name="crewId" value={crew.id} />
        <div className="grid gap-4 sm:grid-cols-3">
          <CrewFields prefix={`crew-${crew.id}`} state={state} fresh={false} crew={crew} />
        </div>
        <FormAlert state={state} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SubmitButton variant="secondary">
            Zapisz<span className="sr-only"> ekipę {crew.name}</span>
          </SubmitButton>
        </div>
      </form>
      <form
        action={deleteAction}
        className="mt-2 flex justify-end"
        onSubmit={(event) => {
          if (!window.confirm(`Usunąć ekipę „${crew.name}”?`)) event.preventDefault();
        }}
      >
        <input type="hidden" name="crewId" value={crew.id} />
        <SubmitButton variant="quiet" pendingLabel="Usuwanie…">
          <Trash2 aria-hidden="true" size={16} strokeWidth={1.75} />
          Usuń ekipę<span className="sr-only"> {crew.name}</span>
        </SubmitButton>
      </form>
      {deleteState.message ? (
        <div className="mt-2">
          <FormAlert state={deleteState} />
        </div>
      ) : null}
    </li>
  );
}
