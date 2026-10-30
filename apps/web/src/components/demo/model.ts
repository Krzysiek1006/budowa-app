/**
 * Logika demo „Malowanie mieszkania”: wycena, plan pracy i rozliczenie.
 * Czysty TypeScript bez zależności, testowany w model.test.ts (node --test).
 * Kwoty liczone w groszach, żeby uniknąć błędów zaokrągleń.
 */

// ---------- Stałe przykładu ----------

export const VAT_RATE = 0.08;
/** Ile m² malowania (2 warstwy) robi jedna osoba dziennie, razem z przygotowaniem. */
export const OUTPUT_M2_PER_PERSON_DAY = 28;
/** Koszt dniówki jednej osoby w przykładzie, w złotych. */
export const DAY_RATE_PER_PERSON = 350;
/** Ile dni roboczych (pon.–pt.) pokazuje kalendarz: dwa tygodnie. */
export const VISIBLE_DAYS = 10;
/** Ile dni roboczych liczymy do przodu przy wyznaczaniu końca prac. */
export const CALENDAR_DAYS = 40;

export const FIELD_LIMITS = {
  wallsArea: 2000,
  ceilingsArea: 2000,
  wallsRate: 1000,
  ceilingsRate: 1000,
  protectionPrice: 100000,
  deposit: 1000000,
  costAmount: 1000000,
} as const;

export type FieldId = "wallsArea" | "wallsRate" | "ceilingsArea" | "ceilingsRate" | "protectionPrice";

export type TeamId = "ekipa-1" | "ekipa-2" | "kamil";

export interface Team {
  id: TeamId;
  name: string;
  members: string[];
}

export const TEAMS: Team[] = [
  { id: "ekipa-1", name: "Ekipa 1", members: ["Marek", "Tomasz"] },
  { id: "ekipa-2", name: "Ekipa 2", members: ["Oleh", "Paweł", "Wiktor"] },
  { id: "kamil", name: "Kamil", members: ["Kamil"] },
];

export interface Booking {
  teamId: TeamId;
  /** Indeks dnia roboczego w kalendarzu (0 = poniedziałek pierwszego tygodnia). */
  day: number;
  title: string;
  /** Krótka nazwa do kalendarza. */
  short: string;
  place: string;
}

function booked(teamId: TeamId, days: number[], title: string, short: string, place: string): Booking[] {
  return days.map((day) => ({ teamId, day, title, short, place }));
}

/** Inne zlecenia przykładowych ekip w najbliższych dwóch tygodniach. */
export const BOOKINGS: Booking[] = [
  ...booked("ekipa-1", [0, 1], "Gładzie", "Gładzie", "ul. Leśna 3"),
  ...booked("ekipa-1", [6, 7], "Malowanie klatki", "Klatka", "ul. Długa 20"),
  ...booked("ekipa-2", [0, 1, 2, 3, 4], "Łazienka: płytki", "Łazienka", "ul. Polna 12"),
  ...booked("kamil", [1], "Malowanie pokoju", "Pokój", "ul. Ogrodowa 9"),
  ...booked("kamil", [5, 6], "Malowanie biura", "Biuro", "Rynek 5"),
];

export const JOB = {
  title: "Malowanie mieszkania",
  client: "Anna Nowak",
  place: "ul. Klonowa 7/12",
  short: "Klonowa 7",
  flatArea: 62,
  offerNumber: "27",
};

// ---------- Stan ----------

export type OfferStatus = "draft" | "sent" | "accepted";

export interface CostItem {
  id: string;
  name: string;
  amountCents: number;
}

export interface DemoState {
  fields: Record<FieldId, string>;
  teamId: TeamId;
  startDay: number;
  deposit: string;
  costs: CostItem[];
  offerStatus: OfferStatus;
  /** Wycena zmieniła się po symulowanym wysłaniu, więc oferta wróciła do szkicu. */
  offerReset: boolean;
  nextCostId: number;
}

export const INITIAL_STATE: DemoState = {
  fields: {
    wallsArea: "148",
    wallsRate: "24",
    ceilingsArea: "56",
    ceilingsRate: "28",
    protectionPrice: "350",
  },
  teamId: "ekipa-1",
  startDay: 2,
  deposit: "1500",
  costs: [
    { id: "c1", name: "Farba ścienna i sufitowa, 45 l", amountCents: 128000 },
    { id: "c2", name: "Grunt, taśmy, folia", amountCents: 23000 },
  ],
  offerStatus: "draft",
  offerReset: false,
  nextCostId: 3,
};

