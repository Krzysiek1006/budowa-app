"use client";

import { useActionState, useState } from "react";
import { FormAlert, SelectField, SubmitButton, TextAreaField, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { PROPERTY_TYPES, propertyTypeLabel } from "@/lib/labels";
import { createJob } from "@/server/actions/jobs";

interface ClientOption {
  id: string;
  name: string;
  address: string | null;
}

export function NewJobForm({ clients, preselectedClientId }: { clients: ClientOption[]; preselectedClientId?: string }) {
  const [state, action] = useActionState(createJob, initialFormState);
  const [mode, setMode] = useState<"existing" | "new">(
    (state.values?.clientMode as "existing" | "new" | undefined) ?? (clients.length && preselectedClientId ? "existing" : clients.length ? "existing" : "new"),
  );
  const [address, setAddress] = useState(valueOf(state, "address"));
  const errors = state.errors ?? {};

  return (
    <form action={action} noValidate className="grid gap-6 lg:grid-cols-2">
      {/* Ramka na zewnętrznym divie: legenda nie wchodzi wtedy na krawędź karty jak w domyślnym fieldsecie. */}
      <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <fieldset className="min-w-0 space-y-4">
          <legend className="text-lg font-semibold">Klient</legend>
          {clients.length ? (
            <div role="radiogroup" aria-label="Rodzaj klienta" className="grid grid-cols-2 gap-2">
              {(["existing", "new"] as const).map((value) => (
                <label
                  key={value}
                  className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${
                    mode === value ? "border-ink bg-accent-soft" : "border-line-strong bg-surface hover:bg-muted"
                  }`}
                >
                  <input
                    type="radio"
                    name="clientMode"
                    value={value}
                    checked={mode === value}
                    onChange={() => setMode(value)}
                    className="sr-only"
                  />
                  {value === "existing" ? "Istniejący klient" : "Nowy klient"}
                </label>
              ))}
            </div>
          ) : (
            <input type="hidden" name="clientMode" value="new" />
          )}

          {mode === "existing" && clients.length ? (
            <SelectField
              id="job-client"
              name="clientId"
              label="Klient"
              defaultValue={valueOf(state, "clientId", preselectedClientId ?? "")}
              error={errors.clientId}
              onChange={(event) => {
                const chosen = clients.find((client) => client.id === event.target.value);
                if (chosen?.address && !address) setAddress(chosen.address);
              }}
            >
              <option value="">Wybierz z listy</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </SelectField>
          ) : (
            <>
              <TextField
                id="job-client-name"
                name="clientName"
                label="Imię i nazwisko albo nazwa firmy"
                autoComplete="off"
                defaultValue={valueOf(state, "clientName")}
                error={errors.clientName}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="job-client-phone"
                  name="clientPhone"
                  type="tel"
                  label="Telefon"
                  optional
                  autoComplete="off"
                  defaultValue={valueOf(state, "clientPhone")}
                  error={errors.clientPhone}
                />
                <TextField
                  id="job-client-email"
                  name="clientEmail"
                  type="email"
                  label="E-mail"
                  optional
                  autoComplete="off"
                  defaultValue={valueOf(state, "clientEmail")}
                  error={errors.clientEmail}
                />
              </div>
            </>
          )}
        </fieldset>
      </div>

      <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <fieldset className="min-w-0 space-y-4">
          <legend className="text-lg font-semibold">Zlecenie</legend>
          <TextField
            id="job-title"
            name="title"
            label="Czego dotyczy"
            placeholder="np. Malowanie mieszkania"
            defaultValue={valueOf(state, "title")}
            error={errors.title}
          />
          <TextField
            id="job-address"
            name="address"
            label="Adres prac"
            optional
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            error={errors.address}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              id="job-property"
              name="propertyType"
              label="Rodzaj obiektu"
              defaultValue={valueOf(state, "propertyType", "flat")}
              error={errors.propertyType}
            >
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {propertyTypeLabel[type]}
                </option>
              ))}
            </SelectField>
            <TextField
              id="job-area"
              name="usableArea"
              label="Powierzchnia użytkowa, m²"
              optional
              inputMode="decimal"
              hint="Do wyboru stawki VAT: 8% dla mieszkania do 150 m² i domu do 300 m²."
              defaultValue={valueOf(state, "usableArea")}
              error={errors.usableArea}
            />
          </div>
          <TextAreaField
            id="job-notes"
            name="notes"
            label="Notatki"
            optional
            placeholder="np. klucze u sąsiada, dostępne od 8:00"
            defaultValue={valueOf(state, "notes")}
            error={errors.notes}
          />
        </fieldset>
      </div>

      <div className="space-y-3 lg:col-span-2">
        <FormAlert state={state.ok ? {} : { ok: false, message: state.message }} />
        <SubmitButton size="lg" className="w-full sm:w-auto" pendingLabel="Tworzenie…">
          Utwórz zlecenie i przejdź do wyceny
        </SubmitButton>
      </div>
    </form>
  );
}
