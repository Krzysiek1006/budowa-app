"use client";

import { useActionState } from "react";
import { FormAlert, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { updateCompany } from "@/server/actions/company";

export function CompanyForm({
  company,
}: {
  company: { name: string; nip: string | null; address: string | null; phone: string | null; email: string | null };
}) {
  const [state, action] = useActionState(updateCompany, initialFormState);
  const errors = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      <TextField id="company-name" name="name" label="Nazwa firmy" defaultValue={valueOf(state, "name", company.name)} error={errors.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="company-nip" name="nip" label="NIP" optional defaultValue={valueOf(state, "nip", company.nip)} error={errors.nip} />
        <TextField
          id="company-phone"
          name="phone"
          type="tel"
          label="Telefon"
          optional
          defaultValue={valueOf(state, "phone", company.phone)}
          error={errors.phone}
        />
      </div>
      <TextField
        id="company-email"
        name="email"
        type="email"
        label="E-mail kontaktowy"
        optional
        defaultValue={valueOf(state, "email", company.email)}
        error={errors.email}
      />
      <TextField
        id="company-address"
        name="address"
        label="Adres"
        optional
        defaultValue={valueOf(state, "address", company.address)}
        error={errors.address}
      />
      <FormAlert state={state} />
      <SubmitButton>Zapisz dane firmy</SubmitButton>
    </form>
  );
}
