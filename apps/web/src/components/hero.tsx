import Link from "next/link";
import { HeroPreview } from "@/components/hero-preview";
import { buttonClasses, Container, pl } from "@/components/ui";
import { aiConfigured } from "@/server/ai-config";
import { registrationOpen } from "@/server/registration";

export function Hero() {
  const aiSoon = !aiConfigured();
  return (
    <section aria-labelledby="hero-title" className="pt-10 pb-16 md:pt-16 md:pb-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className="max-w-xl">
          <h1 id="hero-title" className="heading text-[2.625rem] leading-[1.04] text-ink sm:text-5xl sm:leading-[1.02]">
            {pl("Zlecenia, ekipa i wyceny. Wszystko pod kontrolą.")}
          </h1>
          <p className="mt-6 text-lg text-ink-muted">
            {pl(
              aiSoon
                ? "Program dla firm wykończeniowych, budowlanych i instalacyjnych. Wycenę składasz z katalogu stawek i szablonów, ludzi rozliczasz z godzin i zaliczek, a klient akceptuje ofertę przez link."
                : "Program dla firm wykończeniowych, budowlanych i instalacyjnych. Wycenę zaczynasz od zdjęć i opisu, ludzi rozliczasz z godzin i zaliczek, a klient akceptuje ofertę przez link.",
            )}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {registrationOpen() ? (
              <Link href="/rejestracja" className={buttonClasses("accent", "lg", "no-underline")}>
                Załóż konto
              </Link>
            ) : (
              <Link href="/logowanie" className={buttonClasses("accent", "lg", "no-underline")}>
                Zobacz konto demo
              </Link>
            )}
            <a href="#demo" className={buttonClasses("secondary", "lg", "no-underline")}>
              Zobacz, jak to działa
            </a>
          </div>
          <p className="mt-8 border-t border-line pt-5 text-sm text-ink-muted">
            {pl("Dla ekip wykończeniowych, malarzy, glazurników, instalatorów, monterów klimatyzacji i firm czyszczących kostkę brukową.")}
          </p>
        </div>
        <HeroPreview aiSoon={aiSoon} />
      </Container>
    </section>
  );
}
