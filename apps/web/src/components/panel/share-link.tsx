"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Mail, MessageCircle, MessageSquareText } from "lucide-react";
import { buttonClasses } from "@/components/ui";

/** Numer do linku wa.me: same cyfry, polskie numery z prefiksem 48. */
function whatsappNumber(phone: string | null) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 9) return `48${digits}`;
  return digits.replace(/^00/, "");
}

/** Linki otwierające wiadomość z gotowym tekstem w SMS-ach, WhatsAppie i poczcie. */
export function messageLinks({ phone, email, subject, text }: { phone: string | null; email: string | null; subject: string; text: string }) {
  return {
    sms: `sms:${phone ? phone.replace(/[^\d+]/g, "") : ""}?&body=${encodeURIComponent(text)}`,
    whatsapp: `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(text)}`,
    email: `mailto:${email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
  };
}

/**
 * Link dla klienta z gotowymi sposobami wysłania: kopiuj, SMS, WhatsApp, e-mail.
 * Nic nie wysyłamy z serwera: otwiera się aplikacja na telefonie lub komputerze właściciela.
 */
export function ShareLink({
  url,
  message,
  phone,
  email,
  subject,
  label = "Link dla klienta",
  previewLabel = "Zobacz jak klient",
}: {
  url: string;
  message: string;
  phone: string | null;
  email: string | null;
  subject: string;
  /** Opis pola z linkiem dla czytników ekranu. */
  label?: string;
  /** Napis przycisku podglądu; null ukrywa podgląd. */
  previewLabel?: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const links = messageLinks({ phone, email, subject, text: `${message} ${url}` });

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <label htmlFor="share-url" className="sr-only">
          {label}
        </label>
        <input
          id="share-url"
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          className="h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-page px-3 text-sm text-ink"
        />
        <button type="button" onClick={copy} className={buttonClasses("secondary", "md", "shrink-0")}>
          {copied ? <Check aria-hidden="true" size={16} strokeWidth={2} /> : <Copy aria-hidden="true" size={16} strokeWidth={1.75} />}
          {copied ? "Skopiowano" : "Kopiuj"}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? "Link skopiowany do schowka." : ""}
      </p>
      <div className="flex flex-wrap gap-2">
        <a href={links.sms} className={buttonClasses("secondary", "md", "no-underline")}>
          <MessageSquareText aria-hidden="true" size={16} strokeWidth={1.75} />
          SMS
        </a>
        <a
          href={links.whatsapp}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses("secondary", "md", "no-underline")}
        >
          <MessageCircle aria-hidden="true" size={16} strokeWidth={1.75} />
          WhatsApp
        </a>
        <a
          href={links.email}
          className={buttonClasses("secondary", "md", "no-underline")}
        >
          <Mail aria-hidden="true" size={16} strokeWidth={1.75} />
          E-mail
        </a>
        {previewLabel ? (
          <a href={url} target="_blank" rel="noreferrer" className={buttonClasses("quiet", "md", "no-underline")}>
            <ExternalLink aria-hidden="true" size={16} strokeWidth={1.75} />
            {previewLabel}
          </a>
        ) : null}
      </div>
    </div>
  );
}
