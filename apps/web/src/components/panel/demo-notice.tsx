import Link from "next/link";
import { site } from "@/content/site";
import { DEMO_EMAIL, getCurrentUser } from "@/server/auth";

/**
 * Ostrzeżenie w koncie demo. Konto jest jedno dla wszystkich odwiedzających,
 * więc to, co ktoś wpisze, widzą następni, aż demo powstanie od nowa.
 * Stoi pod treścią strony: dociera po pierwszym wczytaniu, więc nad treścią przesuwałoby ją w dół,
 * a w pasku bocznym spychałoby wylogowanie pod krawędź niższego ekranu.
 */
export async function DemoNotice() {
  const user = await getCurrentUser();
  if (user?.email !== DEMO_EMAIL) return null;
  const reportTo = site.contact.email;
  return (
    <aside aria-label="Konto demo" className="mt-10 rounded-lg border border-dashed border-line-strong/60 px-4 py-3 text-sm">
      <span className="font-semibold">Konto demo jest wspólne.</span>{" "}
      <span className="text-ink-muted">
        Nie wpisuj prawdziwych danych osób (imion i nazwisk, telefonów, e-maili, adresów): widzą je wszyscy odwiedzający. Dane
        kasujemy przy pierwszym wejściu do demo każdego dnia.
        {reportTo ? (
          <>
            {" "}
            Treści niezgodne z prawem zgłoś na{" "}
            <a href={`mailto:${reportTo}`} className="font-semibold text-ink underline">
              {reportTo}
            </a>
            .
          </>
        ) : null}{" "}
        Więcej w{" "}
        <Link href="/polityka-prywatnosci" className="text-ink underline">
          polityce prywatności
        </Link>
        .
      </span>
    </aside>
  );
}
