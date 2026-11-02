# Ekipo

Program dla firm budowlanych, remontowych, wykończeniowych i instalacyjnych: zlecenia, wyceny (także z AI ze zdjęć i opisu), kalendarz, pracownicy z godzinami i wypłatami, ekipy, podwykonawcy, koszty i kontakt z klientem.

„Ekipo” to nazwa robocza. Przed publikacją sprawdź znak towarowy i wolną domenę. Nazwę zmienia się w jednym miejscu: `apps/web/src/content/brand.ts`. Znak (libella poziomicy) jest w `apps/web/src/components/ui.tsx` i `apps/web/src/app/icon.svg`.

## Co jest w repozytorium

| Ścieżka | Zawartość |
|---|---|
| `apps/web` | Next.js 16, TypeScript i Tailwind CSS 4: strona główna, panel firmy w przeglądarce i strona zlecenia dla klienta. |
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

Na stronie logowania jest przycisk „Wejdź do konta demo”. Zakłada on konto w pakiecie Firma z przykładowymi klientami, zleceniami, dwiema ekipami, pięcioma pracownikami z godzinami i zaliczkami oraz dwoma podwykonawcami. Konto demo jest wspólne dla wszystkich i powstaje od nowa przy pierwszym wejściu do demo każdego dnia (czasu polskiego), dlatego decyzje klienta w demo (akceptacja oferty, prace dodatkowe, odbiór) zapisują się bez adresu IP i przeglądarki, a adresu `demo@ekipo.local` nie da się zarejestrować. Można też założyć własne konto pod `/rejestracja` i wybrać pakiet; link `/rejestracja?pakiet=solo` (albo `zespol`, `firma`) od razu go zaznacza. Rejestracja jest otwarta tylko lokalnie: w wersji produkcyjnej jest zamknięta (strona pokazuje informację i wejście do demo, a akcja `register` odmawia), dopóki nie ustawisz `REGISTRATION_OPEN=1`. Przed otwarciem potrzebne są polityka prywatności i regulamin. Baza danych to lokalny plik `apps/web/.data/budowa.db`, który powstaje sam przy pierwszym uruchomieniu. Żeby zacząć od zera, wystarczy go usunąć przy zatrzymanym serwerze.

Pozostałe polecenia:

| Polecenie | Co robi |
|---|---|
| `npm run build` | Wersja produkcyjna. |
| `npm start` | Uruchamia wersję produkcyjną po `build`. |
| `npm run lint` | Sprawdza kod. |
| `npm test` | Testy obliczeń: kwoty, VAT, daty i święta, rozliczenie zlecenia z robocizną i podwykonawcami, wypłaty, pakiety, NIP, wyceny AI, szablony startowe, protokół odbioru, przypomnienia, eksport listy płac, demo. |
| `npm --prefix apps/web run db:generate -- --name opis-zmiany` | Tworzy migrację bazy po zmianie `apps/web/src/db/schema.ts`. Wygenerowany SQL warto przejrzeć: drizzle-kit przy przebudowie tabeli potrafi wstawić nazwy nowych kolumn jako tekst. |

## Pakiety

| Pakiet | Dla kogo | Co dochodzi |
|---|---|---|
| Solo | Pracujesz sam. | Zlecenia, klienci, kalendarz, wyceny z katalogu i AI, strona oferty z akceptacją, prace dodatkowe, wpłaty, koszty i wynik zlecenia. |
| Zespół | Kilku pracowników na stawce godzinowej. | Pracownicy ze stawką, godziny przy zleceniach, zaliczki i wypłata na koniec miesiąca, robocizna w wyniku zlecenia. |
| Firma | Ekipy i podwykonawcy. | Ekipy, podwykonawcy z umówionymi kwotami i płatnościami, kalendarz ekip, pracowników i podwykonawców. |

Zakres pakietów jest w `apps/web/src/lib/plans.ts`. Pakiet wybiera się przy rejestracji i zmienia w ustawieniach (właściciel konta). Płatności jeszcze nie ma, więc zmiana jest darmowa i działa od razu. Po zmianie na mniejszy pakiet dane pracowników, ekip i podwykonawców zostają w bazie, tylko znikają z menu, a strony tych funkcji pokazują informację o pakiecie.

## Co umie panel

