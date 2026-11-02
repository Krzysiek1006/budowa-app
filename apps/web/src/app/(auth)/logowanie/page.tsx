import type { Metadata } from "next";
import Link from "next/link";
import { SubmitButton } from "@/components/panel/forms";
import { brand } from "@/content/brand";
import { demoLogin } from "@/server/actions/auth";
import { demoLoginEnabled } from "@/server/auth";
import { registrationOpen } from "@/server/registration";
import { LoginForm } from "../auth-forms";

export const metadata: Metadata = {
  title: `Logowanie · ${brand.name}`,
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-md space-y-6">
      <div>
        <h1 className="heading text-4xl">Zaloguj się</h1>
        <p className="mt-2 text-ink-muted">Zlecenia, wyceny i ludzie Twojej firmy.</p>
      </div>
      <div className="rounded-xl bg-surface p-5 shadow-sheet sm:p-7">
        <LoginForm canRegister={registrationOpen()} />
      </div>
      <p className="text-sm text-ink-muted">Pracownicy wchodzą bez hasła, przez link od szefa.</p>
      {demoLoginEnabled() ? (
        <div className="rounded-xl border border-dashed border-line-strong/50 p-5">
          <p className="font-semibold">Chcesz tylko zobaczyć program?</p>
          <p className="mt-1 text-sm text-ink-muted">
            Konto demo ma przykładowych klientów, zlecenia, pracowników z godzinami i podwykonawców. Jest wspólne dla wszystkich
            odwiedzających, więc nie wpisuj w nim prawdziwych danych osób. Dane kasujemy przy pierwszym wejściu do demo każdego dnia.
          </p>
          <form action={demoLogin} className="mt-4">
            <SubmitButton variant="secondary" className="w-full" pendingLabel="Otwieranie…">
              Wejdź do konta demo
            </SubmitButton>
          </form>
        </div>
      ) : null}
      <p className="text-sm">
        <Link href="/polityka-prywatnosci" className="text-ink underline">
          Polityka prywatności
        </Link>
      </p>
    </div>
  );
}
