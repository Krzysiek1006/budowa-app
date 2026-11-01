/** Przypomnienia dla klientów: kiedy przypomnieć i co napisać. Wiadomość wysyła szef ze swojego telefonu. */
import { daysBetween, formatDateLong, isoInPoland, type ISODate } from "./dates.ts";

/** Po tylu dniach bez odpowiedzi klienta sprawa czeka na przypomnienie. */
export const REMIND_AFTER_DAYS = 3;

/** Dni od ostatniego kontaktu z klientem: udostępnienia albo przypomnienia. Null, gdy nic nie wysłano. */
export function daysSinceContact(sentAt: Date | null, remindedAt: Date | null, today: ISODate): number | null {
  const last = sentAt && remindedAt ? (remindedAt > sentAt ? remindedAt : sentAt) : (sentAt ?? remindedAt);
  return last ? daysBetween(isoInPoland(last), today) : null;
}

export type ReminderTopic =
  | { kind: "quote"; number: number; jobTitle: string; validUntil: ISODate | null }
  | { kind: "changeOrder"; title: string; jobTitle: string }
  | { kind: "handover"; jobTitle: string };

/** Treść przypomnienia bez linku: link dokleja przycisk SMS, WhatsApp albo e-mail. */
export function reminderMessage(companyName: string, topic: ReminderTopic, today: ISODate): string {
  const hello = `Dzień dobry, tu ${companyName}.`;
  switch (topic.kind) {
    case "quote": {
      const valid = topic.validUntil && topic.validUntil >= today ? ` Jest ważna do ${formatDateLong(topic.validUntil)}.` : "";
      return `${hello} Przypominam o ofercie nr ${topic.number} na „${topic.jobTitle}”.${valid} Można ją przejrzeć i zaakceptować tutaj:`;
    }
    case "changeOrder":
      return `${hello} Przypominam o pracy dodatkowej „${topic.title}” przy zleceniu „${topic.jobTitle}”. Prosimy o potwierdzenie tutaj:`;
    case "handover":
      return `${hello} Przypominam o potwierdzeniu odbioru prac „${topic.jobTitle}”. Protokół jest tutaj:`;
  }
}

/** Temat e-maila z przypomnieniem. */
export function reminderSubject(topic: ReminderTopic): string {
  switch (topic.kind) {
    case "quote":
      return `Przypomnienie: oferta nr ${topic.number}`;
    case "changeOrder":
      return `Przypomnienie: praca dodatkowa „${topic.title}”`;
    case "handover":
      return `Przypomnienie: odbiór prac „${topic.jobTitle}”`;
  }
}
