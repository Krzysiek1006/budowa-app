import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/ui";
import { brand } from "@/content/brand";

export const metadata: Metadata = {
  title: { default: "Konto pracownika", template: `%s · ${brand.name}` },
  robots: { index: false, follow: false },
  // Link wejścia działa jak klucz: nie wysyłamy go dalej w nagłówku Referer.
  referrer: "no-referrer",
};

/** Ekran pracownika w telefonie: jedna kolumna, bez menu panelu szefa. */
export default function WorkerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 w-full max-w-lg items-center px-4">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto w-full max-w-lg px-4 pt-6 pb-16">{children}</main>
    </div>
  );
}
