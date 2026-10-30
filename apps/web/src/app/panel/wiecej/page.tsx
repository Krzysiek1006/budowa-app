import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Calculator, HardHat, House, LogOut, Settings } from "lucide-react";
import { PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { logout } from "@/server/actions/auth";
import { requireUser } from "@/server/auth";

export const metadata: Metadata = { title: "Więcej" };

const links = [
  { href: "/panel/katalog", label: "Katalog stawek", description: "Twoje ceny do wycen", icon: Calculator },
  { href: "/panel/ekipy", label: "Ekipy", description: "Kto pracuje w firmie", icon: HardHat },
  { href: "/panel/ustawienia", label: "Ustawienia", description: "Dane firmy i konto", icon: Settings },
  { href: "/", label: "Strona główna BUDOWA", description: "Opis programu i cennik", icon: House },
];

export default function MorePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Więcej" />
      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {links.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 px-4 py-3.5 no-underline transition-colors hover:bg-page">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-ink">
                <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{label}</span>
                <span className="block text-sm text-ink-muted">{description}</span>
              </span>
              <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <Suspense fallback={<SkeletonBlock className="h-24" />}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const user = await requireUser();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-3.5">
      <div className="min-w-0">
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-ink-muted">{user.company.name}</p>
      </div>
      <form action={logout}>
        <button type="submit" className={buttonClasses("secondary", "md")}>
          <LogOut aria-hidden="true" size={16} strokeWidth={1.75} />
          Wyloguj
        </button>
      </form>
    </div>
  );
}
