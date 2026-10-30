import type { LucideIcon } from "lucide-react";
import { CalendarDays, Calculator, ClipboardList, FilePlus2, MessagesSquare, Wallet } from "lucide-react";
import { Container, pl, SectionHeading } from "@/components/ui";

const features: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ClipboardList,
    title: "Zlecenia i klienci",
    text: "Adres, ustalenia i dokumenty są przypisane do konkretnej roboty, więc nie szukasz ich w telefonie ani w zeszycie.",
  },
  {
    icon: CalendarDays,
    title: "Kalendarz i ekipa",
    text: "Na jednym planie widzisz, kto, gdzie i kiedy pracuje, nawet przy kilku budowach naraz.",
  },
  {
    icon: Calculator,
    title: "Wyceny",
    text: "Ofertę przygotowujesz z zakresu prac i własnych stawek, a sumy liczą się same.",
  },
  {
    icon: FilePlus2,
    title: "Prace dodatkowe",
    text: "Zakres, cena i potwierdzenie klienta są zapisane, zanim weźmiesz się za robotę spoza oferty.",
  },
  {
    icon: Wallet,
    title: "Koszty i rozliczenia",
    text: "Przy każdym zleceniu widzisz wydatki, wpłaty klienta i kwotę, która została do zapłaty.",
  },
  {
    icon: MessagesSquare,
    title: "Kontakt z klientem",
    text: "Oferta, informacje o postępie i ustalenia są dla klienta w jednym miejscu, a nie w kilkunastu SMS-ach.",
  },
];

export function Features() {
  return (
    <section id="mozliwosci" aria-labelledby="mozliwosci-title" className="border-t border-line py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <SectionHeading
          id="mozliwosci-title"
          title="Co dostajesz"
          lead="Wszystko, co dziś trzymasz w zeszycie, w telefonie i w głowie, zebrane przy konkretnych zleceniach."
        />
        <ul className="grid border-t border-line sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex gap-4 border-b border-line py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-ink">
                <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink">{pl(title)}</h3>
                <p className="mt-1 text-ink-muted">{pl(text)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
