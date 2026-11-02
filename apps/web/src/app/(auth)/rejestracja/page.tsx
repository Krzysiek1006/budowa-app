import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SubmitButton } from "@/components/panel/forms";
import { SkeletonBlock } from "@/components/panel/primitives";
import { brand } from "@/content/brand";
import { isPlan } from "@/lib/plans";
import { demoLogin } from "@/server/actions/auth";
import { aiConfigured } from "@/server/ai-config";
import { demoLoginEnabled } from "@/server/auth";
import { registrationOpen } from "@/server/registration";
import { RegisterForm } from "../auth-forms";

export const metadata: Metadata = {
  title: `Załóż konto · ${brand.name}`,
};

type SearchParams = Promise<{ pakiet?: string | string[] }>;

export default function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  if (!registrationOpen()) return <RegistrationClosed />;
  return (
    <div className="w-full max-w-4xl space-y-6">
      <div>
        <h1 className="heading text-4xl">Załóż konto firmy</h1>
        <p className="mt-2 text-ink-muted">Wybierz pakiet. Zmienisz go później w ustawieniach.</p>
      </div>
      <Suspense fallback={<SkeletonBlock className="h-[36rem]" />}>
        <RegisterFormForPlan searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Na razie bez nowych kont: program sprawdzamy z pierwszymi firmami, a obejrzeć go można w demo. */
function RegistrationClosed() {
  return (
    <div className="w-full max-w-md space-y-6">
      <div>
        <h1 className="heading text-4xl">Rejestracja jest na razie zamknięta</h1>
        <p className="mt-2 text-ink-muted">
          Program sprawdzamy teraz z pierwszymi firmami. Możesz go obejrzeć na koncie demo z przykładowymi danymi.
        </p>
      </div>
      {demoLoginEnabled() ? (
        <form action={demoLogin}>
          <SubmitButton size="lg" className="w-full" pendingLabel="Otwieranie…">
            Wejdź do konta demo
          </SubmitButton>
        </form>
      ) : null}
      <p className="text-sm text-ink-muted">
        Masz już konto?{" "}
        <Link href="/logowanie" className="font-semibold text-ink underline">
          Zaloguj się
        </Link>
      </p>
    </div>
  );
}

/** Pakiet wybrany na stronie głównej (`?pakiet=solo`) jest od razu zaznaczony. */
async function RegisterFormForPlan({ searchParams }: { searchParams: SearchParams }) {
  const { pakiet } = await searchParams;
  return <RegisterForm defaultPlan={isPlan(pakiet) ? pakiet : undefined} aiSoon={!aiConfigured()} />;
}
