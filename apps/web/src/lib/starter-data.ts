/** Startowy katalog stawek i szablony wycen dla nowej firmy. Wszystko przykładowe, do zmiany przez firmę. */
import type { Unit } from "./labels.ts";

/** Przykładowe stawki netto do katalogu. */
export const STARTER_PRICE_LIST: { name: string; unit: Unit; priceCents: number }[] = [
  { name: "Malowanie ścian, 2 warstwy", unit: "m2", priceCents: 2400 },
  { name: "Malowanie sufitów, 2 warstwy", unit: "m2", priceCents: 2800 },
  { name: "Gruntowanie", unit: "m2", priceCents: 400 },
  { name: "Gładź gipsowa na ścianach", unit: "m2", priceCents: 4500 },
  { name: "Szpachlowanie ubytków", unit: "m2", priceCents: 1200 },
  { name: "Układanie płytek ściennych", unit: "m2", priceCents: 13000 },
  { name: "Układanie płytek podłogowych", unit: "m2", priceCents: 12000 },
  { name: "Fugowanie", unit: "m2", priceCents: 1500 },
  { name: "Panele podłogowe z montażem", unit: "m2", priceCents: 3500 },
  { name: "Montaż listew przypodłogowych", unit: "mb", priceCents: 1800 },
  { name: "Zabezpieczenie podłóg i mebli, sprzątanie", unit: "ryczalt", priceCents: 35000 },
  { name: "Wywóz gruzu", unit: "kpl", priceCents: 45000 },
  { name: "Montaż klimatyzatora split", unit: "szt", priceCents: 120000 },
  { name: "Czyszczenie kostki brukowej", unit: "m2", priceCents: 900 },
];

/** Przykładowe szablony: pozycje z katalogu startowego z typowymi ilościami. */
const STARTER_TEMPLATES: { name: string; lines: { name: string; quantity: number }[] }[] = [
  {
    name: "Malowanie mieszkania ok. 50 m² (przykład)",
    lines: [
      { name: "Zabezpieczenie podłóg i mebli, sprzątanie", quantity: 1 },
      { name: "Szpachlowanie ubytków", quantity: 10 },
      { name: "Gruntowanie", quantity: 175 },
      { name: "Malowanie ścian, 2 warstwy", quantity: 125 },
      { name: "Malowanie sufitów, 2 warstwy", quantity: 50 },
    ],
  },
  {
    name: "Łazienka: płytki ok. 5 m² (przykład)",
    lines: [
      { name: "Gruntowanie", quantity: 25 },
      { name: "Układanie płytek ściennych", quantity: 20 },
      { name: "Układanie płytek podłogowych", quantity: 5 },
      { name: "Fugowanie", quantity: 25 },
      { name: "Wywóz gruzu", quantity: 1 },
    ],
  },
  {
    name: "Czyszczenie kostki 100 m² (przykład)",
    lines: [{ name: "Czyszczenie kostki brukowej", quantity: 100 }],
  },
];

/** Szablony startowe z jednostką i ceną wziętą z katalogu startowego, w postaci do zapisu w bazie. */
export function starterTemplates() {
  const items = new Map(STARTER_PRICE_LIST.map((item) => [item.name, item]));
  return STARTER_TEMPLATES.map((template) => ({
    name: template.name,
    lines: template.lines.map((line) => {
      const item = items.get(line.name);
      if (!item) throw new Error(`Szablon „${template.name}”: brak pozycji „${line.name}” w katalogu startowym.`);
      return { name: item.name, unit: item.unit, quantityMilli: Math.round(line.quantity * 1000), unitPriceCents: item.priceCents };
    }),
  }));
}
