import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogOut, Plus } from "lucide-react";
import { DemoNotice } from "@/components/panel/demo-notice";
import { ActiveBottomNav, ActiveSidebarNav, BASIC_FEATURES, BottomNav, SidebarNav } from "@/components/panel/nav";
import { Avatar } from "@/components/panel/primitives";
import { buttonClasses, Wordmark } from "@/components/ui";
import { brand } from "@/content/brand";
import { planFeatures, planInfo } from "@/lib/plans";
import { logout } from "@/server/actions/auth";
import { requireUser } from "@/server/auth";

export const metadata: Metadata = {
  title: { default: `Panel · ${brand.name}`, template: `%s · ${brand.name}` },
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

      <aside className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto px-3 pt-4 pb-3 lg:flex">
        <Link href="/panel" className="self-start rounded-md px-2 py-1 text-ink no-underline" aria-label={`${brand.name}, pulpit`}>
          <Wordmark />
        </Link>
        <Suspense fallback={<div className="h-14 animate-pulse rounded-md bg-muted" />}>
          <CompanyBox />
        </Suspense>
        <Link href="/panel/zlecenia/nowe" className={buttonClasses("accent", "md", "w-full no-underline")}>
          <Plus aria-hidden="true" size={18} strokeWidth={2} />
          Nowe zlecenie
        </Link>
        <Suspense fallback={<SidebarNav pathname={null} features={BASIC_FEATURES} />}>
          <SidebarNavFor />
        </Suspense>
        <div className="mt-auto">
          <Suspense fallback={<div className="h-14 animate-pulse rounded-md bg-muted" />}>
            <UserBox />
          </Suspense>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:py-2 lg:pr-2 lg:pb-2">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-page/90 px-4 backdrop-blur-md lg:hidden">
          <Link href="/panel" className="text-ink no-underline" aria-label={`${brand.name}, pulpit`}>
            <Wordmark />
          </Link>
          <Link href="/panel/zlecenia/nowe" className={buttonClasses("accent", "sm", "no-underline")}>
            <Plus aria-hidden="true" size={18} strokeWidth={2} />
            Zlecenie
          </Link>
        </header>
        <main
          id="panel-main"
          tabIndex={-1}
          className="outline-none lg:min-h-[calc(100dvh-1rem)] lg:rounded-xl lg:bg-surface lg:shadow-sheet"
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            {children}
            <Suspense fallback={null}>
              <DemoNotice />
            </Suspense>
          </div>
        </main>
      </div>

      <nav
        aria-label="Panel, wersja na telefon"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <Suspense fallback={<BottomNav pathname={null} />}>
          <ActiveBottomNav />
        </Suspense>
      </nav>
    </div>
  );
}

async function SidebarNavFor() {
  const user = await requireUser();
  return <ActiveSidebarNav features={planFeatures(user.company.plan)} />;
}

async function CompanyBox() {
  const user = await requireUser();
  return (
    <Link
      href="/panel/ustawienia"
      className="block rounded-md border border-line bg-surface px-3 py-2.5 no-underline transition-colors hover:border-line-strong/60"
    >
      <span className="block truncate text-sm font-semibold text-ink">{user.company.name}</span>
      <span className="block text-xs text-ink-muted">Pakiet {planInfo[user.company.plan].name}</span>
    </Link>
  );
}

async function UserBox() {
  const user = await requireUser();
  return (
    <div className="flex items-center gap-3 rounded-md px-2 py-2">
      <Avatar name={user.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-ink-muted">{user.email}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          title="Wyloguj"
          aria-label="Wyloguj"
          className="flex size-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <LogOut aria-hidden="true" size={18} strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
