import { Check } from "lucide-react";
import { ContactTopicLink } from "@/components/contact-topic";
import { buttonClasses, Container, Placeholder, pl, SectionHeading } from "@/components/ui";
import { basisLabel, site } from "@/content/site";

const included = [
  "Zlecenia i klienci",
  "Kalendarz i ekipa",
  "Wyceny",
  "Prace dodatkowe",
  "Koszty i rozliczenia",
  "Kontakt z klientem",
  "Dostęp z komputera i telefonu",
];

function formatPrice(value: number) {
  const [whole, fraction] = value.toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return fraction === "00" ? grouped : `${grouped},${fraction}`;
}

export function Pricing() {
  const { monthlyPrice, tax, basis } = site.pricing;

  return (
    <section id="cennik" aria-labelledby="cennik-title" className="border-t border-line py-16 md:py-24">
      <Container>
        <SectionHeading
          id="cennik-title"
          title="Cennik"
          lead="Jeden abonament ze wszystkimi funkcjami z tej strony. Większym firmom przygotujemy wycenę indywidualną."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <article
            aria-labelledby="plan-firma-title"
            className="flex flex-col rounded-lg border-2 border-ink bg-surface p-6 sm:p-8"
          >
            <h3 id="plan-firma-title" className="heading text-xl">
              Abonament dla firmy
            </h3>
            <p className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="heading text-3xl tabular-nums sm:text-4xl">
                {monthlyPrice !== null ? formatPrice(monthlyPrice) : <Placeholder label="CENA" />}
              </span>
              <span className="text-lg text-ink-muted">zł miesięcznie</span>
            </p>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div className="rounded-md bg-muted px-3 py-2">
                <dt className="text-ink-muted">Cena</dt>
                <dd className="mt-0.5 font-semibold">{tax ?? <Placeholder label="netto / brutto" />}</dd>
              </div>
              <div className="rounded-md bg-muted px-3 py-2">
                <dt className="text-ink-muted">Opłata</dt>
                <dd className="mt-0.5 font-semibold">
                  {basis ? basisLabel[basis] : <Placeholder label="za całą firmę / za użytkownika" />}
                </dd>
              </div>
            </dl>

            <h4 className="mt-7 text-sm font-semibold">W abonamencie</h4>
            <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm bg-accent">
                    <Check aria-hidden="true" size={14} strokeWidth={2.25} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 pt-1">
              <ContactTopicLink topic="presentation" className={buttonClasses("primary", "lg", "w-full no-underline sm:w-auto")}>
                Umów prezentację
              </ContactTopicLink>
            </div>
          </article>

          <article aria-labelledby="plan-duza-title" className="flex flex-col rounded-lg border border-line bg-surface p-6 sm:p-8">
            <h3 id="plan-duza-title" className="heading text-xl">
              Większa firma
            </h3>
            <p className="heading mt-5 text-2xl">Wycena indywidualna</p>
            <p className="mt-4 text-ink-muted">
              {pl("Dla firm, które prowadzą kilka ekip albo rozliczają prace po swojemu. Zakres i cenę ustalimy w rozmowie.")}
            </p>
            <ul className="mt-6 grid gap-2.5">
              {["Wszystko, co w abonamencie dla firmy", "Cena i warunki ustalane po rozmowie"].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm bg-muted ring-1 ring-line">
                    <Check aria-hidden="true" size={14} strokeWidth={2.25} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 lg:mt-auto lg:pt-8">
              <ContactTopicLink topic="enterprise" className={buttonClasses("secondary", "lg", "w-full no-underline sm:w-auto")}>
                Porozmawiajmy
              </ContactTopicLink>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
