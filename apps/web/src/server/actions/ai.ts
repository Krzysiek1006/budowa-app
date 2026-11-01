"use server";

import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { jobs } from "@/db/schema";
import { AI_MAX_PHOTOS, exampleDraft, type QuoteDraft } from "@/lib/ai-quote";
import { plural } from "@/lib/labels";
import { aiConfigured, generateQuoteDraft, type ImageMediaType } from "@/server/ai";
import { requireUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { logEvent } from "@/server/job-access";
import { reserveAiRequest } from "@/server/limits";
import { listPriceItems } from "@/server/queries";

export interface AiQuoteState {
  ok?: boolean;
  message?: string;
  draft?: QuoteDraft;
  /** Przykład bez AI (wersja testowa bez klucza API). */
  example?: boolean;
  resultKey?: string;
  /** Ile szkiców AI firma może jeszcze przygotować w ciągu doby, i jaki jest limit. */
  remaining?: number;
  limit?: number;
}

const IMAGE_TYPES: ImageMediaType[] = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export async function draftQuoteWithAi(_prev: AiQuoteState, formData: FormData): Promise<AiQuoteState> {
  const user = await requireUser();
  const companyId = user.company.id;
  const jobId = String(formData.get("jobId") ?? "");
  const db = await getDb();
  const [job] = await db
    .select({ id: jobs.id, title: jobs.title, propertyType: jobs.propertyType, usableArea: jobs.usableArea, notes: jobs.notes })
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)))
    .limit(1);
  if (!job) return { ok: false, message: "Nie ma takiego zlecenia." };

  const description = String(formData.get("description") ?? "").trim().slice(0, 6000);
  const photos = formData.getAll("photos").filter((value): value is File => value instanceof File && value.size > 0);
  if (!description && !photos.length) return { ok: false, message: "Opisz prace albo dodaj zdjęcia." };
  if (photos.length > AI_MAX_PHOTOS) return { ok: false, message: `Dodaj najwyżej ${plural(AI_MAX_PHOTOS, "zdjęcie", "zdjęcia", "zdjęć")}.` };
  for (const photo of photos) {
    if (!IMAGE_TYPES.includes(photo.type as ImageMediaType)) return { ok: false, message: "Zdjęcia muszą być w formacie JPG, PNG albo WebP." };
    if (photo.size > MAX_IMAGE_BYTES) return { ok: false, message: "Jedno ze zdjęć jest za duże. Spróbuj jeszcze raz albo dodaj mniejsze." };
  }

  const catalog = await listPriceItems(companyId);

  if (!aiConfigured()) {
    // Bez klucza API: w wersji testowej pokazujemy przykład, w produkcji tylko informację.
    if (process.env.NODE_ENV !== "production" && formData.get("mode") === "example") {
      return { ok: true, example: true, draft: exampleDraft(catalog, description), resultKey: newId() };
    }
    return { ok: false, message: "Wycena AI nie jest jeszcze włączona: brakuje klucza ANTHROPIC_API_KEY na serwerze." };
  }

  const reservation = await reserveAiRequest(companyId, photos.length);
  if (!reservation.ok) return { ok: false, message: reservation.message };

  const images = await Promise.all(
    photos.map(async (photo) => ({
      mediaType: photo.type as ImageMediaType,
      base64: Buffer.from(await photo.arrayBuffer()).toString("base64"),
    })),
  );
  const result = await generateQuoteDraft({ description, images, catalog, job });
  if (!result.ok) return { ok: false, message: result.message };
  await logEvent(
    companyId,
    job.id,
    `Szkic wyceny AI: ${plural(result.draft.lines.length, "pozycja", "pozycje", "pozycji")}${
      photos.length ? `, ${plural(photos.length, "zdjęcie", "zdjęcia", "zdjęć")}` : ""
    }.`,
  );
  return { ok: true, draft: result.draft, resultKey: newId(), remaining: reservation.remaining, limit: reservation.limit };
}
