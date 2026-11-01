import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import {
  AI_SYSTEM_PROMPT,
  buildQuoteRequestText,
  normalizeDraft,
  quoteDraftSchema,
  type CatalogItemLike,
  type QuoteDraft,
} from "@/lib/ai-quote";
import type { PropertyType } from "@/lib/labels";

/** Model do wycen. Domyślnie Claude Opus 5.5; można zmienić zmienną AI_QUOTE_MODEL. */
const MODEL = process.env.AI_QUOTE_MODEL || "claude-opus-5-5";

export type ImageMediaType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

export function aiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client: Anthropic | null = null;

/** Jeden klient na proces. 2 minuty na odpowiedź i jedna ponowna próba przy błędzie sieci albo przeciążeniu. */
function getClient(): Anthropic {
  client ??= new Anthropic({ timeout: 120_000, maxRetries: 1 });
  return client;
}

export type DraftResult = { ok: true; draft: QuoteDraft } | { ok: false; message: string };

export async function generateQuoteDraft(input: {
  description: string;
  images: { mediaType: ImageMediaType; base64: string }[];
  catalog: CatalogItemLike[];
  job: { title: string; propertyType: PropertyType; usableArea: number | null; notes: string | null };
}): Promise<DraftResult> {
  const text = buildQuoteRequestText({ ...input, photoCount: input.images.length });
  try {
    const response = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      // Gdy filtr bezpieczeństwa odrzuci zapytanie, API samo ponowi je na zalecanym modelu zastępczym.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: betaZodOutputFormat(quoteDraftSchema),
      },
      system: AI_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            ...input.images.map((image) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: image.mediaType, data: image.base64 },
            })),
            { type: "text" as const, text },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return { ok: false, message: "AI nie przygotowało tej wyceny. Opisz prace inaczej albo dodaj pozycje ręcznie." };
    }
    if (response.stop_reason === "max_tokens") {
      return { ok: false, message: "Zakres jest za duży na jeden szkic. Podziel opis na części i przygotuj je osobno." };
    }
    const parsed = response.parsed_output;
    if (!parsed) return { ok: false, message: "AI zwróciło niepełną odpowiedź. Spróbuj jeszcze raz." };
    return { ok: true, draft: normalizeDraft(parsed, input.catalog) };
  } catch (error) {
    // Od najbardziej szczegółowych: część błędów warto ponowić, części nie.
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      return { ok: false, message: "Klucz do AI jest nieprawidłowy albo nieaktywny. Sprawdź ANTHROPIC_API_KEY." };
    }
    if (error instanceof Anthropic.RateLimitError) {
      return { ok: false, message: "AI ma teraz za dużo zapytań. Spróbuj za minutę." };
    }
    if (error instanceof Anthropic.BadRequestError) {
      console.error("Wycena AI: odrzucone zapytanie", error.status, error.message);
      return { ok: false, message: "AI nie przyjęło zapytania. Spróbuj z mniejszą liczbą zdjęć albo krótszym opisem." };
    }
    if (error instanceof Anthropic.APIConnectionTimeoutError) {
      return { ok: false, message: "AI nie odpowiedziało na czas. Spróbuj jeszcze raz." };
    }
    if (error instanceof Anthropic.APIConnectionError) {
      // Przyczyna (DNS, certyfikat, zapora) jest w `cause`; bez niej nie da się tego zdiagnozować.
      console.error("Wycena AI: brak połączenia", error.message, error.cause);
      return { ok: false, message: "Brak połączenia z AI. Sprawdź internet serwera i spróbuj ponownie." };
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Wycena AI: błąd API", error.status, error.message);
      return { ok: false, message: "Po stronie AI wystąpił błąd. Spróbuj jeszcze raz za chwilę." };
    }
    if (error instanceof Anthropic.AnthropicError) {
      console.error("Wycena AI: nie udało się odczytać odpowiedzi", error.message);
      return { ok: false, message: "AI zwróciło odpowiedź w nieoczekiwanej formie. Spróbuj jeszcze raz." };
    }
    throw error;
  }
}
