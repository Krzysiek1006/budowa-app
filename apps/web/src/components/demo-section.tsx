import { Demo } from "@/components/demo/demo";
import { Container, SectionHeading } from "@/components/ui";

export function DemoSection() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="border-t border-line bg-muted py-16 md:py-24">
      <Container>
        <SectionHeading
          id="demo-title"
          eyebrow={
            <span className="inline-flex items-center gap-2 rounded-sm border border-ink bg-surface px-2.5 py-1 text-xs font-semibold tracking-wide uppercase">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent ring-1 ring-ink/30" />
              Demo na przykładowych danych
            </span>
          }
          title="Zobacz, jak to działa"
          lead="Przykład: malowanie mieszkania 62 m². Zmień metraż albo stawkę, przypisz ekipę i sprawdź, ile zostało do zapłaty. Bez rejestracji."
        />
        <div className="mt-10">
          <Demo />
        </div>
        <p className="mt-4 text-sm text-ink-muted">Dane w demo są przykładowe. Nic nie jest zapisywane ani wysyłane.</p>
      </Container>
    </section>
  );
}
