import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { CalendarDays, Check, FilePlus2, History, Printer, Smartphone, Tags } from "lucide-react";
import { ClientOfferShot, PayrollShot, ResultShot, ScheduleShot } from "@/components/feature-shots";
import { Container, pl, SectionHeading } from "@/components/ui";
import { aiConfigured } from "@/server/ai-config";

const rows: { id: string; title: string; text: string; points: string[]; plan?: string; shot: ReactNode }[] = [
  {
    id: "oferta",
    title: "Oferta, którą klient akceptuje z telefonu",
    text: "Klient dostaje stronę ze swoim zleceniem: ofertę, terminy i wpłaty. Akceptuje ją jednym przyciskiem, a Ty od razu to widzisz.",
    points: [
      "Link wysyłasz SMS-em albo mailem, klient nie zakłada konta.",
      "Akceptacja z imieniem i nazwiskiem, datą i godziną.",
      "Prace dodatkowe klient potwierdza tak samo, zanim się za nie weźmiesz.",
    ],
    shot: <ClientOfferShot />,
  },
  {
    id: "pracownicy",
    title: "Godziny, zaliczki i wypłata dla każdego",
    text: "Wpisujesz ludzi, ich stawki i przepracowane godziny. Program liczy zarobek, odejmuje zaliczki i pokazuje, ile zostało do wypłaty.",
    points: [
      "Stawka za godzinę dla każdej osoby.",
      "Godziny wpisane przy zleceniu trafiają do jego kosztów.",
      "Na koniec miesiąca widzisz, ile komu dopłacić.",
    ],
    plan: "W pakietach Zespół i Firma",
    shot: <PayrollShot />,
  },
  {
    id: "kalendarz",
    title: "Kalendarz ekip, ludzi i podwykonawców",
    text: "Widzisz, kto, gdzie i kiedy pracuje, nawet przy kilku budowach naraz.",
    points: [
      "Ostrzeżenie, gdy ta sama osoba ma dwie roboty w tym samym czasie.",
      "Święta w kalendarzu i dni robocze policzone przy każdym terminie.",
      "Klient widzi tylko daty prac, bez nazwisk.",
    ],
    plan: "Ekipy i podwykonawcy w pakiecie Firma",
    shot: <ScheduleShot />,
  },
  {
    id: "wynik",
    title: "Wynik każdego zlecenia",
    text: "Wiesz, ile zarabiasz na każdej robocie, a nie tylko ile wpłynęło na konto.",
    points: [
      "Od wartości odejmowane są materiały, robocizna i podwykonawcy.",
      "Wpłaty klienta i kwota, która została do zapłaty.",
      "Na pulpicie: ile masz do zebrania od klientów i ile do wypłaty dla ludzi.",
    ],
    shot: <ResultShot />,
  },
];

/** `textAiSoon`: opis, gdy wyceny AI jeszcze nie działają na tym serwerze. */
const more: { icon: LucideIcon; title: string; text: string; textAiSoon?: string }[] = [
  {
    icon: FilePlus2,
    title: "Prace dodatkowe",
    text: "Zakres i cena potwierdzone przez klienta, zanim weźmiesz się za robotę spoza oferty.",
  },
  {
    icon: Tags,
    title: "Katalog stawek",
    text: "Twoje ceny netto za jednostkę, gotowe do wycen i do szkiców z AI.",
    textAiSoon: "Twoje ceny netto za jednostkę, gotowe do wycen, a wkrótce także do szkiców z AI.",
  },
  { icon: Printer, title: "Wydruk i PDF", text: "Zaakceptowaną ofertę klient drukuje albo zapisuje jako PDF." },
  { icon: History, title: "Historia zlecenia", text: "Wysłanie oferty, akceptacja, wpłaty i zmiany statusu z datą i godziną." },
  { icon: CalendarDays, title: "Polskie święta", text: "Kalendarz pokazuje dni wolne i liczy dni robocze w terminie." },
  { icon: Smartphone, title: "Komputer i telefon", text: "Działa w przeglądarce. Niczego nie instalujesz." },
];

export function Features() {
  const aiSoon = !aiConfigured();
  return (
    <section id="mozliwosci" aria-labelledby="mozliwosci-title" className="border-t border-line py-16 md:py-24">
      <Container>
        <SectionHeading
          id="mozliwosci-title"
          title="Od zapytania do rozliczenia"
          lead="Każde zlecenie ma swoją wycenę, terminy, koszty i wpłaty. Wszystko, co dziś trzymasz w zeszycie, telefonie i w głowie."
        />

        <div className="mt-14 space-y-20 md:space-y-28">
          {rows.map((row, index) => (
            <article
              key={row.id}
              aria-labelledby={`feature-${row.id}`}
              className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <div className={`max-w-xl ${index % 2 ? "lg:order-2" : ""}`}>
                {row.plan ? <p className="mb-3 text-sm font-semibold text-ink-muted">{row.plan}</p> : null}
                <h3 id={`feature-${row.id}`} className="heading text-2xl md:text-3xl">
                  {pl(row.title)}
                </h3>
                <p className="mt-3 text-lg text-ink-muted">{pl(row.text)}</p>
                <ul className="mt-6 space-y-3">
                  {row.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent">
                        <Check aria-hidden="true" size={13} strokeWidth={2.5} />
                      </span>
                      <span>{pl(point)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="min-w-0">{row.shot}</div>
            </article>
          ))}
        </div>
        <p className="mt-10 text-xs text-ink-muted">Fragmenty programu pokazane na przykładowych danych.</p>

        <div className="mt-20 border-t border-line pt-12">
          <h3 className="heading text-2xl">Poza tym</h3>
          <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {more.map(({ icon: Icon, title, text, textAiSoon }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-ink shadow-sheet">
                  <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-ink-muted">{pl(aiSoon && textAiSoon ? textAiSoon : text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