- **Pulpit:** ile jest do zebrania od klientów, oferty czekające na decyzję, kto dziś jest na budowach, wpłaty z ostatnich 6 miesięcy (wykres z widokiem tabeli), nowe zapytania i zlecenia do rozliczenia, a w pakietach z pracownikami: ile zostało do wypłaty.
- **Zlecenia:** lista ze statusami, nowe zlecenie z nowym albo istniejącym klientem, historia zmian. Usuwanie na dole przeglądu zlecenia: najpierw lista tego, co zniknie, potem potwierdzenie. Godziny pracowników zostają w wypłatach, bez zlecenia. Usuwanie jest jawne w jednej transakcji, bez polegania na ON DELETE, bo w Turso każde zapytanie idzie osobnym połączeniem.
- **Wyceny:** pozycje z katalogu stawek albo własne, VAT 8% lub 23% z podpowiedzią, zaliczka, termin ważności. Oferta trafia do klienta jako link.
- **Szablony wycen:** „Zapisz jako szablon” zapamiętuje pozycje wyceny z ilościami i cenami pod nazwą, „Wstaw szablon…” dodaje je wszystkie do innej wyceny. Zapis pod istniejącą nazwą podmienia pozycje szablonu. Lista z usuwaniem jest w katalogu stawek. Nowe konto dostaje trzy przykładowe szablony z katalogu startowego (`apps/web/src/lib/starter-data.ts`).
- **Wyceny AI:** do 6 zdjęć (zmniejszanych w przeglądarce) i opis prac. AI proponuje pozycje z ilościami i cenami, z oznaczeniem, czy cena pochodzi z katalogu, czy jest szacunkowa, plus założenia i pytania do klienta. Do wyceny trafia tylko to, co zaznaczysz.
- **Strona dla klienta:** oferta z kwotą i przyciskiem akceptacji na górze, akceptacja online z imieniem i godziną, prośba o rozpoczęcie prac przed upływem 14 dni, potwierdzanie prac dodatkowych, terminy i płatności. Działa bez logowania, przez link z losowym kluczem.
- **Prace dodatkowe:** wycena dopisywana po akceptacji oferty, klient potwierdza ją u siebie.
- **Protokół odbioru:** zakładka „Odbiór” w zleceniu. Szef wpisuje dzień odbioru, usterki z terminem poprawek i uwagi, zakres prac bierze się z oferty i potwierdzonych prac dodatkowych. Klient na swojej stronie potwierdza odbiór (imię, data, godzina, IP) albo zgłasza uwagi. Potwierdza dokładnie tę wersję, którą widział: zmiana u szefa wymaga ponownego sprawdzenia. Po potwierdzeniu zlecenie przechodzi na „Zakończone”, a protokół można wydrukować albo zapisać jako PDF (`/klient/[token]/protokol`).
- **Przypomnienia:** oferta, praca dodatkowa albo protokół bez odpowiedzi klienta od 3 dni trafia na górę karty „Czeka na klienta” na pulpicie, z przyciskami SMS, WhatsApp i e-mail. Otwierają gotową wiadomość z linkiem; program sam nic nie wysyła. Kliknięcie zapisuje przypomnienie w historii zlecenia (widzi je tylko szef), a sprawa wraca po kolejnych 3 dniach.
- **Plan i kalendarz:** terminy dla właściciela, pracowników, ekip i podwykonawców (zależnie od pakietu), kilka osób naraz, ostrzeżenie, gdy ta sama osoba ma w tym czasie inne zlecenie, polskie święta. Klient widzi tylko daty.
- **Pracownicy (Zespół, Firma):** stawka za godzinę, godziny przy zleceniach (stawka zapisana przy wpisie), zaliczki i wypłaty za miesiąc, „Wypłać resztę” jednym przyciskiem, lista płac z sumami. „Pobierz do Excela” daje plik CSV za oglądany miesiąc (`/panel/pracownicy/eksport?miesiac=RRRR-MM`): podsumowanie na pracownika, godziny dzień po dniu, zaliczki i wypłaty. Plik ma średniki, przecinek dziesiętny i UTF-8 z BOM, więc polski Excel otwiera go podwójnym kliknięciem. Tekst zaczynający się od „=”, „+”, „-” albo „@” dostaje apostrof, żeby Excel nie uruchomił go jak formuły.
- **Aplikacja dla pracownika (Zespół, Firma):** szef tworzy na stronie pracownika osobisty link i wysyła go SMS-em albo WhatsAppem. Pracownik wchodzi bez hasła (`/pracownik`), wpisuje swoje godziny z ostatnich 31 dni, widzi terminy swoje i swojej ekipy na najbliższy tydzień oraz godziny i kwotę do wypłaty. Do panelu szefa nie ma wstępu (`requireUser` przekierowuje konta pracowników). Nowy link unieważnia stary, a wyłączenie dostępu albo oznaczenie, że pracownik nie pracuje, wylogowuje go ze wszystkich telefonów.
- **Podwykonawcy (Firma):** dane firmy, prace przy zleceniach z umówioną kwotą netto i płatnościami.
- **Rozliczenie:** wpłaty klienta, koszty, robocizna z godzin, podwykonawcy (liczona większa z kwot: umówiona albo zapłacona), ile zostało do zapłaty i wynik zlecenia.
- **Katalog stawek, ekipy, klienci, dane firmy i pakiet.**

