"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import { ContactTopicLink } from "@/components/contact-topic";
import { buttonClasses, Wordmark } from "@/components/ui";
import { brand } from "@/content/brand";

const links = [
  { href: "#wyceny-ai", label: "Wyceny AI" },
  { href: "#mozliwosci", label: "Możliwości" },
  { href: "#demo", label: "Demo" },
  { href: "#cennik", label: "Cennik" },
  { href: "#kontakt", label: "Kontakt" },
];

/** `aiSoon`: wyceny AI jeszcze nie działają na tym serwerze, więc menu mówi „wkrótce”. */
export function SiteHeader({ aiSoon }: { aiSoon: boolean }) {
  const [open, setOpen] = useState(false);
  const items = aiSoon ? links.map((link) => (link.href === "#wyceny-ai" ? { ...link, label: "Wyceny AI (wkrótce)" } : link)) : links;
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-line bg-page/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="-ml-1 rounded-sm px-1 py-1 text-ink no-underline" aria-label={`${brand.name}, strona główna`}>
          <Wordmark />
        </a>

        <nav aria-label="Główna" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-ink no-underline transition-colors hover:bg-muted"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          href="/logowanie"
          className="hidden rounded-md px-3 py-2 text-sm font-medium text-ink no-underline transition-colors hover:bg-muted lg:block"
        >
          Zaloguj się
        </Link>
        <div className="hidden lg:block">
          <ContactTopicLink topic="presentation" className={buttonClasses("primary", "md", "no-underline")}>
            Umów prezentację
          </ContactTopicLink>
        </div>

        <button
          type="button"
          className={buttonClasses("secondary", "md", "ml-auto lg:hidden")}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" size={18} strokeWidth={1.75} /> : <Menu aria-hidden="true" size={18} strokeWidth={1.75} />}
          {open ? "Zamknij" : "Menu"}
        </button>
      </div>

      <div id={menuId} hidden={!open} className="border-t border-line bg-page lg:hidden">
        <nav aria-label="Główna, wersja na telefon" className="mx-auto w-full max-w-page px-4 py-3 sm:px-6">
          <ul className="flex flex-col">
            {items.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={close}
                  className="flex h-12 items-center rounded-md px-2 text-base font-medium text-ink no-underline hover:bg-muted"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <ContactTopicLink
            topic="presentation"
            onNavigate={close}
            className={buttonClasses("primary", "lg", "mt-3 w-full")}
          >
            Umów prezentację
          </ContactTopicLink>
          <Link href="/logowanie" className={buttonClasses("secondary", "lg", "mt-2 mb-2 w-full no-underline")}>
            Zaloguj się
          </Link>
        </nav>
      </div>
    </header>
  );
}
