"use client";

import type { ReactNode } from "react";

export const CONTACT_TOPIC_EVENT = "budowa:contact-topic";

export const contactTopics = {
  presentation: "Chcę umówić prezentację programu.",
  enterprise: "Prowadzę większą firmę i chcę porozmawiać o wycenie indywidualnej.",
} as const;

export type ContactTopic = keyof typeof contactTopics;

export function isTopicText(text: string) {
  return Object.values(contactTopics).some((topic) => topic === text.trim());
}

/**
 * Link do formularza kontaktu, który wpisuje temat rozmowy do pola „Wiadomość”.
 * Bez JavaScriptu działa jak zwykły odnośnik do sekcji kontaktu.
 */
export function ContactTopicLink({
  topic,
  className,
  children,
  onNavigate,
}: {
  topic: ContactTopic;
  className?: string;
  children: ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <a
      href="#kontakt"
      className={className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent<ContactTopic>(CONTACT_TOPIC_EVENT, { detail: topic }));
        onNavigate?.();
      }}
    >
      {children}
    </a>
  );
}
