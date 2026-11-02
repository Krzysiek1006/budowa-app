import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckboxField, SubmitButton } from "@/components/panel/forms";
import { SkeletonBlock } from "@/components/panel/primitives";
import { enterAsWorker } from "@/server/actions/worker-app";
import { getCurrentUser, isDemoCompany } from "@/server/auth";
import { findWorkerAccess } from "@/server/worker-access";

export const metadata: Metadata = { title: "Wejście do konta" };

type Params = Promise<{ token: string }>;

export default function WorkerEntryPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<SkeletonBlock className="h-48" />}>
      <Entry params={params} />
    </Suspense>
  );
}

/**
 * Strona z linku od szefa. Logowanie dopiero po kliknięciu „Wejdź”, a nie przy samym otwarciu:
 * komunikatory otwierają linki, żeby zrobić podgląd, i nie powinny przy tym nikogo logować.
 */
async function Entry({ params }: { params: Params }) {
  const { token } = await params;
  const [access, current] = await Promise.all([findWorkerAccess(token), getCurrentUser()]);

  if (!access) {
    return (
      <div className="space-y-3">
        <h1 className="heading text-3xl">Ten link nie działa</h1>
        <p className="text-ink-muted">Szef mógł utworzyć nowy link albo wyłączyć dostęp. Poproś go o aktualny link.</p>
      </div>
    );
  }

  if (current?.workerId === access.workerId) redirect("/pracownik");

  if (current && current.role !== "worker") {
    return (
      <div className="space-y-3">
        <h1 className="heading text-3xl">Ten link jest dla pracownika</h1>
        <p className="text-ink-muted">
          W tej przeglądarce jesteś zalogowany jako szef. Wyślij link pracownikowi: {access.workerName} otworzy go w swoim telefonie.
        </p>
        <Link href="/panel/pracownicy" className="font-semibold text-ink underline">
          Wróć do panelu
        </Link>
      </div>
    );
  }

  // Pracownik z konta demo znika razem z demo następnego dnia, więc nie proponujemy zapamiętania na 30 dni.
  const demo = await isDemoCompany(access.companyId);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-ink-muted">{access.companyName}</p>
        <h1 className="heading mt-1 text-3xl">Cześć, {access.workerName.split(/\s+/)[0]}</h1>
        <p className="mt-2 text-ink-muted">Tu wpisujesz swoje godziny i widzisz, gdzie pracujesz w najbliższych dniach.</p>
      </div>
      <form action={enterAsWorker} className="space-y-5">
        <input type="hidden" name="token" value={token} />
        {demo ? null : (
          <CheckboxField
            id="worker-remember"
            name="remember"
            label="Zapamiętaj ten telefon na 30 dni"
            description={
              <>
                Plik cookie zapamięta logowanie, więc nie trzeba będzie za każdym razem otwierać linku. Bez zaznaczenia logowanie
                wygaśnie najpóźniej po 12 godzinach. Zgodę wycofasz, klikając „Wyloguj” (więcej w{" "}
                <Link href="/polityka-prywatnosci" className="text-ink underline">
                  polityce prywatności
                </Link>
                ).
              </>
            }
          />
        )}
        <SubmitButton variant="accent" size="lg" className="w-full" pendingLabel="Otwieranie…">
          Wejdź
        </SubmitButton>
      </form>
      <p className="text-sm text-ink-muted">
        {demo
          ? "To pracownik z konta demo: jego konto zniknie przy pierwszym wejściu do demo następnego dnia."
          : "Jeśli zaznaczysz „Zapamiętaj ten telefon”, po wejściu dodaj tę stronę do ekranu głównego (menu przeglądarki, „Dodaj do ekranu głównego”). Bez zaznaczenia następnym razem wejdziesz znowu przez link od szefa."}
      </p>
    </div>
  );
}
