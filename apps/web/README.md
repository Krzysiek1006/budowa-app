# apps/web

Landing page BUDOWA w Next.js 16 (App Router, Turbopack), TypeScript i Tailwind CSS 4. Docelowo w tym samym projekcie powstanie aplikacja w przeglądarce.

Opis całego repozytorium, uruchamianie i lista rzeczy do uzupełnienia przed publikacją: `../../README.md`.

| Ścieżka | Co zawiera |
|---|---|
| `src/content/site.ts` | Dane do uzupełnienia: telefon, e-mail, cena, dane firmy, adres formularza. |
| `src/app/globals.css` | Tokeny z `DESIGN.md`: kolory, typografia, promienie, cień. |
| `src/app/page.tsx` | Kolejność sekcji strony. |
| `src/components/` | Sekcje strony i elementy wspólne (`ui.tsx`). |
| `src/components/demo/` | Interaktywne demo. `model.ts` liczy wycenę, termin i rozliczenie, `model.test.ts` to testy. |

Polecenia (w tym folderze): `npm run dev`, `npm run build`, `npm run lint`, `npm test`.
