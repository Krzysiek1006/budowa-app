import Link from "next/link";
import { Container, Fill, Wordmark } from "@/components/ui";
import { site } from "@/content/site";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  const { name, address, nip } = site.company;

  return (
    <footer className="border-t border-line py-10 text-sm text-ink-muted">
      <Container className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <Wordmark className="text-ink" />
          <address className="not-italic leading-6">
            <Fill value={name} label="NAZWA FIRMY" />
            <br />
            <Fill value={address} label="ADRES" />
            <br />
            NIP: <Fill value={nip} label="NIP" />
          </address>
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
