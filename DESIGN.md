# BUDOWA · DESIGN.md

Kierunek: prosto, solidnie, profesjonalnie. Strona i program mają wyglądać jak dobrze zorganizowana firma i praktyczne narzędzie pracy. Głównym obrazem jest czytelny podgląd programu, a nie zdjęcia czy ilustracje.

Źródło decyzji: brief właściciela (paleta, charakter, zakazy). Kierunek nie był porównywany z innymi stronami, bo biblioteka UXKIN nie jest podłączona.

Motyw: tylko jasny. Paleta marki jest jasna, trybu ciemnego nie ma.

Tokeny w kodzie: `apps/web/src/app/globals.css` (blok `@theme`). Strony używają nazw tokenów, nigdy surowych wartości.

## Kolor

| Token | Wartość | Rola |
|---|---|---|
| `page` | `#F5F5F2` | tło strony |
| `surface` | `#FFFFFF` | karty, okna podglądu programu, pola formularza |
| `muted` | `#ECECE7` | drugi plan: tło sekcji demo, nagłówki tabel, pasek zakładek |
| `line` | `#DCDCD5` | delikatne obramowania i linie podziału |
| `line-strong` | `#858B91` | obramowania pól i kontrolek, kontrast co najmniej 3:1 z tłem |
| `ink` | `#202428` | tekst, nagłówki, ciemne elementy |
| `ink-muted` | `#565C63` | tekst drugorzędny, 5,8:1 na `page` |
| `accent` | `#F2B705` | przyciski główne, aktywna zakładka, kluczowe wyróżnienia; zawsze z tekstem `ink` (8,6:1) |
| `accent-hover` | `#E0A800` | najechany przycisk główny |
| `accent-active` | `#CC9900` | wciśnięty przycisk główny |
| `accent-soft` | `#FCF1CC` | wyróżnione kwoty, to zlecenie w kalendarzu, pola do uzupełnienia |
| `success` / `success-soft` | `#1E6B45` / `#E5F2EA` | zaakceptowane, opłacone |
| `danger` / `danger-soft` | `#B42318` / `#FBEAE8` | błędy formularza, konflikt terminów, strata na zleceniu |

Zasady: żółty nigdy nie jest kolorem tekstu na jasnym tle (kontrast 2:1). Linki są grafitowe i podkreślone. Jeden kolor akcentu, bez gradientów.

## Typografia

Archivo, font zmienny z osiami grubości i szerokości, podzbiory `latin` i `latin-ext` (polskie znaki).

- Nagłówki: klasa `heading`, waga 700, szerokość 112,5%, odstęp liter -0,02em.
- Tekst: waga 400, szerokość 100%. Kwoty i liczby w tabelach: `tabular-nums`.
- Skala, rozmiar i interlinia w px: `xs` 13/18 · `sm` 14/20 · `base` 16/26 · `lg` 18/28 · `xl` 22/30 · `2xl` 28/36 · `3xl` 40/46 · `4xl` 56/62.
- H1: `3xl`, od `lg` `4xl`. H2: `2xl`, od `md` `3xl`. H3: `xl`. Akapit najwyżej ok. 65 znaków.
- Polska typografia: po jednoliterowych wyrazach (a, i, o, u, w, z) twarda spacja, żeby nie zostawały na końcu wiersza. W kodzie robi to funkcja `pl()` z `components/ui.tsx`.

## Odstępy i układ

- Skala 4 px (domyślna Tailwind).
- Sekcje: 64 px w pionie na telefonie, 96 px od `md`.
- Kontener `max-w-page`: 1200 px, marginesy 16 / 24 / 32 px.
- Nagłówki sekcji wyrównane do lewej. Siatki dwu- i trzykolumnowe, bez centrowania wszystkiego.

## Kształt i głębia

- Promienie: `sm` 4 px (chipy), `md` 6 px (przyciski, pola), `lg` 10 px (karty, okna).
- Jeden cień, `shadow-window`, tylko dla okien podglądu programu. Karty mają obramowanie `line`, bez cienia.

## Komponenty

- **Przycisk główny:** tło `accent`, tekst `ink`, waga 600, wysokość 48 px (44 px w małym rozmiarze), promień `md`. Najechany `accent-hover`, wciśnięty `accent-active`, wyłączony: tło `muted`, tekst `ink-muted`.
- **Przycisk drugorzędny:** tło `surface`, obramowanie `line-strong`, tekst `ink`; najechany tło `muted`.
- **Przycisk cichy:** bez tła, podkreślenie po najechaniu.
- **Fokus:** obrys 2 px `ink` z odstępem 2 px, widoczny na każdym elemencie.
- **Link:** `ink`, podkreślony, odstęp podkreślenia 3 px.
- **Pole:** tło `surface`, obramowanie `line-strong`, wysokość 44 px, etykieta nad polem (`sm`, 500), błąd pod polem w `danger`, powiązany przez `aria-describedby`.
- **Karta:** `surface`, obramowanie `line`, promień `lg`, wypełnienie 24 px.
- **Nawigacja:** przyklejony pasek 64 px, tło `page`, dolna linia `line`; na telefonie przycisk „Menu” rozwija listę pod paskiem.
- **Stopka:** linia u góry, tekst `ink-muted`.
- **Pole do uzupełnienia:** chip z przerywaną ramką `line-strong` na tle `accent-soft`, tekst w nawiasach kwadratowych, np. [CENA]. Wartości uzupełnia się w `apps/web/src/content/site.ts`.
- **Status w programie:** chip `muted` (zaplanowane), `ink` (w realizacji), `accent-soft` (do rozliczenia), `success-soft` (zaakceptowane).

## Obrazy, ikony i ruch

- Ikony: Lucide, obrys 1,75 px, 20 px w treści, 16 px w interfejsie.
- Bez zdjęć stockowych i ilustracji. Podglądy programu są rysowane w HTML na przykładowych danych i tak opisane.
- Ruch: tylko krótkie przejścia (do 200 ms) i podświetlenie zmienionej kwoty. Przy `prefers-reduced-motion` animacje i płynne przewijanie są wyłączone.
