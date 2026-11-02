import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { ContactTopicLink } from "@/components/contact-topic";
import { registrationOpen } from "@/server/registration";
import { buttonClasses, Container, Placeholder, pl, SectionHeading } from "@/components/ui";
import { basisLabel, site } from "@/content/site";
import { PLANS, planInfo } from "@/lib/plans";

function formatPrice(value: number) {
  const [whole, fraction] = value.toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return fraction === "00" ? grouped : `${grouped},${fraction}`;
}

export function Pricing() {
  const { monthlyPrice, tax, basis } = site.pricing;
  // Przy zamkniętej rejestracji przyciski prowadzą do konta demo zamiast do zakładania konta.
  const open = registrationOpen();

  return (
    <section id="cennik" aria-labelledby="cennik-title" className="border-t border-line py-16 md:py-24">
      <Container>
        <SectionHeading
          id="cennik-title"
          title="Pakiety"
          lead="Pakiet dobierasz do wielkości firmy. Wyceny AI i strona oferty dla klienta są w każdym z nich."
        />

        <div className="mt-10 grid overflow-hidden rounded-xl bg-surface shadow-sheet lg:grid-cols-3">
          {PLANS.map((plan, index) => {
            const info = planInfo[plan];
            const price = monthlyPrice[plan];
            return (
              <article
                key={plan}
                aria-labelledby={`plan-${plan}-title`}
                className={`flex flex-col p-6 sm:p-8 ${index ? "border-t border-line lg:border-t-0 lg:border-l" : ""}`}
              >
                <h3 id={`plan-${plan}-title`} className="heading text-2xl">
                  {info.name}
                </h3>
                <p className="mt-1 text-ink-muted">{pl(info.forWhom)}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="figure text-4xl">{price !== null ? formatPrice(price) : <Placeholder label="CENA" />}</span>
                  <span className="text-ink-muted">zł miesięcznie</span>
                </p>
                <Link
                  href={open ? `/rejestracja?pakiet=${plan}` : "/logowanie"}
                  className={buttonClasses(plan === "solo" ? "secondary" : "primary", "lg", "mt-6 w-full no-underline")}
                >
                  {open ? `Wybierz ${info.name}` : "Zobacz w koncie demo"}
                </Link>
                <ul className="mt-8 space-y-3">
                  {info.features.map((feature) => {
                    const inherited = feature.startsWith("Wszystko z");
                    return (
                      <li key={feature} className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${inherited ? "bg-ink text-white" : "bg-accent"}`}
                        >
                          {inherited ? (
                            <Plus aria-hidden="true" size={13} strokeWidth={2.5} />
                          ) : (
                            <Check aria-hidden="true" size={13} strokeWidth={2.5} />
                          )}
                        </span>
                        <span className={inherited ? "font-semibold" : ""}>{pl(feature)}</span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-ink-muted">
          Ceny {tax ?? <Placeholder label="netto / brutto" />}, opłata{" "}
          {basis ? basisLabel[basis] : <Placeholder label="za całą firmę / za użytkownika" />}. Pakiet zmienisz w ustawieniach
          programu, a po przejściu na mniejszy dane pracowników, ekip i podwykonawców zostają.
        </p>

        <div className="mt-10 flex flex-col gap-5 rounded-xl border border-line p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h3 className="heading text-xl">Większa firma albo nietypowe rozliczenia?</h3>
            <p className="mt-1 text-ink-muted">
              {pl("Pokażemy program na przykładzie Twoich zleceń i porozmawiamy o warunkach dla kilku ekip.")}
            </p>
          </div>
          <ContactTopicLink topic="enterprise" className={buttonClasses("secondary", "lg", "shrink-0 no-underline")}>
            Porozmawiajmy
          </ContactTopicLink>
        </div>
      </Container>
    </section>
  );
}