export type DemoAction =
  | { type: "setField"; field: FieldId; value: string }
  | { type: "setTeam"; teamId: TeamId }
  | { type: "setStartDay"; day: number }
  | { type: "schedule"; teamId: TeamId; day: number }
  | { type: "setDeposit"; value: string }
  | { type: "addCost"; name: string; amountCents: number }
  | { type: "removeCost"; id: string }
  | { type: "sendOffer" }
  | { type: "acceptOffer" }
  | { type: "reset" };

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "setField": {
      const changed = state.fields[action.field] !== action.value;
      const wasShared = state.offerStatus !== "draft";
      return {
        ...state,
        fields: { ...state.fields, [action.field]: action.value },
        offerStatus: changed ? "draft" : state.offerStatus,
        offerReset: changed ? wasShared || state.offerReset : state.offerReset,
      };
    }
    case "setTeam":
      return { ...state, teamId: action.teamId };
    case "setStartDay":
      return { ...state, startDay: clampDay(action.day) };
    case "schedule":
      return { ...state, teamId: action.teamId, startDay: clampDay(action.day) };
    case "setDeposit":
      return { ...state, deposit: action.value };
    case "addCost": {
      const name = action.name.trim() || "Inny koszt";
      return {
        ...state,
        costs: [...state.costs, { id: `c${state.nextCostId}`, name, amountCents: action.amountCents }],
        nextCostId: state.nextCostId + 1,
      };
    }
    case "removeCost":
      return { ...state, costs: state.costs.filter((cost) => cost.id !== action.id) };
    case "sendOffer":
      return { ...state, offerStatus: "sent", offerReset: false };
    case "acceptOffer":
      return state.offerStatus === "sent" ? { ...state, offerStatus: "accepted" } : state;
    case "reset":
      return INITIAL_STATE;
  }
}

function clampDay(day: number) {
  return Math.min(Math.max(Math.round(day), 0), VISIBLE_DAYS - 1);
}

// ---------- Liczby i kwoty ----------

/** Zamienia wpis użytkownika („1 500”, „24,5”) na liczbę. Zwraca null, gdy to nie liczba. */
export function parseAmount(raw: string): number | null {
  const normalized = raw.replace(/[\s ]/g, "").replace(",", ".");
  if (normalized === "" || !/^\d+(\.\d{0,2})?$/.test(normalized)) return null;
  return Number(normalized);
}

/** Komunikat błędu dla pola liczbowego albo null, gdy wartość jest poprawna. */
export function amountError(raw: string, max: number): string | null {
  if (raw.trim() === "") return "Wpisz liczbę.";
  const value = parseAmount(raw);
  if (value === null) return "Wpisz liczbę, np. 24 albo 24,50.";
  if (value > max) return `Najwyżej ${formatNumber(max)}.`;
  return null;
}

/** Wartość pola do obliczeń: poprawna liczba w zakresie albo 0. */
export function fieldValue(raw: string, max: number): number {
  const value = parseAmount(raw);
  return value === null || value > max ? 0 : value;
}

const NBSP = " ";

function groupThousands(digits: string) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 590760 → „5 907,60 zł” (spacje niełamliwe). */
export function formatPLN(cents: number): string {
  const rounded = Math.round(cents);
  const sign = rounded < 0 ? "−" : "";
  const abs = Math.abs(rounded);
  const zloty = Math.floor(abs / 100);
  const grosze = String(abs % 100).padStart(2, "0");
  return `${sign}${groupThousands(String(zloty))},${grosze}${NBSP}zł`;
}

/** 2000 → „2 000”, 24.5 → „24,5”. */
export function formatNumber(value: number): string {
  const [whole, fraction] = String(Math.round(value * 100) / 100).split(".");
  return fraction ? `${groupThousands(whole)},${fraction}` : groupThousands(whole);
}

export function toCents(value: number) {
  return Math.round(value * 100);
}

// ---------- Kalendarz ----------

export interface CalendarDay {
  index: number;
  /** null, dopóki przeglądarka nie poda dzisiejszej daty (prerender po stronie serwera). */
  date: Date | null;
  holiday: string | null;
}

function atNoon(year: number, month: number, day: number) {
  return new Date(year, month, day, 12, 0, 0, 0);
}

