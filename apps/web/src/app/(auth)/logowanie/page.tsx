import type { Metadata } from "next";
import { SubmitButton } from "@/components/panel/forms";
import { demoLogin } from "@/server/actions/auth";
import { demoLoginEnabled } from "@/server/auth";
import { LoginForm } from "../auth-forms";

export const metadata: Metadata = {
  title: "Logowanie · BUDOWA",
};

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading text-3xl">Zaloguj się</h1>
        <p className="mt-2 text-ink-muted">Zlecenia, ekipa i wyceny Twojej firmy.</p>
      </div>
      <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <LoginForm />
      </div>
      {demoLoginEnabled() ? (
        <div className="rounded-lg border border-dashed border-line-strong bg-accent-soft p-5">
          <p className="font-semibold">Chcesz tylko zobaczyć program?</p>
          <p className="mt-1 text-sm text-ink-muted">
            Konto demo ma przykładowych klientów, zlecenia i ekipy. Przycisk działa tylko w wersji testowej.
          </p>
          <form action={demoLogin} className="mt-4">
            <SubmitButton variant="secondary" className="w-full" pendingLabel="Otwieranie…">
              Wejdź do konta demo
            </SubmitButton>
          </form>
        </div>
      ) : null}
    </div>
  );
}
