"use client";

import { useActionState } from "react";
import { FormAlert, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { createClientRecord, updateClientRecord } from "@/server/actions/jobs";

interface ClientValues {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
}

export function ClientForm({ client }: { client?: ClientValues }) {
  const [state, action] = useActionState(client ? updateClientRecord : createClientRecord, initialFormState);
  const errors = state.errors ?? {};
  const prefix = client ? "client-edit" : "client-new";
  return (
    <form action={action} noValidate className="space-y-4">
      {client ? <input type="hidden" name="clientId" value={client.id} /> : null}
      <TextField
        id={`${prefix}-name`}
        name="name"
        label="Imię i nazwisko albo nazwa firmy"
        defaultValue={valueOf(state, "name", client?.name)}
        error={errors.name}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={`${prefix}-phone`}
          name="phone"
          type="tel"
          label="Telefon"
          optional
          defaultValue={valueOf(state, "phone", client?.phone)}
          error={errors.phone}
        />
        <TextField
          id={`${prefix}-email`}
          name="email"
          type="email"
          label="E-mail"
          optional
          defaultValue={valueOf(state, "email", client?.email)}
          error={errors.email}
        />
      </div>
      <TextField
        id={`${prefix}-address`}
        name="address"
        label="Adres"
        optional
        defaultValue={valueOf(state, "address", client?.address)}
        error={errors.address}
      />
      <TextAreaField
        id={`${prefix}-notes`}
        name="notes"
        label="Notatki"
        optional
        defaultValue={valueOf(state, "notes", client?.notes)}
        error={errors.notes}
      />
      <FormAlert state={state} />
      <SubmitButton variant={client ? "secondary" : "primary"}>{client ? "Zapisz zmiany" : "Dodaj klienta"}</SubmitButton>
    </form>
  );
}