export function addDays(date: Date, days: number) {
  return atNoon(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Najbliższy poniedziałek po dniu `today` (w poniedziałek: za tydzień). */
export function nextMonday(today: Date) {
  const day = today.getDay(); // 0 = niedziela
  const offset = (8 - day) % 7 || 7;
  return addDays(atNoon(today.getFullYear(), today.getMonth(), today.getDate()), offset);
}

/** Wielkanoc według algorytmu gregoriańskiego (Meeusa/Jonesa/Butchera). */
export function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return atNoon(year, month - 1, day);
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Nazwa polskiego święta ustawowo wolnego od pracy albo null. */
export function polishHoliday(date: Date): string | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const fixed: Record<string, string> = {
    "1-1": "Nowy Rok",
    "1-6": "Trzech Króli",
    "5-1": "Święto Pracy",
    "5-3": "Święto Konstytucji 3 Maja",
    "8-15": "Wniebowzięcie NMP",
    "11-1": "Wszystkich Świętych",
    "11-11": "Święto Niepodległości",
    "12-25": "Boże Narodzenie",
    "12-26": "Drugi dzień Świąt",
  };
  const name = fixed[`${month}-${day}`];
  if (name) return name;
  if (month === 12 && day === 24 && date.getFullYear() >= 2025) return "Wigilia";
  const easter = easterSunday(date.getFullYear());
  if (sameDay(date, addDays(easter, 1))) return "Poniedziałek Wielkanocny";
  if (sameDay(date, addDays(easter, 60))) return "Boże Ciało";
  return null;
}

/** Dni robocze pon.–pt. od poniedziałku `baseMonday`. Święta są oznaczone i nie liczą się do pracy. */
export function buildCalendar(baseMonday: Date | null, count = CALENDAR_DAYS): CalendarDay[] {
  return Array.from({ length: count }, (_, index) => {
    if (!baseMonday) return { index, date: null, holiday: null };
    const date = addDays(baseMonday, Math.floor(index / 5) * 7 + (index % 5));
    return { index, date, holiday: polishHoliday(date) };
  });
}

const WEEKDAY_SHORT = ["niedz.", "pon.", "wt.", "śr.", "czw.", "pt.", "sob."];
const WEEKDAY_LONG = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
const WEEKDAY_BY_SLOT = ["pon.", "wt.", "śr.", "czw.", "pt."];
const WEEKDAY_GENITIVE = ["niedzieli", "poniedziałku", "wtorku", "środy", "czwartku", "piątku", "soboty"];
const WEEKDAY_GENITIVE_BY_SLOT = ["poniedziałku", "wtorku", "środy", "czwartku", "piątku"];
const WEEKDAY_LONG_BY_SLOT = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek"];
const MONTH_GENITIVE = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

/** „śr.” (bez daty) */
export function weekdayShort(day: CalendarDay) {
  return day.date ? WEEKDAY_SHORT[day.date.getDay()] : WEEKDAY_BY_SLOT[day.index % 5];
}

/** „4.11” albo pusty tekst, gdy data nie jest jeszcze znana. */
export function dayMonth(day: CalendarDay) {
  return day.date ? `${day.date.getDate()}.${String(day.date.getMonth() + 1).padStart(2, "0")}` : "";
}

/** „śr. 4.11” albo „śr.” */
export function formatDayShort(day: CalendarDay) {
  const dm = dayMonth(day);
  return dm ? `${weekdayShort(day)} ${dm}` : weekdayShort(day);
}

/** „środa 4 listopada” albo „środa”. */
export function formatDayLong(day: CalendarDay) {
  if (!day.date) return WEEKDAY_LONG_BY_SLOT[day.index % 5];
  return `${WEEKDAY_LONG[day.date.getDay()]} ${day.date.getDate()} ${MONTH_GENITIVE[day.date.getMonth()]}`;
}

/** „środy 4 listopada” albo „środy”, do zdań typu „od środy 4 listopada”. */
export function formatDayGenitive(day: CalendarDay) {
  if (!day.date) return WEEKDAY_GENITIVE_BY_SLOT[day.index % 5];
  return `${WEEKDAY_GENITIVE[day.date.getDay()]} ${day.date.getDate()} ${MONTH_GENITIVE[day.date.getMonth()]}`;
}

/** „30 października 2026” */
export function formatDateLong(date: Date) {
  return `${date.getDate()} ${MONTH_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

// ---------- Plan pracy ----------

export function teamById(teamId: TeamId): Team {
  return TEAMS.find((team) => team.id === teamId) ?? TEAMS[0];
}

/** Liczba dni roboczych potrzebnych ekipie na dany metraż. */
export function durationDays(totalAreaM2: number, teamSize: number) {
  if (totalAreaM2 <= 0) return 1;
  return Math.max(1, Math.ceil(totalAreaM2 / (OUTPUT_M2_PER_PERSON_DAY * teamSize) - 1e-9));
}

/** Indeksy dni, w które ekipa pracuje przy zleceniu (święta są pomijane). */
export function jobDays(startDay: number, duration: number, calendar: CalendarDay[]) {
  const days: number[] = [];
  for (let index = startDay; days.length < duration && index < calendar.length; index++) {
    if (!calendar[index]?.holiday) days.push(index);
  }
  return days;
}

/** Inne zlecenia ekipy w dniach tego zlecenia. */
export function conflictsFor(teamId: TeamId, days: number[]) {
  return BOOKINGS.filter((booking) => booking.teamId === teamId && days.includes(booking.day));
}

/** Pierwszy dzień w widocznych dwóch tygodniach, od którego ekipa ma wolne na całe zlecenie. */
export function firstFreeStart(teamId: TeamId, duration: number, calendar: CalendarDay[]): number | null {
  for (let start = 0; start < VISIBLE_DAYS; start++) {
    if (calendar[start]?.holiday) continue;
    const days = jobDays(start, duration, calendar);
    if (days.length === duration && conflictsFor(teamId, days).length === 0) return start;
  }
  return null;
}

/** Zlecenia ekipy na dany dzień (święto ma pierwszeństwo). */
export function bookingFor(teamId: TeamId, day: number, calendar: CalendarDay[]) {
  if (calendar[day]?.holiday) return null;
  return BOOKINGS.find((booking) => booking.teamId === teamId && booking.day === day) ?? null;
}

// ---------- Wszystko, co wynika ze stanu ----------

export interface QuoteLineResult {
  id: "walls" | "ceilings" | "protection";
  name: string;
  unit: "m2" | "lump";
  quantity: number;
  rate: number;
  valueCents: number;
}

export interface Derived {
  lines: QuoteLineResult[];
  totalAreaM2: number;
  netCents: number;
  vatCents: number;
  grossCents: number;
  team: Team;
  duration: number;
  days: number[];
  startDay: CalendarDay;
  endDay: CalendarDay | null;
  conflicts: Booking[];
  holidaysInRange: CalendarDay[];
  laborCents: number;
  materialsCents: number;
  costsCents: number;
  marginCents: number;
  depositCents: number;
  remainingCents: number;
  paidShare: number;
}

export function derive(state: DemoState, calendar: CalendarDay[]): Derived {
  const f = state.fields;
  const wallsArea = fieldValue(f.wallsArea, FIELD_LIMITS.wallsArea);
  const wallsRate = fieldValue(f.wallsRate, FIELD_LIMITS.wallsRate);
  const ceilingsArea = fieldValue(f.ceilingsArea, FIELD_LIMITS.ceilingsArea);
  const ceilingsRate = fieldValue(f.ceilingsRate, FIELD_LIMITS.ceilingsRate);
  const protection = fieldValue(f.protectionPrice, FIELD_LIMITS.protectionPrice);

  const lines: QuoteLineResult[] = [
    {
      id: "walls",
      name: "Malowanie ścian, 2 warstwy",
      unit: "m2",
      quantity: wallsArea,
      rate: wallsRate,
      valueCents: toCents(wallsArea * wallsRate),
    },
    {
      id: "ceilings",
      name: "Malowanie sufitów, 2 warstwy",
      unit: "m2",
      quantity: ceilingsArea,
      rate: ceilingsRate,
      valueCents: toCents(ceilingsArea * ceilingsRate),
    },
    {
      id: "protection",
      name: "Zabezpieczenie podłóg i mebli, sprzątanie",
      unit: "lump",
      quantity: 1,
      rate: protection,
      valueCents: toCents(protection),
    },
  ];

  const netCents = lines.reduce((sum, line) => sum + line.valueCents, 0);
  const vatCents = Math.round(netCents * VAT_RATE);
  const grossCents = netCents + vatCents;

  const totalAreaM2 = wallsArea + ceilingsArea;
  const team = teamById(state.teamId);
  const duration = durationDays(totalAreaM2, team.members.length);
  const days = jobDays(state.startDay, duration, calendar);
  const lastDay = days.length ? days[days.length - 1] : null;
  const holidaysInRange =
    lastDay === null ? [] : calendar.slice(state.startDay, lastDay + 1).filter((day) => day.holiday !== null);

  const laborCents = duration * team.members.length * DAY_RATE_PER_PERSON * 100;
  const materialsCents = state.costs.reduce((sum, cost) => sum + cost.amountCents, 0);
  const costsCents = laborCents + materialsCents;

  const depositCents = toCents(fieldValue(state.deposit, FIELD_LIMITS.deposit));

  return {
    lines,
    totalAreaM2,
    netCents,
    vatCents,
    grossCents,
    team,
    duration,
    days,
    startDay: calendar[state.startDay],
    endDay: lastDay === null ? null : calendar[lastDay],
    conflicts: conflictsFor(state.teamId, days),
    holidaysInRange,
    laborCents,
    materialsCents,
    costsCents,
    marginCents: netCents - costsCents,
    depositCents,
    remainingCents: grossCents - depositCents,
    paidShare: grossCents > 0 ? Math.min(1, depositCents / grossCents) : 0,
  };
}

/** „4 dni robocze”, „1 dzień roboczy”, „5 dni roboczych” */
export function workingDaysLabel(count: number) {
  if (count === 1) return "1 dzień roboczy";
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  const few = lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14);
  return `${count} ${few ? "dni robocze" : "dni roboczych"}`;
}

/** „2 os.” */
export function peopleLabel(count: number) {
  return `${count} os.`;
}
