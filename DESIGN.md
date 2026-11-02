# Ekipo · DESIGN.md

Kierunek: narzędzie do pracy dla firm wykończeniowych, budowlanych i instalacyjnych. Jasne, spokojne tło jak tynk i beton, grafitowy tekst i jeden kolor odblaskowy jak kamizelka na budowie. Głównym obrazem są prawdziwe ekrany programu na przykładowych danych, a nie zdjęcia czy ilustracje.

Znak: libella poziomicy na grafitowym kafelku, pęcherzyk między kreskami, czyli „na poziomie”: robota zrobiona porządnie. Komponenty `LogoMark` i `Wordmark` w `apps/web/src/components/ui.tsx`, ikona strony w `apps/web/src/app/icon.svg`. Nazwa marki jest w jednym miejscu: `apps/web/src/content/brand.ts`.

Źródło decyzji: brief właściciela (praktycznie, czytelnie, bez ozdobników) i prośba o nowocześniejszy wygląd. Kierunek nie był porównywany z innymi stronami, bo biblioteka UXKIN nie jest podłączona.

Motyw: tylko jasny.

Tokeny w kodzie: `apps/web/src/app/globals.css` (blok `@theme`). Strony używają nazw tokenów, nigdy surowych wartości. Wyjątek: rysunki SVG w podglądach (zdjęcia w wycenie AI) mają własne odcienie szarości.

## Kolor

| Token | Wartość | Rola |
|---|---|---|
| `page` | `#EEF1F4` | tło strony i panelu |
| `surface` | `#FFFFFF` | karty, arkusz treści w panelu, okna podglądów, pola formularza |
| `muted` | `#E6EAEE` | drugi plan: tło sekcji demo, nagłówki tabel, szkielety ładowania |
| `line` | `#DFE4EA` | delikatne obramowania i linie podziału |
| `line-strong` | `#8A94A1` | obramowania pól i kontrolek, kontrast co najmniej 3:1 z tłem |
| `ink` | `#172031` | tekst, nagłówki, przycisk główny, ciemne bloki (kwota oferty, kafel logo) |
| `ink-soft` | `#2A3650` | najechany przycisk główny |
| `ink-muted` | `#586374` | tekst drugorzędny |
| `accent` | `#D4F04C` | kolor odblaskowy: najważniejsza akcja na ekranie, kwota do zebrania, odznaki. Tylko jako wypełnienie, zawsze z tekstem `ink` |
| `accent-hover` / `accent-active` | `#C6E43B` / `#B5D22E` | najechany i wciśnięty przycisk odblaskowy |
| `accent-soft` | `#F2FAD6` | pola do uzupełnienia, roboty w kalendarzu, podświetlenie zmienionej kwoty |
| `success` / `success-soft` | `#15724A` / `#E2F3EA` | zaakceptowane, opłacone, cena z katalogu |
| `warning` / `warning-soft` | `#8F5300` / `#FDF1D8` | oferta u klienta, cena szacunkowa, święto |
| `info` / `info-soft` | `#1F55C9` / `#E7EEFD` | zaakceptowane zlecenie, podwykonawca, pytania do klienta |
| `danger` / `danger-soft` | `#C2321F` / `#FCEBE7` | błędy, konflikt terminów, strata na zleceniu |
| `chart-rest` | `#A3ADB9` | wcześniejsze miesiące na wykresie wpłat (bieżący jest w `ink`) |

Zasady: odblaskowy nigdy nie jest kolorem tekstu na jasnym tle. Linki są grafitowe i podkreślone. Bez gradientów. Status zawsze ma też słowo, nie tylko kolor.

## Typografia

Barlow (tekst, 400–700) i Barlow Semi Condensed (nagłówki i duże liczby, 500–700), podzbiory `latin` i `latin-ext`. Węższa odmiana przypomina oznakowanie na budowie i mieści długie polskie słowa w nagłówkach.

- `heading`: Barlow Semi Condensed 600, odstęp liter -0,01em. Nagłówki stron, sekcji i kart.
- `figure`: to samo dla dużych kwot i wskaźników. Cyfry proporcjonalne; równe szerokości (`tabular-nums`) tylko w kolumnach tabel i listach kwot.
- `wordmark`: Barlow Semi Condensed 700, odstęp liter -0,03em, małe litery.
- Skala, rozmiar i interlinia w px: `xs` 13/18 · `sm` 14/20 · `base` 16/24 · `lg` 18/26 · `xl` 22/28 · `2xl` 28/34 · `3xl` 36/40 · `4xl` 48/50 · `5xl` 64/64.
- H1 strony głównej: 42 px na telefonie, `5xl` od `sm`. H2 sekcji: `3xl`, od `md` `4xl`. Nagłówek strony w panelu: 28 px, od `sm` `3xl`.
- Polska typografia: po jednoliterowych wyrazach (a, i, o, u, w, z) twarda spacja. W kodzie robi to funkcja `pl()` z `components/ui.tsx`.
- Bez napisów wersalikami nad nagłówkami i bez kropek środkowych w opisach: kolejne informacje rozdziela przecinek albo osobny element.

