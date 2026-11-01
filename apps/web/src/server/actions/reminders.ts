"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { changeOrders, handovers, quotes } from "@/db/schema";
import { requireUser } from "@/server/auth";
import { logEvent } from "@/server/job-access";

const reminderSchema = z.object({
  kind: z.enum(["quote", "changeOrder", "handover"]),
  id: z.string().min(1),
  channel: z.enum(["sms", "whatsapp", "email"]),
});

const channelLabel = { sms: "SMS", whatsapp: "WhatsApp", email: "e-mail" } as const;

/**
 * Szef przypomniał klientowi: zapisujemy datę i wpis w historii zlecenia (tylko dla szefa).
 * Samą wiadomość wysyła ze swojego telefonu, program nic nie wysyła.
 */
export async function markReminded(input: z.input<typeof reminderSchema>): Promise<{ ok: boolean }> {
  const user = await requireUser();
  const parsed = reminderSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { kind, id, channel } = parsed.data;
  const companyId = user.company.id;
  const db = await getDb();
  const remindedAt = new Date();
  const via = channelLabel[channel];

  let event: { jobId: string; message: string } | null = null;
  if (kind === "quote") {
    const [row] = await db
      .update(quotes)
      .set({ remindedAt })
      .where(and(eq(quotes.id, id), eq(quotes.companyId, companyId), eq(quotes.status, "sent")))
      .returning({ jobId: quotes.jobId, number: quotes.number });
    if (row) event = { jobId: row.jobId, message: `Przypomnienie o ofercie nr ${row.number} (${via}).` };
  } else if (kind === "changeOrder") {
    const [row] = await db
      .update(changeOrders)
      .set({ remindedAt })
      .where(and(eq(changeOrders.id, id), eq(changeOrders.companyId, companyId), eq(changeOrders.status, "sent")))
      .returning({ jobId: changeOrders.jobId, title: changeOrders.title });
    if (row) event = { jobId: row.jobId, message: `Przypomnienie o pracy dodatkowej „${row.title}” (${via}).` };
  } else {
    const [row] = await db
      .update(handovers)
      .set({ remindedAt })
      .where(and(eq(handovers.id, id), eq(handovers.companyId, companyId), eq(handovers.status, "sent")))
      .returning({ jobId: handovers.jobId });
    if (row) event = { jobId: row.jobId, message: `Przypomnienie o potwierdzeniu odbioru (${via}).` };
  }
  if (!event) return { ok: false };
  await logEvent(companyId, event.jobId, event.message);
  return { ok: true };
}
