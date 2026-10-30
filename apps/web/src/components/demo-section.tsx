import { FlaskConical } from "lucide-react";
import { Demo } from "@/components/demo/demo";
import { Container, SectionHeading } from "@/components/ui";

export function DemoSection() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="border-t border-line bg-muted py-16 md:py-24">
      <Container>
        <SectionHeading
          id="demo-title"
          eyebrow={
            <span className="inline-flex items-center gap-2 rounded-full bg-ink py-1 pr-3 pl-2.5 text-sm font-semibold text-white">
              <FlaskConical aria-hidden="true" size={15} strokeWidth={2} className="text-accent" />
              Demo na przykładowych danych
            </span>
          }
          title="Zobacz, jak to działa"
          lead="Przykład: malowanie mieszkania 62 m². Zmień metraż albo stawkę, przypisz ekipę i sprawdź, ile zostało do zapłaty. Bez rejestracji."
        />
        <div className="mt-10">
          <Demo />
        </div>
        <p className="mt-4 text-sm text-ink-muted">
          To demonstracja: wysłanie oferty i akceptacja klienta są tu tylko symulowane. Nic nie jest zapisywane ani wysyłane.
        </p>
      </Container>
    </section>
  );
}
