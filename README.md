# BUDOWA

Program dla firm budowlanych, remontowych, wykończeniowych i instalacyjnych: zlecenia, kalendarz ekipy, wyceny, prace dodatkowe, koszty i kontakt z klientem.

## Co jest w repozytorium

| Ścieżka | Zawartość |
|---|---|
| `apps/web` | Landing page w Next.js 16, TypeScript i Tailwind CSS 4. Tu powstanie też aplikacja w przeglądarce. |
| `DESIGN.md` | System wizualny: kolory, typografia, odstępy, komponenty. |
| `analiza-rynku-polski-jobber.md` | Analiza rynku i rekomendacje produktowe. |

## Uruchomienie

Potrzebny jest Node.js 20 lub nowszy.

```bash
npm run setup
```

```bash
npm run dev
```

Strona będzie pod adresem http://localhost:3000.

Pozostałe polecenia: `npm run build` (wersja produkcyjna), `npm run lint`, `npm test` (testy obliczeń w demo).

## Przed publikacją strony

1. Uzupełnij dane w `apps/web/src/content/site.ts`: telefon, e-mail, cenę abonamentu, czy cena jest netto czy brutto, czy opłata jest za firmę czy za użytkownika, dane firmy. Każde puste pole jest na stronie widoczne jako oznaczony chip, np. [CENA].
2. Podłącz formularz kontaktowy: wpisz adres usługi przyjmującej zgłoszenia (np. Formspree) w `contactForm.endpoint`. Dopóki pole jest puste, formularz działa w trybie demonstracyjnym i mówi o tym wprost.
3. Wpisz treść polityki prywatności w `apps/web/src/app/polityka-prywatnosci/page.tsx`.
4. Sprawdź, czy opis funkcji na stronie zgadza się z tym, co program faktycznie umie w dniu publikacji.

## Demo na stronie

Interaktywne demo (wycena malowania, plan ekipy, rozliczenie) działa w całości w przeglądarce na przykładowych danych. Logika i testy są w `apps/web/src/components/demo/model.ts` i `model.test.ts`.
