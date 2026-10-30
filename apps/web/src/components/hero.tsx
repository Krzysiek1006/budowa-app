import { HeroPreview } from "@/components/hero-preview";
import { buttonClasses, Container, pl } from "@/components/ui";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="pt-10 pb-16 md:pt-16 md:pb-24">
      <Container className="grid items-center gap-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-14">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-ink-muted">{pl("Program dla firm budowlanych, remontowych i instalacyjnych")}</p>
          <h1 id="hero-title" className="heading mt-4 text-3xl text-ink lg:text-4xl">
            {pl("Zlecenia, ekipa i wyceny. Wszystko pod kontrolą.")}
          </h1>
          <p className="mt-5 text-lg text-ink-muted">
            {pl("Planuj pracę, przygotowuj oferty i pilnuj kosztów w jednym miejscu. W biurze i na budowie, także z telefonu.")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#demo" className={buttonClasses("primary", "lg", "no-underline")}>
              Zobacz, jak to działa
            </a>
            <a href="#cennik" className={buttonClasses("secondary", "lg", "no-underline")}>
              Sprawdź ceny
            </a>
          </div>
          <p className="mt-8 border-t border-line pt-5 text-sm text-ink-muted">
            {pl("Dla ekip wykończeniowych, malarzy, instalatorów, monterów klimatyzacji i firm czyszczących kostkę brukową.")}
          </p>
        </div>
        <HeroPreview />
      </Container>
    </section>
  );
}