Na telefonie panel ma dolne menu. Można go dodać do ekranu głównego jak aplikację.

## Wyceny AI

Funkcja korzysta z API Anthropic (model Claude, domyślnie `claude-opus-5-5`). Włączony jest zapasowy model po stronie API (`fallbacks: "default"`): gdy filtr bezpieczeństwa modelu głównego odrzuci zapytanie, API powtarza je na modelu zalecanym przez Anthropic. Żeby włączyć wyceny AI, ustaw `ANTHROPIC_API_KEY` na serwerze.

- Bez klucza lokalnie przycisk AI pokazuje wyraźnie opisany przykład bez AI (pozycje dobrane z katalogu po słowach z opisu). Na produkcji bez klucza pokazuje tylko informację, że funkcja jest wyłączona.
- Każdy szkic to płatne zapytanie do API, rozliczane według cennika Anthropic. Zdjęcia zwiększają koszt. Inny model ustawisz zmienną `AI_QUOTE_MODEL`.
- Do Anthropic trafiają zdjęcia, opis, podstawowe dane zlecenia (tytuł, rodzaj lokalu, metraż, uwagi) i katalog stawek. Program nie zapisuje zdjęć. Trzeba to opisać w polityce prywatności i w umowie powierzenia danych.
- Sprawdzone na prawdziwym kluczu (1 listopada 2026): zdjęcie i opis dają szkic z cenami z katalogu tam, gdzie pasują, z założeniami i pytaniami do klienta, a zaznaczone pozycje trafiają do wyceny.
- Antywirus, który skanuje połączenia HTTPS (np. Norton), podpisuje je własnym certyfikatem i Node domyślnie mu nie ufa. Serwer deweloperski ufa więc certyfikatom zainstalowanym w systemie, tak jak przeglądarka (`apps/web/src/instrumentation-node.ts`). Przy `npm start` na takim komputerze ustaw zmienną `NODE_USE_SYSTEM_CA=1`. Na serwerze produkcyjnym to niepotrzebne.

Kod: `apps/web/src/server/ai.ts` (wywołanie API i obsługa błędów), `apps/web/src/lib/ai-quote.ts` (schemat odpowiedzi, instrukcja dla modelu, poprawianie cen z katalogu), `apps/web/src/server/actions/ai.ts` (sprawdzanie zdjęć i uprawnień).

## Konfiguracja

Wzór jest w `apps/web/.env.example`. Lokalnie nic nie trzeba ustawiać.

| Zmienna | Do czego |
|---|---|
| `DATABASE_URL` | Adres bazy. Bez niej aplikacja używa pliku `.data/budowa.db`. Na produkcji baza Turso (libSQL). |
| `DATABASE_AUTH_TOKEN` | Token do bazy Turso. |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | To samo pod nazwami, które ustawia integracja Turso w Vercelu. Używane, gdy nie ma `DATABASE_URL`. |
| `APP_URL` | Publiczny adres aplikacji, z którego powstają linki dla klientów. |
| `DEMO_LOGIN` | `1` pokazuje przycisk konta demo także w wersji produkcyjnej. |
| `REGISTRATION_OPEN` | `1` otwiera zakładanie kont w wersji produkcyjnej. Bez tego jest samo logowanie i demo. |
| `DB_AUTO_MIGRATE` | `0` wyłącza automatyczne migracje bazy przy pierwszym połączeniu. |
| `LOGIN_HASH_SECRET` | Opcjonalnie stały klucz do skrótów adresu e-mail i IP w tabeli nieudanych logowań (sam adres nie trafia do bazy). Bez niego każde budowanie losuje własny klucz (`next.config.ts`). Nie wpisuj tu tokenu bazy: dostawca bazy dostaje go z każdym zapytaniem. |
| `ANTHROPIC_API_KEY` | Klucz do wycen AI. |
| `AI_QUOTE_MODEL` | Opcjonalnie inny model do wycen AI. |
| `AI_DAILY_LIMIT` | Ile szkiców AI może przygotować jedna firma w ciągu doby. Domyślnie 20. |
| `AI_DAILY_LIMIT_TOTAL` | Ile szkiców AI łącznie w całym serwisie w ciągu doby. Domyślnie 100. |

## Wdrożenie

