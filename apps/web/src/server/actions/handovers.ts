"use server";

import { and, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { handovers } from "@/db/schema";
import { isISODate } from "@/lib/dates";
import type { FormState } from "@/lib/form-state";
import { requireUser } from "@/server/auth";
import { newId } from "@/server/ids";
import { logEvent, ownJobOr404, touchJob } from "@/server/job-access";
import { isoDate, optionalText, parseForm } from "@/server/validation";

const handoverSchema = z
  .object({
    jobId: z.string().min(1),
    handoverDate: isoDate("Wybierz dzień odbioru."),
    defects: optionalText(4000),
    fixBy: z
      .string()
      .refine((value) => value === "" || isISODate(value), "Wybierz dzień.")
      .transform((value) => value || null),
    notes: optionalText(4000),
    intent: z.enum(["send", "draft"]),
  })
  .refine((data) => !data.defects || data.fixBy, { path: ["fixBy"], message: "Wpisz, do kiedy usuniesz usterki." })
  .refine((data) => !data.defects || !data.fixBy || data.fixBy >= data.handoverDate, {
    path: ["fixBy"],
    message: "Termin poprawek nie może być wcześniej niż dzień odbioru.",
  });

/** Protokół odbioru: szkic albo od razu udostępnienie klientowi. Potwierdzonego przez klienta nie da się już zmienić. */
export async function saveHandover(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseForm(handoverSchema, formData);
  if (!parsed.success) return parsed.state;
  const { jobId, handoverDate, defects, fixBy, notes, intent } = parsed.data;
  await ownJobOr404(user.company.id, jobId);
  const db = await getDb();
  const send = intent === "send";
  const now = new Date();
  const content = {
    handoverDate,
    defects,
    fixBy: defects ? fixBy : null,
    notes,
    status: send ? ("sent" as const) : ("draft" as const),
    updatedAt: now,
  };
  // Udostępnienie zaczyna potwierdzanie od nowa. Szkic zachowuje ostatnie uwagi klienta, żeby było widać, co poprawić.
  const fresh = send
    ? { sentAt: now, decidedAt: null, decidedName: null, decidedIp: null, decidedUserAgent: null, clientComment: null }
    : {};

  const [existing] = await db
    .select({ id: handovers.id, status: handovers.status })
    .from(handovers)
    .where(eq(handovers.jobId, jobId))
    .limit(1);
  if (existing) {
    const updated = await db
      .update(handovers)
      .set({ ...content, ...fresh })
      .where(and(eq(handovers.id, existing.id), ne(handovers.status, "accepted")))
      .returning({ id: handovers.id });
    if (!updated.length) return { ok: false, message: "Klient potwierdził już odbiór, więc protokołu nie można zmienić." };
  } else {
    const inserted = await db
      .insert(handovers)
      .values({ id: newId(), companyId: user.company.id, jobId, ...content, ...fresh })
      .onConflictDoNothing({ target: handovers.jobId })
      .returning({ id: handovers.id });
    if (!inserted.length) return { ok: false, message: "Protokół zapisano w międzyczasie w innym oknie. Odśwież stronę." };
  }

  if (send) {
    await logEvent(user.company.id, jobId, "Protokół odbioru udostępniony klientowi do potwierdzenia.", true);
  } else if (existing?.status === "sent") {
    await logEvent(user.company.id, jobId, "Protokół odbioru wycofany do poprawek.", true);
  } else {
    await touchJob(jobId);
  }
  refresh();
  return {
    ok: true,
    message: send
      ? "Protokół jest na stronie klienta. Wyślij mu link."
      : existing?.status === "sent"
        ? "Wycofano do poprawek. Klient nie zobaczy protokołu, dopóki nie udostępnisz go ponownie."
        : "Zapisano szkic. Klient go jeszcze nie widzi.",
  };
}