## Odstępy i układ

- Skala 4 px (domyślna Tailwind).
- Strona główna: sekcje 64 px w pionie na telefonie, 96 px od `md`. Kontener `max-w-page` 1200 px, marginesy 16 / 24 / 32 px.
- Możliwości: naprzemienne wiersze tekst i fragment programu, na telefonie tekst nad obrazem.
- Panel: na komputerze boczne menu na tle `page` i biały arkusz treści (`rounded-xl`, `shadow-sheet`); na telefonie górny pasek i dolne menu z pięcioma pozycjami.
- Nagłówki wyrównane do lewej.

## Kształt i głębia

- Promienie: `xs` 4 px (pola wyboru), `sm` 6 px (bloki w kalendarzu), `md` 10 px (przyciski, pola), `lg` 14 px (karty), `xl` 20 px (okna podglądów, arkusz panelu), `full` (chipy, awatary).
- Cienie: `sheet` (arkusz panelu, kafle), `pop` (powiadomienia nad podglądem), `window` (okna podglądów programu). Karty w panelu mają obramowanie `line` bez cienia.

## Komponenty

- **Przycisk główny:** tło `ink`, tekst biały, waga 600, wysokość 44 px (48 px duży, 36 px mały), promień `md`.
- **Przycisk odblaskowy:** tło `accent`, tekst `ink`. Jedna najważniejsza akcja na ekranie: „Nowe zlecenie”, „Załóż konto”, „Przygotuj z AI”, „Przejdź do akceptacji”.
- **Przycisk drugorzędny:** tło `surface`, obramowanie `line-strong` 60%, tekst `ink`.
- **Przycisk cichy:** bez tła, podkreślenie po najechaniu.
- **Fokus:** obrys 2 px `ink` z odstępem 2 px na każdym elemencie.
- **Pole:** tło `surface`, obramowanie `line-strong`, wysokość 44 px, etykieta nad polem, błąd pod polem w `danger`, powiązany przez `aria-describedby`.
- **Karta:** `surface`, obramowanie `line`, promień `lg`, tytuł `heading` 18 px.
- **Chip statusu:** kropka i słowo na miękkim tle: nowe `muted`, oferta wysłana `warning`, zaakceptowane `info`, w realizacji `accent`, zakończone `success`, rozliczone i anulowane `muted`.
- **Kafel liczby:** etykieta `sm`, wartość `figure` 28 px; najważniejszy kafel na odblaskowym tle.
- **Awatar:** inicjały na miękkim tle, kolor stały dla tej samej osoby.
- **Pole do uzupełnienia:** chip z przerywaną ramką `line-strong` na tle `accent-soft`, tekst w nawiasach kwadratowych, np. [TELEFON]. Wartości uzupełnia się w `apps/web/src/content/site.ts`.
- **Demo i przykłady:** każdy podgląd na stronie głównej ma podpis, że to przykładowe dane; demo ma wyraźną etykietę „Demo na przykładowych danych”.

## Wykres

Wpłaty z 6 miesięcy na pulpicie: słupki do 24 px szerokości z zaokrągloną górą 4 px, bieżący miesiąc w `ink`, poprzednie w `chart-rest`, siatka w `line`. Podpowiedź po najechaniu i fokusie, wartość podpisana tylko przy bieżącym miesiącu, tabela z danymi pod przyciskiem „Pokaż jako tabelę”.

## Obrazy, ikony i ruch

- Ikony: Lucide, obrys 1,75 px, 20 px w treści, 16 px w interfejsie.
- Bez zdjęć stockowych. Podglądy programu są rysowane w HTML na przykładowych danych i tak opisane; dla czytników ekranu każdy podgląd to jeden obrazek z opisem.
- Ruch: jedna sekwencja na pierwszym ekranie (pozycje szkicu AI pojawiają się po kolei), krótkie przejścia do 200 ms i podświetlenie zmienionej kwoty. Przy `prefers-reduced-motion` animacje i płynne przewijanie są wyłączone.