Wersja pokazowa działa na Vercelu (projekt `budowa-app`, repozytorium `Krzysiek1006/budowa-app`, gałąź `main`, folder `apps/web`). Bazę Turso założyła integracja Turso w Vercelu, która ustawia zmienne `TURSO_DATABASE_URL` i `TURSO_AUTH_TOKEN`. Serwery aplikacji muszą stać w tym samym regionie co baza, inaczej każde zapytanie do bazy leci przez ocean: region ustawia `apps/web/vercel.json` (teraz `iad1`, USA, tak jak baza). Przed wpuszczeniem prawdziwych klientów warto przenieść bazę i serwery do Europy (np. `dub1`, Irlandia) ze względu na RODO.

Aplikacja potrzebuje serwera z Node.js, na przykład Vercel albo własnego VPS. Plik SQLite nie przetrwa na hostingu bez stałego dysku, dlatego na produkcji potrzebna jest baza Turso i zmienne `DATABASE_URL` oraz `DATABASE_AUTH_TOKEN`. Razem z aplikacją musi trafić na serwer folder `apps/web/drizzle` z migracjami. Wycena AI trwa dłużej niż zwykłe zapytanie (w kodzie limit to 120 sekund), więc limit czasu funkcji na hostingu powinien to wytrzymać.

## Przed udostępnieniem firmom

1. Teksty prawne na stronie klienta, czyli akceptacja oferty, prawo odstąpienia, prośba o wcześniejsze rozpoczęcie prac i protokół odbioru, powinien sprawdzić prawnik.
2. Brakuje resetu hasła i potwierdzania adresu e-mail. Do tego potrzebna jest wysyłka e-maili.
3. Limity są podstawowe: 5 nieudanych logowań na adres e-mail (i 20 z jednego IP) w ciągu 15 minut oraz dobowe limity szkiców AI. Przy większym ruchu przyda się też ochrona przed masowym zakładaniem kont.
4. Pakiety nie mają płatności ani limitów. Ceny i warunki trzeba ustalić, zanim pojawią się w programie.
5. Program nie wysyła sam SMS-ów ani e-maili. Link do oferty wysyła się przyciskami SMS, WhatsApp albo e-mail z telefonu lub komputera.
6. Nie ma jeszcze faktur i KSeF.
7. Ustaw kopie zapasowe bazy.

## Przed publikacją strony

1. Uzupełnij dane w `apps/web/src/content/site.ts`: telefon, e-mail, ceny trzech pakietów, czy ceny są netto czy brutto, czy opłata jest za firmę czy za użytkownika, dane firmy. Puste pola kontaktu i danych firmy są na stronie widoczne jako oznaczony chip, np. [TELEFON]. Pakiet bez ceny pokazuje „Cenę podamy wkrótce”, a zdanie o netto/brutto i sposobie opłaty (z chipami, jeśli są puste) pojawia się dopiero po wpisaniu pierwszej ceny.
2. Podłącz formularz kontaktowy: wpisz adres usługi przyjmującej zgłoszenia (np. Formspree) w `contactForm.endpoint`. Dopóki pole jest puste, formularz działa w trybie demonstracyjnym i mówi o tym wprost.
3. Wpisz treść polityki prywatności w `apps/web/src/app/polityka-prywatnosci/page.tsx`, razem z informacją o wycenach AI.
4. Sprawdź, czy opis funkcji na stronie zgadza się z tym, co program faktycznie umie w dniu publikacji. Podglądy programu na stronie są rysowane w HTML na przykładowych danych (`apps/web/src/components/hero-preview.tsx` i `feature-shots.tsx`).

## Demo na stronie

Interaktywne demo (wycena malowania, plan ekipy, rozliczenie) działa w całości w przeglądarce na przykładowych danych i jest tak opisane. Logika i testy są w `apps/web/src/components/demo/model.ts` i `model.test.ts`.

## Gdzie co jest w kodzie

| Ścieżka w `apps/web/src` | Zawartość |
|---|---|
| `app/page.tsx`, `components` | Strona główna: pierwszy ekran z wyceną AI, możliwości, demo, pakiety, pytania, kontakt. |
| `app/panel` | Strony panelu firmy. |
| `app/klient/[token]` | Strona zlecenia dla klienta. |
| `app/(auth)` | Logowanie i rejestracja z wyborem pakietu. |
| `components/panel` | Wspólne elementy panelu: karty, chipy, formularze, menu, wykres. |
| `server/actions` | Zapis danych: formularze i przyciski. Funkcje spoza pakietu są blokowane także tutaj (`server/plan-guard.ts`). |
| `server/queries.ts` | Odczyt danych, zawsze w obrębie jednej firmy. |
| `server/ai.ts` | Wywołanie API do wycen AI. |
| `db/schema.ts` | Tabele bazy danych. |
| `lib` | Obliczenia bez bazy: kwoty, VAT, daty, święta, NIP, wypłaty, pakiety, wyceny AI. |
| `content/brand.ts`, `content/site.ts` | Nazwa marki i dane strony do uzupełnienia. |
