"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CheckboxField, FormAlert, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { login, register } from "@/server/actions/auth";

export function LoginForm() {
  const [state, action] = useActionState(login, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <TextField
        id="login-email"
        name="email"
        type="email"
        label="E-mail"
        autoComplete="email"
        inputMode="email"
        defaultValue={valueOf(state, "email")}
        error={state.errors?.email}
        required
      />
      <TextField
        id="login-password"
        name="password"
        type="password"
        label="Hasło"
        autoComplete="current-password"
        error={state.errors?.password}
        required
      />
      <FormAlert state={state.ok ? {} : { ok: false, message: state.errors ? undefined : state.message }} />
      <SubmitButton size="lg" className="w-full" pendingLabel="Logowanie…">
        Zaloguj się
      </SubmitButton>
      <p className="text-center text-sm text-ink-muted">
        Nie masz konta?{" "}
        <Link href="/rejestracja" className="font-semibold text-ink underline">
          Załóż konto firmy
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <TextField
        id="reg-company"
        name="companyName"
        label="Nazwa firmy"
        autoComplete="organization"
        defaultValue={valueOf(state, "companyName")}
        error={state.errors?.companyName}
        required
      />
      <TextField
        id="reg-name"
        name="name"
        label="Twoje imię"
        autoComplete="given-name"
        defaultValue={valueOf(state, "name")}
        error={state.errors?.name}
        required
      />
      <TextField
        id="reg-email"
        name="email"
        type="email"
        label="E-mail"
        autoComplete="email"
        inputMode="email"
        defaultValue={valueOf(state, "email")}
        error={state.errors?.email}
        required
      />
      <TextField
        id="reg-password"
        name="password"
        type="password"
        label="Hasło"
        autoComplete="new-password"
        hint="Co najmniej 8 znaków."
        error={state.errors?.password}
        required
      />
      <CheckboxField
        id="reg-sample"
        name="sampleData"
        label="Dodaj przykładowe dane"
        description="Kilku klientów, zlecenia w różnych etapach i trzy ekipy, żeby od razu zobaczyć, jak to działa."
        defaultChecked={state.values ? state.values.sampleData === "on" : true}
      />
      <FormAlert state={state.ok ? {} : { ok: false, message: state.errors ? "Popraw zaznaczone pola." : state.message }} />
      <SubmitButton size="lg" className="w-full" pendingLabel="Zakładanie konta…">
        Załóż konto
      </SubmitButton>
      <p className="text-center text-sm text-ink-muted">
        Masz już konto?{" "}
        <Link href="/logowanie" className="font-semibold text-ink underline">
          Zaloguj się
        </Link>
      </p>
    </form>
  );
}
