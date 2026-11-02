"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { CircleCheck, Info, TriangleAlert } from "lucide-react";
import { CONTACT_TOPIC_EVENT, contactTopics, isTopicText, type ContactTopic } from "@/components/contact-topic";
import { buttonClasses } from "@/components/ui";

type Status = "idle" | "sending" | "demo" | "mail" | "sent" | "error";
type Errors = { name?: string; contact?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s()-]+$/;

function validate(name: string, contact: string): Errors {
  const errors: Errors = {};
  if (!name.trim()) errors.name = "Wpisz imię.";
  const value = contact.trim();
  const digits = value.replace(/\D/g, "");
  if (!value) errors.contact = "Wpisz adres e-mail albo numer telefonu.";
  else if (!EMAIL.test(value) && !(PHONE.test(value) && digits.length >= 9 && digits.length <= 15))
    errors.contact = "Sprawdź adres e-mail albo numer telefonu.";
  return errors;
}

const inputClass =
  "w-full rounded-md border bg-surface px-3 text-base text-ink placeholder:text-ink-muted aria-[invalid=true]:border-danger";

/**
 * Formularz kontaktu. Z adresem `endpoint` wysyła zgłoszenie. Bez niego, ale z adresem e-mail, przygotowuje wiadomość
 * w poczcie odwiedzającego (mailto), którą ten wysyła sam. Bez obu działa w trybie demonstracyjnym i niczego nie wysyła.
 */
export function ContactForm({ endpoint, email }: { endpoint: string | null; email: string | null }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onTopic = (event: Event) => {
      const topic = (event as CustomEvent<ContactTopic>).detail;
      if (!(topic in contactTopics)) return;
      setMessage((current) => (current.trim() === "" || isTopicText(current) ? contactTopics[topic] : current));
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 0);
    };
    window.addEventListener(CONTACT_TOPIC_EVENT, onTopic);
    return () => window.removeEventListener(CONTACT_TOPIC_EVENT, onTopic);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(name, contact);
    setErrors(found);
    if (found.name) return nameRef.current?.focus();
    if (found.contact) return contactRef.current?.focus();

    if (!endpoint && email) {
      const body = [`Imię: ${name.trim()}`, `Kontakt: ${contact.trim()}`, "", message.trim()].join("\n").trim();
      window.location.href = `mailto:${email}?subject=${encodeURIComponent("Ekipo: prośba o kontakt")}&body=${encodeURIComponent(body)}`;
      setStatus("mail");
      return;
    }
    if (!endpoint) {
      setStatus("demo");
      return;
    }

    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      setName("");
      setContact("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="contact-form-title"
      className="rounded-lg border border-line bg-surface p-5 sm:p-8"
    >
      <h3 id="contact-form-title" className="heading text-xl">
        Zostaw kontakt
      </h3>

      {!endpoint && email ? (
        <p className="mt-3 text-sm text-ink-muted">Formularz przygotuje wiadomość w Twojej poczcie. Wyślesz ją ze swojej skrzynki.</p>
      ) : null}
      {!endpoint && !email ? (
        <p className="mt-3 flex gap-2 rounded-md border border-dashed border-line-strong bg-accent-soft p-3 text-sm">
          <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
          <span>
            <strong>Wersja demonstracyjna.</strong> Formularz nie wysyła jeszcze wiadomości.
          </span>
        </p>
      ) : null}

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="contact-name" className="mb-1 block text-sm font-medium">
            Imię
          </label>
          <input
            ref={nameRef}
            id="contact-name"
            name="imie"
            autoComplete="given-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
            }}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={`${inputClass} h-11 border-line-strong`}
          />
          {errors.name ? (
            <p id="contact-name-error" className="mt-1 text-sm text-danger">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-reach" className="mb-1 block text-sm font-medium">
            E-mail lub telefon
          </label>
          <input
            ref={contactRef}
            id="contact-reach"
            name="kontakt"
            autoComplete="email"
            inputMode="email"
            value={contact}
            onChange={(event) => {
              setContact(event.target.value);
              if (errors.contact) setErrors((current) => ({ ...current, contact: undefined }));
            }}
            aria-invalid={errors.contact ? true : undefined}
            aria-describedby={errors.contact ? "contact-reach-hint contact-reach-error" : "contact-reach-hint"}
            className={`${inputClass} h-11 border-line-strong`}
          />
          <p id="contact-reach-hint" className="mt-1 text-sm text-ink-muted">
            Odezwiemy się tą drogą, którą podasz.
          </p>
          {errors.contact ? (
            <p id="contact-reach-error" className="mt-1 text-sm text-danger">
              {errors.contact}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1 block text-sm font-medium">
            Wiadomość <span className="font-normal text-ink-muted">(opcjonalnie)</span>
          </label>
          <textarea
            id="contact-message"
            name="wiadomosc"
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className={`${inputClass} border-line-strong py-2.5`}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={status === "sending"} className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
          {status === "sending" ? "Wysyłanie…" : !endpoint && email ? "Przygotuj e-mail" : "Poproś o kontakt"}
        </button>
      </div>

      <div aria-live="polite" className="mt-4 empty:hidden">
        {status === "demo" ? (
          <p className="flex gap-2 rounded-md border border-line-strong bg-page p-3 text-sm">
            <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
            <span>Wiadomość nie została wysłana, bo formularz działa w wersji demonstracyjnej.</span>
          </p>
        ) : null}
        {status === "mail" ? (
          <p className="flex gap-2 rounded-md border border-line-strong bg-page p-3 text-sm">
            <Info aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" />
            <span>
              Otworzyliśmy Twoją pocztę z gotową wiadomością. Wyślij ją stamtąd. Jeśli nic się nie otworzyło, napisz na{" "}
              <a href={`mailto:${email}`} className="font-semibold text-ink underline">
                {email}
              </a>
              .
            </span>
          </p>
        ) : null}
        {status === "sent" ? (
          <p className="flex gap-2 rounded-md border border-success/30 bg-success-soft p-3 text-sm">
            <CircleCheck aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-success" />
            <span>Dziękujemy, wiadomość dotarła. Odezwiemy się.</span>
          </p>
        ) : null}
        {status === "error" ? (
          <p className="flex gap-2 rounded-md border border-danger/40 bg-danger-soft p-3 text-sm">
            <TriangleAlert aria-hidden="true" size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-danger" />
            <span>Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę.</span>
          </p>
        ) : null}
      </div>

      <p className="mt-5 text-xs text-ink-muted">
        Dane z formularza wykorzystamy, żeby odpowiedzieć na Twoją wiadomość. Szczegóły w{" "}
        <Link href="/polityka-prywatnosci" className="text-ink underline">
          polityce prywatności
        </Link>
        .
      </p>
    </form>
  );
}
