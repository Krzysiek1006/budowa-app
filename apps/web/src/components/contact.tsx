import { Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { Container, Placeholder, SectionHeading } from "@/components/ui";
import { site } from "@/content/site";

export function Contact() {
  const { phone, email } = site.contact;

  return (
    <section id="kontakt" aria-labelledby="kontakt-title" className="border-t border-line py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <SectionHeading
            id="kontakt-title"
            title="Sprawdź, jak to zadziała w Twojej firmie"
            lead={
              phone
                ? "Pokażemy program na przykładzie zleceń, które prowadzisz. Zadzwoń, napisz albo zostaw kontakt, a odezwiemy się."
                : "Pokażemy program na przykładzie zleceń, które prowadzisz. Napisz albo zostaw kontakt, a odezwiemy się."
            }
          />
          <dl className="mt-8 space-y-5">
            {/* Telefon jest opcjonalny: bez numeru wiersz znika, a strona nie proponuje dzwonienia. */}
            {phone ? (
              <div className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted">
                  <Phone aria-hidden="true" size={20} strokeWidth={1.75} />
                </span>
                <div>
                  <dt className="text-sm text-ink-muted">Telefon</dt>
                  <dd className="text-lg font-semibold">
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="text-ink">
                      {phone}
                    </a>
                  </dd>
                </div>
              </div>
            ) : null}
            <div className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted">
                <Mail aria-hidden="true" size={20} strokeWidth={1.75} />
              </span>
              <div>
                <dt className="text-sm text-ink-muted">E-mail</dt>
                <dd className="text-lg font-semibold">
                  {email ? (
                    <a href={`mailto:${email}`} className="text-ink">
                      {email}
                    </a>
                  ) : (
                    <Placeholder label="E-MAIL" />
                  )}
                </dd>
              </div>
            </div>
          </dl>
        </div>
        <ContactForm endpoint={site.contactForm.endpoint} email={email} />
      </Container>
    </section>
  );
}
