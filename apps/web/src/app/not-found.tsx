import Link from "next/link";
import { buttonClasses, Wordmark } from "@/components/ui";
import { brand } from "@/content/brand";

/** Strona 404 dla całej aplikacji, także dla adresów, które nie istnieją. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-6 px-4 py-16">
      <Link href="/" className="self-start text-ink no-underline" aria-label={`${brand.name}, strona główna`}>
        <Wordmark />
      </Link>
      <div>
        <p className="text-sm font-semibold text-ink-muted">Błąd 404</p>
        <h1 className="heading mt-1 text-3xl">Nie ma takiej strony</h1>
        <p className="mt-2 text-ink-muted">Adres mógł się zmienić albo ma literówkę.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/" className={buttonClasses("primary", "md", "no-underline")}>
          Strona główna
        </Link>
        <Link href="/panel" className={buttonClasses("secondary", "md", "no-underline")}>
          Przejdź do panelu
        </Link>
      </div>
    </main>
  );
}
