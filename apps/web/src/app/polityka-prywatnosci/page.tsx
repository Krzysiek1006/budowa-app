import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Container, Placeholder, pl, Wordmark } from "@/components/ui";
import { brand } from "@/content/brand";
import { privacyPolicy } from "@/content/privacy-policy";
import { site } from "@/content/site";
import { formatDateLong, type ISODate } from "@/lib/dates";

export const metadata: Metadata = {
  title: `Polityka prywatności · ${brand.name}`,
  description: "Kto odpowiada za dane w Ekipo, jakie dane zbiera strona i program, po co, jak długo i jakie masz prawa.",
  robots: { index: false },
};

/** Tekst z wstawkami {{NAZWA}}, {{EMAIL}}, {{ADRES}} i {{DATA}} zamienionymi na dane z content/site.ts. */
function Filled({ text }: { text: string }) {
  const { name, address } = site.company;
  const { email } = site.contact;
  const values: Record<string, ReactNode> = {
    NAZWA: name ?? <Placeholder label="IMIĘ I NAZWISKO" />,
    EMAIL: email ? (
      <a href={`mailto:${email}`} className="font-semibold text-ink underline">
        {email}
      </a>
    ) : (
      <Placeholder label="E-MAIL" />
    ),
    ADRES: address,
    DATA: formatDateLong(privacyPolicy.version as ISODate),
  };
  return text.split(/(\{\{[A-Z]+\}\})/).map((part, index) => {
    const key = /^\{\{([A-Z]+)\}\}$/.exec(part)?.[1];
    return <Fragment key={index}>{key ? values[key] : pl(part)}</Fragment>;
  });
}

export default function PrivacyPolicyPage() {
  // Adres jest opcjonalny: bez niego akapit z adresem do korespondencji znika.
  const shown = (paragraph: string) => Boolean(site.company.address) || !paragraph.includes("{{ADRES}}");

  return (
    <>
      <header className="border-b border-line">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/" className="text-ink no-underline" aria-label={`${brand.name}, strona główna`}>
            <Wordmark />
          </Link>
          <Link href="/" className="text-sm font-medium text-ink underline">
            Wróć na stronę główną
          </Link>
        </Container>
      </header>
      <main>
        <Container className="py-16 md:py-24">
          <article className="max-w-3xl">
            <h1 className="heading text-3xl md:text-4xl">Polityka prywatności</h1>
            <p className="mt-6 text-lg text-ink-muted">
              <Filled text={privacyPolicy.intro} />
            </p>
            {privacyPolicy.sections.map((section) => (
              <section key={section.heading} className="mt-10">
                <h2 className="heading text-2xl">{pl(section.heading)}</h2>
                {section.paragraphs.filter(shown).map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-7">
                    <Filled text={paragraph} />
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="mt-3 list-disc space-y-2 pl-6 leading-7">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>
                        <Filled text={bullet} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>
        </Container>
      </main>
    </>
  );
}
