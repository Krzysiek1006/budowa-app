import Link from "next/link";
import { Container, Fill, Placeholder, Wordmark } from "@/components/ui";
import { site } from "@/content/site";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  const { name, address, nip } = site.company;
  const { email } = site.contact;

  return (
    <footer className="border-t border-line py-10 text-sm text-ink-muted">
      <Container className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <Wordmark className="text-ink" />
          <address className="not-italic leading-6">
            Stronę prowadzi <Fill value={name} label="IMIĘ I NAZWISKO" />
            {address ? (
              <>
                <br />
                {address}
              </>
            ) : null}
            {nip ? (
              <>
                <br />
                NIP: {nip}
              </>
            ) : null}
            <br />
            E-mail:{" "}
            {email ? (
              <a href={`mailto:${email}`} className="text-ink underline">
                {email}
              </a>
            ) : (
              <Placeholder label="E-MAIL" />
            )}
          </address>
          {/* Punkt kontaktowy z aktu o usługach cyfrowych (DSA art. 11 i 12): do czego służy adres i w jakich językach. */}
          <p className="max-w-md text-xs">
            Na ten adres piszesz w sprawie strony, danych osobowych i zgłaszania treści niezgodnych z prawem. To też punkt
            kontaktowy dla urzędów. Odpowiadamy po polsku i po angielsku.
          </p>
        </div>
        <nav aria-label="Stopka">
          <ul className="flex flex-col gap-2 md:items-end">
            <li>
              <Link href="/polityka-prywatnosci" className="text-ink underline">
                Polityka prywatności
              </Link>
            </li>
            <li>
              <a href="#kontakt" className="text-ink underline">
                Kontakt
              </a>
            </li>
          </ul>
        </nav>
      </Container>
      <Container className="mt-8">
        <p className="text-xs">
          © <CopyrightYear /> {name ?? site.name}
        </p>
      </Container>
    </footer>
  );
}
