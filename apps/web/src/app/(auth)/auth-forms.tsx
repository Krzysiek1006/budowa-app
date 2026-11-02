"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CheckboxField, FormAlert, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { PlanOptions } from "@/components/panel/plan-picker";
import { initialFormState } from "@/lib/form-state";
import { isPlan, type Plan } from "@/lib/plans";
import { login, register } from "@/server/actions/auth";

export function LoginForm({ canRegister }: { canRegister: boolean }) {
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
      <CheckboxField
        id="login-remember"
        name="remember"
        label="Zapamiętaj mnie na 30 dni"
        description={
          <>
            Plik cookie zapamięta logowanie w tej przeglądarce. Bez zaznaczenia logowanie wygaśnie najpóźniej po 12 godzinach. Na
            cudzym komputerze nie zaznaczaj. Zgodę wycofasz, klikając „Wyloguj” (więcej w{" "}
            <Link href="/polityka-prywatnosci" className="text-ink underline">
              polityce prywatności
            </Link>
            ).
          </>
        }
        defaultChecked={state.values?.remember === "on"}
      />
      <FormAlert state={state.ok ? {} : { ok: false, message: state.errors ? undefined : state.message }} />
      <SubmitButton size="lg" className="w-full" pendingLabel="Logowanie…">
        Zaloguj się
      </SubmitButton>
      {canRegister ? (
        <p className="text-center text-sm text-ink-muted">
          Nie masz konta?{" "}
          <Link href="/rejestracja" className="font-semibold text-ink underline">
            Załóż konto firmy
          </Link>
        </p>
      ) : null}
    </form>
  );
}

export function RegisterForm({ defaultPlan = "zespol", aiSoon }: { defaultPlan?: Plan; aiSoon: boolean }) {
  const [state, action] = useActionState(register, initialFormState);
  const plan = isPlan(state.values?.plan) ? state.values.plan : defaultPlan;
  return (
    <form action={action} noValidate className="space-y-6">
      <fieldset>
        <legend className="heading mb-3 text-xl">Pakiet</legend>
        <PlanOptions defaultPlan={plan} idPrefix="reg-plan" aiSoon={aiSoon} />
        {state.errors?.plan ? <p className="mt-2 text-sm text-danger">{state.errors.plan}</p> : null}
      </fieldset>
      <fieldset className="space-y-4 rounded-xl bg-surface p-5 shadow-sheet sm:p-7">
        <legend className="sr-only">Dane firmy i konta</legend>
        <div className="grid gap-4 sm:grid-cols-2">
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
        </div>
        <CheckboxField
          id="reg-sample"
          name="sampleData"
          label="Dodaj przykładowe dane"
          description="Przykładowi klienci i zlecenia w różnych etapach, a w pakietach Zespół i Firma także pracownicy z godzinami. Żeby od razu zobaczyć, jak to działa."
          defaultChecked={state.values ? state.values.sampleData === "on" : true}
        />
        <FormAlert state={state.ok ? {} : { ok: false, message: state.errors ? "Popraw zaznaczone pola." : state.message }} />
        <SubmitButton size="lg" className="w-full sm:w-auto" pendingLabel="Zakładanie konta…">
          Załóż konto
        </SubmitButton>
        <p className="text-sm text-ink-muted">
          Masz już konto?{" "}
          <Link href="/logowanie" className="font-semibold text-ink underline">
            Zaloguj się
          </Link>
        </p>
      </fieldset>
    </form>
  );
}
