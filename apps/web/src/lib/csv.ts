/**
 * CSV dla polskiego Excela: średnik między polami, przecinek dziesiętny, UTF-8 z BOM (polskie litery)
 * i wiersze CRLF. Taki plik otwiera się poprawnie podwójnym kliknięciem.
 */

const PLAIN_NUMBER = /^-?\d+(?:,\d+)?$/;
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: string): string {
  // Tekst zaczynający się od „=”, „+”, „-” albo „@” Excel uruchomiłby jak formułę. Apostrof zostawia go tekstem.
  const text = FORMULA_START.test(value) && !PLAIN_NUMBER.test(value) ? `'${value}` : value;
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: string[][]): string {
  return `﻿${rows.map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;
}

/** Kwota w groszach jako liczba dla Excela: „5340,00”, „-150,00”. Bez spacji tysięcy, żeby dało się liczyć. */
export function excelAmount(cents: number): string {
  const abs = Math.abs(cents);
  return `${cents < 0 ? "-" : ""}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, "0")}`;
}

/** Godziny z minut, do dwóch miejsc po przecinku: 480 → „8”, 450 → „7,5”, 440 → „7,33”. */
export function excelHours(minutes: number): string {
  return String(Math.round((minutes / 60) * 100) / 100).replace(".", ",");
}
