import "server-only";
import { z } from "zod";
import { isISODate } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { parseMoneyToCents, parseQuantityToMilli } from "@/lib/money";
import { normalizeNip } from "@/lib/nip";
import { isMonth, parseHoursToMinutes } from "@/lib/payroll";

export const text = (message: string, max = 200) =>
  z.string().trim().min(1, message).max(max, `Najwyżej ${max} znaków.`);

export const optionalText = (max = 2000) =>
  z
    .string()
    .trim()
    .max(max, `Najwyżej ${max} znaków.`)
    .transform((value) => (value === "" ? null : value));

export const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Sprawdź adres e-mail."));

export const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .refine((value) => value === "" || z.email().safeParse(value).success, "Sprawdź adres e-mail.")
  .transform((value) => (value === "" ? null : value));

export const money = (message = "Wpisz kwotę, np. 1500 albo 1500,50.") =>
  z.string().transform((value, ctx) => {
    const cents = parseMoneyToCents(value);
    if (cents === null || cents > 100_000_000_00) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return cents;
  });

export const optionalMoney = z.string().transform((value, ctx) => {
  if (value.trim() === "") return null;
  const cents = parseMoneyToCents(value);
  if (cents === null) {
    ctx.addIssue({ code: "custom", message: "Wpisz kwotę, np. 1500 albo 1500,50." });
    return z.NEVER;
  }
  return cents;
});

export const quantity = z.string().transform((value, ctx) => {
  const milli = parseQuantityToMilli(value);
  if (milli === null) {
    ctx.addIssue({ code: "custom", message: "Wpisz ilość, np. 12 albo 12,5." });
    return z.NEVER;
  }
  return milli;
});

export const optionalNip = z.string().transform((value, ctx) => {
  if (value.trim() === "") return null;
  const nip = normalizeNip(value);
  if (!nip) {
    ctx.addIssue({ code: "custom", message: "Sprawdź NIP: 10 cyfr, ostatnia musi zgadzać się z sumą kontrolną." });
    return z.NEVER;
  }
  return nip;
});

export const isoDate = (message = "Wybierz datę.") => z.string().refine(isISODate, message);

/** Godziny pracy: „8”, „7,5”, „7:30” → minuty. */
export const hours = z.string().transform((value, ctx) => {
  const minutes = parseHoursToMinutes(value);
  if (minutes === null) {
    ctx.addIssue({ code: "custom", message: "Wpisz godziny, np. 8 albo 7,5." });
    return z.NEVER;
  }
  return minutes;
});

/** Miesiąc „RRRR-MM”. */
export const monthField = z.string().refine(isMonth, "Wybierz miesiąc.");

/** Pole wyboru, w którym pusta wartość oznacza „brak”. */
export const optionalId = z
  .string()
  .optional()
  .transform((value) => (value ? value : null));

export const checkbox = z
  .string()
  .optional()
  .transform((value) => value === "on" || value === "true");

/** Pola formularza jako tekst (bez plików). */
export function formToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) out[key] = value;
  }
  return out;
}

export type Parsed<T> = { success: true; data: T } | { success: false; state: FormState };

export function parseForm<S extends z.ZodType>(schema: S, formData: FormData): Parsed<z.output<S>> {
  const values = formToObject(formData);
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  delete values.password;
  return { success: false, state: { ok: false, errors, values, message: "Popraw zaznaczone pola." } };
}
