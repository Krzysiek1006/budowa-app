import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogOut, Plus } from "lucide-react";
import { ActiveBottomNav, ActiveSidebarNav, BottomNav, SidebarNav } from "@/components/panel/nav";
import { buttonClasses, Wordmark } from "@/components/ui";
import { logout } from "@/server/actions/auth";
import { requireUser } from "@/server/auth";

export const metadata: Metadata = {
  title: { default: "Panel · BUDOWA", template: "%s · BUDOWA" },
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#panel-main"
        className="sr-only z-50 rounded-md bg-accent px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Przejdź do treści
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Link href="/panel" className="text-ink no-underline" aria-label="BUDOWA, pulpit">
            <Wordmark />
          </Link>
        </div>
        <Suspense fallback={<SidebarNav pathname={null} />}>
          <ActiveSidebarNav />
        </Suspense>
        <div className="px-3">
          <Link href="/panel/zlecenia/nowe" className={buttonClasses("primary", "md", "w-full no-underline")}>
            <Plus aria-hidden="true" size={18} strokeWidth={2} />
            Nowe zlecenie
          </Link>
        </div>
        <div className="mt-auto border-t border-line p-4">
          <Suspense fallback={<div className="h-16 animate-pulse rounded-md bg-muted" />}>
            <UserBox />
          </Suspense>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-page/95 px-4 backdrop-blur-sm lg:hidden">
          <Link href="/panel" className="text-ink no-underline" aria-label="BUDOWA, pulpit">
            <Wordmark />
          </Link>
          <Link href="/panel/zlecenia/nowe" className={buttonClasses("primary", "md", "h-10 px-3 no-underline")}>
            <Plus aria-hidden="true" size={18} strokeWidth={2} />
            Zlecenie
          </Link>
        </header>
        <main id="panel-main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      <nav
        aria-label="Panel, wersja na telefon"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <Suspense fallback={<BottomNav pathname={null} />}>
          <ActiveBottomNav />
        </Suspense>
      </nav>
    </div>
  );
}

async function UserBox() {
  const user = await requireUser();
  return (
    <div className="space-y-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-ink-muted">{user.company.name}</p>
      </div>
      <form action={logout}>
        <button type="submit" className={buttonClasses("secondary", "md", "w-full")}>
          <LogOut aria-hidden="true" size={16} strokeWidth={1.75} />
          Wyloguj
        </button>
      </form>
    </div>
  );
}
