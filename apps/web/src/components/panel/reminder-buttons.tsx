"use client";

import { useRef, useState } from "react";
import { Check, Mail, MessageCircle, MessageSquareText } from "lucide-react";
import { messageLinks } from "@/components/panel/share-link";
import { buttonClasses } from "@/components/ui";
import { markReminded } from "@/server/actions/reminders";

type Channel = "sms" | "whatsapp" | "email";

/**
 * Przypomnienie jednym kliknięciem: otwiera SMS, WhatsApp albo e-mail z gotowym tekstem.
 * Pierwsze kliknięcie zapisuje przypomnienie; przyciski zostają, gdyby np. SMS nie działał na komputerze.
 */
export function ReminderButtons({
  kind,
  id,
  phone,
  email,
  subject,
  text,
  label,
}: {
  kind: "quote" | "changeOrder" | "handover";
  id: string;
  phone: string | null;
  email: string | null;
  subject: string;
  text: string;
  /** Czego dotyczy przypomnienie, dla czytników ekranu, np. „oferta nr 1”. */
  label: string;
}) {
  const [done, setDone] = useState(false);
  const recorded = useRef(false);
  const links = messageLinks({ phone, email, subject, text });

  function record(channel: Channel) {
    setDone(true);
    if (recorded.current) return;
    recorded.current = true;
    void markReminded({ kind, id, channel });
  }

  const button = buttonClasses("secondary", "sm", "no-underline");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={links.sms} onClick={() => record("sms")} className={button}>
        <MessageSquareText aria-hidden="true" size={15} strokeWidth={1.75} />
        SMS<span className="sr-only">: przypomnij, {label}</span>
      </a>
      <a href={links.whatsapp} target="_blank" rel="noreferrer" onClick={() => record("whatsapp")} className={button}>
        <MessageCircle aria-hidden="true" size={15} strokeWidth={1.75} />
        WhatsApp<span className="sr-only">: przypomnij, {label}</span>
      </a>
      <a href={links.email} onClick={() => record("email")} className={button}>
        <Mail aria-hidden="true" size={15} strokeWidth={1.75} />
        E-mail<span className="sr-only">: przypomnij, {label}</span>
      </a>
      <span aria-live="polite" className="inline-flex items-center gap-1 text-sm text-success">
        {done ? (
          <>
            <Check aria-hidden="true" size={15} strokeWidth={2} />
            Zapisano w historii zlecenia
          </>
        ) : null}
      </span>
    </div>
  );
}
