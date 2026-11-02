import { ChevronDown } from "lucide-react";
import { Container, pl, SectionHeading } from "@/components/ui";
import { aiConfigured } from "@/server/ai-config";

/** `aAiSoon`: odpowiedź, gdy wyceny AI jeszcze nie działają na tym serwerze. */
const questions: { q: string; a: string; aAiSoon?: string }[] = [
  {
    q: "Czy AI sama wysyła wycenę klientowi?",
    a: "Nie. AI przygotowuje szkic: pozycje, ilości i ceny. Ty wybierasz, co trafia do wyceny, poprawiasz i dopiero wtedy wysyłasz klientowi link.",
  },
  {
    q: "Skąd AI bierze ceny?",
    a: "Z Twojego katalogu stawek, gdy znajdzie w nim pasującą pozycję. Pozostałe ceny są szacunkowe i tak oznaczone, więc od razu widać, co sprawdzić.",
  },
  {
    q: "Co się dzieje ze zdjęciami?",
    a: "Zdjęcia, opis, podstawowe dane zlecenia i Twój katalog stawek trafiają do dostawcy modelu AI (Anthropic) tylko po to, żeby przygotować szkic. Program nie zapisuje zdjęć.",
    aAiSoon:
      "Gdy włączymy wyceny AI, zdjęcia, opis, podstawowe dane zlecenia i Twój katalog stawek trafią do dostawcy modelu AI (Anthropic) tylko po to, żeby przygotować szkic. Program nie zapisuje zdjęć.",
  },
  {
    q: "Czy klient musi zakładać konto?",
    a: "Nie. Klient dostaje link do strony swojego zlecenia. Ofertę i prace dodatkowe akceptuje bez logowania, wpisując imię i nazwisko.",
  },
  {
    q: "Czy to działa na telefonie?",
    a: "Tak. Program działa w przeglądarce na komputerze i telefonie, nie trzeba niczego instalować.",
  },
  {
    q: "Czy mogę zmienić pakiet?",
    a: "Tak, w ustawieniach programu. Po przejściu na mniejszy pakiet dane pracowników, ekip i podwykonawców zostają, tylko znikają z menu.",
  },
];

/** Bez klucza API wyceny AI jeszcze nie działają, więc pierwsze pytanie mówi o tym wprost. */
const aiSoonQuestion = {
  q: "Czy wyceny AI już działają?",
  a: "Jeszcze nie. Włączymy je wkrótce, a do tego czasu wycenę składasz z katalogu stawek i szablonów.",
};

export function Faq() {
  const aiSoon = !aiConfigured();
  const list = aiSoon ? [aiSoonQuestion, ...questions.map((item) => ({ ...item, a: item.aAiSoon ?? item.a }))] : questions;
  return (
    <section id="pytania" aria-labelledby="pytania-title" className="border-t border-line py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <SectionHeading id="pytania-title" title="Pytania" lead="Najczęstsze pytania o wyceny AI, klientów i pakiety." />
        <div className="divide-y divide-line border-y border-line">
          {list.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {pl(item.q)}
                <ChevronDown
                  aria-hidden="true"
                  size={20}
                  strokeWidth={1.75}
                  className="shrink-0 text-ink-muted transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="max-w-2xl pb-5 text-ink-muted">{pl(item.a)}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
