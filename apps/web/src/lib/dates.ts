/**
 * Daty w programie jako tekst ISO „RRRR-MM-DD” (bez stref czasowych).
 * Bez zależności, testowane w dates.test.ts.
 */

export type ISODate = string;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function toISO(date: Date): ISODate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Data ISO jako obiekt Date w południe czasu lokalnego (odporne na zmianę czasu). */
export function fromISO(iso: ISODate): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function isISODate(value: string): value is ISODate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = fromISO(value);
  return toISO(date) === value;
}

export function addDays(iso: ISODate, days: number): ISODate {
  const date = fromISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

/** Poniedziałek tygodnia, w którym jest dana data. */
export function mondayOf(iso: ISODate): ISODate {
  const day = fromISO(iso).getDay(); // 0 = niedziela
  return addDays(iso, day === 0 ? -6 : 1 - day);
}

export function daysBetween(start: ISODate, end: ISODate): number {
  return Math.round((fromISO(end).getTime() - fromISO(start).getTime()) / 86_400_000);
}

/** Kolejne daty od start do end włącznie. */
export function eachDay(start: ISODate, end: ISODate): ISODate[] {
  const days: ISODate[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

export function isWeekend(iso: ISODate): boolean {
  const day = fromISO(iso).getDay();
  return day === 0 || day === 6;
}

/** Czy dwa przedziały dat (włącznie) mają wspólny dzień. */
export function rangesOverlap(aStart: ISODate, aEnd: ISODate, bStart: ISODate, bEnd: ISODate): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

// ---------- Święta ----------

/** Wielkanoc według algorytmu gregoriańskiego (Meeusa/Jonesa/Butchera). */
export function easterSunday(year: number): ISODate {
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
  return `${year}-${pad(month)}-${pad(day)}`;
}

const FIXED_HOLIDAYS: Record<string, string> = {
  "01-01": "Nowy Rok",
  "01-06": "Trzech Króli",
  "05-01": "Święto Pracy",
  "05-03": "Święto Konstytucji 3 Maja",
  "08-15": "Wniebowzięcie NMP",
  "11-01": "Wszystkich Świętych",
  "11-11": "Święto Niepodległości",
  "12-25": "Boże Narodzenie",
  "12-26": "Drugi dzień Świąt",
};

/** Nazwa polskiego święta ustawowo wolnego od pracy albo null. */
export function polishHoliday(iso: ISODate): string | null {
  const monthDay = iso.slice(5);
  const fixed = FIXED_HOLIDAYS[monthDay];
  if (fixed) return fixed;
  const year = Number(iso.slice(0, 4));
  if (monthDay === "12-24" && year >= 2025) return "Wigilia";
  const easter = easterSunday(year);
  if (iso === addDays(easter, 1)) return "Poniedziałek Wielkanocny";
  if (iso === addDays(easter, 60)) return "Boże Ciało";
  return null;
}

/** „1 dzień roboczy”, „4 dni robocze”, „5 dni roboczych” */
export function workingDaysLabel(count: number): string {
  if (count === 1) return "1 dzień roboczy";
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  const few = lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14);
  return `${count} ${few ? "dni robocze" : "dni roboczych"}`;
}

/** Liczba dni roboczych (pon.–pt. bez świąt) w przedziale włącznie. */
export function workingDays(start: ISODate, end: ISODate): number {
  if (end < start) return 0;
  return eachDay(start, end).filter((day) => !isWeekend(day) && !polishHoliday(day)).length;
}

// ---------- Formatowanie ----------

const WEEKDAY_SHORT = ["niedz.", "pon.", "wt.", "śr.", "czw.", "pt.", "sob."];
const WEEKDAY_LONG = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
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

export function weekdayShort(iso: ISODate): string {
  return WEEKDAY_SHORT[fromISO(iso).getDay()];
}

export function weekdayLong(iso: ISODate): string {
  return WEEKDAY_LONG[fromISO(iso).getDay()];
}

/** „4.11” */
export function formatDayMonth(iso: ISODate): string {
  const date = fromISO(iso);
  return `${date.getDate()}.${pad(date.getMonth() + 1)}`;
}

/** „śr. 4.11” */
export function formatDayShort(iso: ISODate): string {
  return `${weekdayShort(iso)} ${formatDayMonth(iso)}`;
}

/** „4 listopada 2026” */
export function formatDateLong(iso: ISODate): string {
  const date = fromISO(iso);
  return `${date.getDate()} ${MONTH_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

/** „4 listopada” */
export function formatDayMonthLong(iso: ISODate): string {
  const date = fromISO(iso);
  return `${date.getDate()} ${MONTH_GENITIVE[date.getMonth()]}`;
}

/** „4–9 listopada 2026”, „30 października – 2 listopada 2026”, „4 listopada 2026” */
export function formatDateRange(start: ISODate, end: ISODate): string {
  if (start === end) return formatDateLong(start);
  const a = fromISO(start);
  const b = fromISO(end);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${b.getDate()} ${MONTH_GENITIVE[b.getMonth()]} ${b.getFullYear()}`;
  }
  if (a.getFullYear() === b.getFullYear()) {
    return `${formatDayMonthLong(start)} – ${formatDateLong(end)}`;
  }
  return `${formatDateLong(start)} – ${formatDateLong(end)}`;
}

const polandDateTime = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw",
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const polandISO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Warsaw",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** „30.10.2026, 14:05” w czasie polskim, niezależnie od strefy serwera. */
export function formatDateTime(date: Date): string {
  return polandDateTime.format(date);
}

/** Dzień (ISO) w Polsce dla danej chwili. */
export function isoInPoland(date: Date): ISODate {
  return polandISO.format(date);
}
