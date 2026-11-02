import { brand } from "@/content/brand";
import type { Plan } from "@/lib/plans";

/**
 * Dane strony do uzupełnienia przed publikacją.
 * Puste pola kontaktu i firmy (`null`) wyświetlają się na stronie jako oznaczone pole, np. [TELEFON].
 * Pakiet bez ceny pokazuje „Cenę podamy wkrótce”. Gdy wpiszesz choć jedną cenę, uzupełnij też tax i basis,
 * inaczej pod cennikiem pojawią się [netto / brutto] i [za całą firmę / za użytkownika].
 */
export const site = {
  name: brand.name,

  contact: {
    /** Numer w czytelnej formie, np. "600 000 000". Bez numeru strona nie proponuje dzwonienia. */
    phone: null as string | null,
    /** Adres do kontaktu, w sprawie danych osobowych i zgłaszania treści niezgodnych z prawem (DSA). */
    email: "krzysztof.piorkoo@gmail.com" as string | null,
  },

  pricing: {
    /** Cena pakietu w złotych za miesiąc. */
    monthlyPrice: { solo: null, zespol: null, firma: null } as Record<Plan, number | null>,
    /** Czy ceny są podane netto, czy brutto. */
    tax: null as "netto" | "brutto" | null,
    /** Czy opłata jest za całą firmę, czy za każdego użytkownika. */
    basis: null as "firma" | "uzytkownik" | null,
  },

  /** Kto prowadzi stronę: imię i nazwisko osoby bez firmy albo nazwa firmy. Adres i NIP pokazują się tylko, gdy są. */
  company: {
    name: null as string | null,
    address: null as string | null,
    nip: null as string | null,
  },

  contactForm: {
    /**
     * Adres, na który formularz wysyła zgłoszenie (POST, FormData), np. formularz Formspree.
     * Dopóki jest `null`, formularz działa w trybie demonstracyjnym i niczego nie wysyła.
     */
    endpoint: null as string | null,
  },
};

export const basisLabel: Record<"firma" | "uzytkownik", string> = {
  firma: "za całą firmę",
  uzytkownik: "za użytkownika",
};
