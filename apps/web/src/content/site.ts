/**
 * Dane strony do uzupełnienia przed publikacją.
 * Każde pole ustawione na `null` wyświetla się na stronie jako oznaczone pole, np. [CENA].
 */
export const site = {
  name: "BUDOWA",

  contact: {
    /** Numer w czytelnej formie, np. "600 000 000". */
    phone: null as string | null,
    email: null as string | null,
  },

  pricing: {
    /** Cena abonamentu dla firmy, w złotych za miesiąc. */
    monthlyPrice: null as number | null,
    /** Czy cena jest podana netto, czy brutto. */
    tax: null as "netto" | "brutto" | null,
    /** Czy opłata jest za całą firmę, czy za każdego użytkownika. */
    basis: null as "firma" | "uzytkownik" | null,
  },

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
