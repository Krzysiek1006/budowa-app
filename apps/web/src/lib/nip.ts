/**
 * NIP: 10 cyfr, ostatnia to suma kontrolna (wagi 6, 5, 7, 2, 3, 4, 5, 6, 7, modulo 11).
 * Przyjmuje kreski, spacje i prefiks „PL”. Zwraca same cyfry albo null, gdy numer jest błędny.
 */
export function normalizeNip(value: string): string | null {
  const digits = value.replace(/^\s*PL/i, "").replace(/[\s-]/g, "");
  if (!/^\d{10}$/.test(digits)) return null;
  const weights = [6, 5, 7, 2, 3, 4, 5, 6, 7];
  const sum = weights.reduce((total, weight, index) => total + weight * Number(digits[index]), 0);
  return sum % 11 === Number(digits[9]) ? digits : null;
}
