/**
 * Marka. Zmiana nazwy programu to zmiana w tym jednym pliku (i w ikonie src/app/icon.svg, jeśli zmienia się znak).
 */
export const brand = {
  name: "Ekipo",
  /** Krótko, czym jest program: tytuł strony i opis w wynikach wyszukiwania. */
  tagline: "zlecenia, wyceny i ekipa w jednym miejscu",
  description:
    "Program dla firm budowlanych, remontowych i instalacyjnych. Wyceny także z AI ze zdjęć i opisu, zlecenia, kalendarz, pracownicy, podwykonawcy i rozliczenia. W biurze i na budowie, z telefonu.",
  /** Ten sam opis, gdy wyceny AI jeszcze nie działają na serwerze. */
  descriptionAiSoon:
    "Program dla firm budowlanych, remontowych i instalacyjnych. Wyceny z katalogu stawek (a wkrótce także z AI), zlecenia, kalendarz, pracownicy, podwykonawcy i rozliczenia. W biurze i na budowie, z telefonu.",
} as const;
