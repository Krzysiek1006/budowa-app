import type { Metadata } from "next";
import Link from "next/link";
import { Container, Placeholder, Wordmark } from "@/components/ui";

export const metadata: Metadata = {
  title: "Polityka prywatności · BUDOWA",
  robots: { index: false },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <header className="border-b border-line">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/" className="text-ink no-underline" aria-label="BUDOWA, strona główna">
            <Wordmark />
          </Link>
          <Link href="/" className="text-sm font-medium text-ink underline">
            Wróć na stronę główną
          </Link>
        </Container>
      </header>
      <main>
        <Container className="py-16 md:py-24">
          <div className="max-w-3xl">
            <h1 className="heading text-3xl">Polityka prywatności</h1>
            <p className="mt-6 text-lg">
              <Placeholder label="TREŚĆ POLITYKI PRYWATNOŚCI" />
            </p>
            <p className="mt-6 text-ink-muted">
              Przed publikacją strony uzupełnij: kto jest administratorem danych, w jakim celu i jak długo przechowujesz dane
              z formularza kontaktowego, komu je powierzasz (np. firmie obsługującej formularz albo pocztę) i jakie prawa ma
              osoba, której dane dotyczą.
            </p>
          </div>
        </Container>
      </main>
    </>
  );
}
