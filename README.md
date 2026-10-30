# BUDOWA

Program dla firm budowlanych, remontowych, wykończeniowych i instalacyjnych: zlecenia, kalendarz ekipy, wyceny, prace dodatkowe, koszty i kontakt z klientem.

## Co jest w repozytorium

| Ścieżka | Zawartość |
|---|---|
| `apps/web` | Next.js 16, TypeScript i Tailwind CSS 4: landing page, panel firmy w przeglądarce i strona zlecenia dla klienta. |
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

Aplikacja będzie pod adresem http://localhost:3000. Panel firmy jest pod `/panel`.

Na stronie logowania jest przycisk „Wejdź do konta demo”. Zakłada on konto z przykładowymi klientami, zleceniami i trzema ekipami. Można też założyć własne konto pod `/rejestracja`. Baza danych to lokalny plik `apps/web/.data/budowa.db`, który powstaje sam przy pierwszym uruchomieniu. Żeby zacząć od zera, wystarczy go usunąć przy zatrzymanym serwerze.

Pozostałe polecenia:

| Polecenie | Co robi |
|---|---|
| `npm run build` | Wersja produkcyjna. |
| `npm start` | Uruchamia wersję produkcyjną po `build`. |
| `npm run lint` | Sprawdza kod. |
| `npm test` | Testy obliczeń: kwoty, VAT, daty i święta, rozliczenie zlecenia, NIP, demo. |
| `npm --prefix apps/web run db:generate` | Tworzy migrację bazy po zmianie `apps/web/src/db/schema.ts`. |

## Co umie panel

- **Zlecenia:** lista ze statusami, nowe zlecenie z nowym albo istniejącym klientem, historia zmian.
- **Wyceny:** pozycje z katalogu stawek albo własne, VAT 8% lub 23% z podpowiedzią, zaliczka, termin ważności. Oferta trafia do klienta jako link.
- **Strona dla klienta:** oferta, akceptacja online z imieniem i godziną, prośba o rozpoczęcie prac przed upływem 14 dni, potwierdzanie prac dodatkowych, terminy i płatności. Działa bez logowania, przez link z losowym kluczem.
- **Prace dodatkowe:** wycena dopisywana po akceptacji oferty, klient potwierdza ją u siebie.
- **Plan i kalendarz:** terminy ekip, ostrzeżenie, gdy ekipa ma w tym czasie inne zlecenie, polskie święta.
- **Rozliczenie:** wpłaty klienta, koszty, ile zostało do zapłaty i ile zostaje na zleceniu.
- **Katalog stawek, ekipy, klienci i dane firmy.**

Na telefonie panel ma dolne menu. Można go dodać do ekranu głównego jak aplikację.

## Konfiguracja

Wzór jest w `apps/web/.env.example`. Lokalnie nic nie trzeba ustawiać.

| Zmienna | Do czego |
|---|---|
| `DATABASE_URL` | Adres bazy. Bez niej aplikacja używa pliku `.data/budowa.db`. Na produkcji baza Turso (libSQL). |
| `DATABASE_AUTH_TOKEN` | Token do bazy Turso. |
| `APP_URL` | Publiczny adres aplikacji, z którego powstają linki dla klientów. |
| `BUDOWA_DEMO` | `1` pokazuje przycisk konta demo także w wersji produkcyjnej. |
| `DB_AUTO_MIGRATE` | `0` wyłącza automatyczne migracje bazy przy pierwszym połączeniu. |

## Wdrożenie

Aplikacja potrzebuje serwera z Node.js, na przykład Vercel albo własnego VPS. Plik SQLite nie przetrwa na hostingu bez stałego dysku, dlatego na produkcji potrzebna jest baza Turso i zmienne `DATABASE_URL` oraz `DATABASE_AUTH_TOKEN`. Razem z aplikacją musi trafić na serwer folder `apps/web/drizzle` z migracjami.

## Przed udostępnieniem firmom

1. Teksty prawne na stronie klienta, czyli akceptacja oferty, prawo odstąpienia i prośba o wcześniejsze rozpoczęcie prac, powinien sprawdzić prawnik.
2. Brakuje resetu hasła i potwierdzania adresu e-mail. Do tego potrzebna jest wysyłka e-maili.
3. Logowanie nie ma jeszcze limitu prób. Trzeba go dodać przed publicznym startem.
4. Program nie wysyła sam SMS-ów ani e-maili. Link do oferty wysyła się przyciskami SMS, WhatsApp albo e-mail z telefonu lub komputera.
5. Nie ma jeszcze faktur i KSeF, kont dla pracowników ani usuwania zleceń.
6. Ustaw kopie zapasowe bazy.

## Przed publikacją strony

1. Uzupełnij dane w `apps/web/src/content/site.ts`: telefon, e-mail, cenę abonamentu, czy cena jest netto czy brutto, czy opłata jest za firmę czy za użytkownika, dane firmy. Każde puste pole jest na stronie widoczne jako oznaczony chip, np. [CENA].
2. Podłącz formularz kontaktowy: wpisz adres usługi przyjmującej zgłoszenia (np. Formspree) w `contactForm.endpoint`. Dopóki pole jest puste, formularz działa w trybie demonstracyjnym i mówi o tym wprost.
3. Wpisz treść polityki prywatności w `apps/web/src/app/polityka-prywatnosci/page.tsx`.
4. Sprawdź, czy opis funkcji na stronie zgadza się z tym, co program faktycznie umie w dniu publikacji.

## Demo na stronie

Interaktywne demo (wycena malowania, plan ekipy, rozliczenie) działa w całości w przeglądarce na przykładowych danych. Logika i testy są w `apps/web/src/components/demo/model.ts` i `model.test.ts`.

## Gdzie co jest w kodzie

| Ścieżka w `apps/web/src` | Zawartość |
|---|---|
| `app/panel` | Strony panelu firmy. |
| `app/klient/[token]` | Strona zlecenia dla klienta. |
| `app/(auth)` | Logowanie i rejestracja. |
| `server/actions` | Zapis danych: formularze i przyciski. |
| `server/queries.ts` | Odczyt danych, zawsze w obrębie jednej firmy. |
| `db/schema.ts` | Tabele bazy danych. |
| `lib` | Obliczenia bez bazy: kwoty, VAT, daty, święta, NIP. |
