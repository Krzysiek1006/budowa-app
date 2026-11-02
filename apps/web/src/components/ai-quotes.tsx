import { HandHelping, MessageCircleQuestion } from "lucide-react";
import { Container, pl, SectionHeading } from "@/components/ui";
import { aiConfigured } from "@/server/ai-config";

const steps = [
  {
    title: "Dodaj zdjęcia i opis",
    text: "Do sześciu zdjęć z telefonu i kilka zdań o zakresie: metraż, co skuć, co położyć, jakie materiały.",
  },
  {
    title: "Sprawdź propozycję",
    text: "AI rozpisuje pozycje z ilościami i cenami. Cenę bierze z Twojego katalogu stawek, a gdy jej tam nie ma, podaje szacunkową i tak ją oznacza.",
  },
  {
    title: "Dodaj do wyceny i wyślij",
    text: "Zaznaczasz, co bierzesz, poprawiasz ilości i ceny, a potem wysyłasz klientowi link do oferty.",
  },
];

export function AiQuotes() {
  // Bez klucza API funkcja jeszcze nie działa: sekcja zapowiada ją jako „wkrótce”.
  const aiSoon = !aiConfigured();
  return (
    <section id="wyceny-ai" aria-labelledby="wyceny-ai-title" className="border-t border-line py-16 md:py-24">
      <Container>
        <SectionHeading
          id="wyceny-ai-title"
          eyebrow={
            aiSoon ? <span className="inline-flex rounded-full bg-accent px-3 py-1 text-sm font-semibold text-ink">Wkrótce</span> : undefined
          }
          title="Wycena ze zdjęć i opisu"
          lead={
            aiSoon
              ? "Na oględzinach zrobisz zdjęcia i zapiszesz, co trzeba zrobić. AI przygotuje szkic wyceny, a Ty zdecydujesz, co z niego bierzesz. Do tego czasu wycenę składasz z katalogu stawek i szablonów."
              : "Na oględzinach robisz zdjęcia i zapisujesz, co trzeba zrobić. AI przygotowuje szkic wyceny, a Ty decydujesz, co z niego bierzesz."
          }
        />

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t-2 border-ink pt-5">
              <span aria-hidden="true" className="figure block text-5xl leading-none text-ink">
                {index + 1}
              </span>
              <h3 className="heading mt-4 text-xl">{pl(step.title)}</h3>
              <p className="mt-2 text-ink-muted">{pl(step.text)}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-4 rounded-lg bg-surface p-5 shadow-sheet sm:p-6 md:grid-cols-2 md:gap-8">
          <p className="flex gap-3">
            <HandHelping aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
            <span>
              <span className="font-semibold">AI niczego nie wysyła sama.</span>{" "}
              <span className="text-ink-muted">{pl("Do klienta trafia tylko to, co sprawdzisz i zapiszesz w wycenie.")}</span>
            </span>
          </p>
          <p className="flex gap-3">
            <MessageCircleQuestion aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
            <span>
              <span className="font-semibold">Założenia i pytania na widoku.</span>{" "}
              <span className="text-ink-muted">
                {pl("Obok pozycji widzisz, co AI przyjęła, i o co warto dopytać klienta, np. kto kupuje materiał.")}
              </span>
            </span>
          </p>
        </div>
      </Container>
    </section>
  );
}
