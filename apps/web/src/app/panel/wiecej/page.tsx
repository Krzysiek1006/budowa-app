import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Building2, Calculator, ChevronRight, HardHat, House, LogOut, Settings, UserRound, type LucideIcon } from "lucide-react";
import { Avatar, PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { brand } from "@/content/brand";
import { planFeatures, planInfo, type PlanFeatures } from "@/lib/plans";
import { logout } from "@/server/actions/auth";
import { requireUser } from "@/server/auth";

export const metadata: Metadata = { title: "Więcej" };

const links: { href: string; label: string; description: string; icon: LucideIcon; feature?: keyof PlanFeatures }[] = [
  { href: "/panel/pracownicy", label: "Pracownicy", description: "Godziny, zaliczki i wypłaty", icon: UserRound, feature: "workers" },
  { href: "/panel/ekipy", label: "Ekipy", description: "Kto z kim pracuje", icon: HardHat, feature: "crews" },
  { href: "/panel/podwykonawcy", label: "Podwykonawcy", description: "Umówione kwoty i płatności", icon: Building2, feature: "subcontractors" },
  { href: "/panel/katalog", label: "Katalog stawek", description: "Twoje ceny do wycen", icon: Calculator },
  { href: "/panel/ustawienia", label: "Ustawienia", description: "Dane firmy, pakiet i konto", icon: Settings },
  { href: "/", label: `Strona ${brand.name}`, description: "Opis programu i cennik", icon: House },
];

export default function MorePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Więcej" />
      <Suspense fallback={<SkeletonBlock className="h-96" />}>
        <More />
      </Suspense>
    </div>
  );
}

async function More() {
  const user = await requireUser();
  const features = planFeatures(user.company.plan);
  const visible = links.filter((link) => !link.feature || features[link.feature]);
  return (
    <div className="space-y-6">
      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {visible.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 px-4 py-3.5 no-underline transition-colors hover:bg-page">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-ink">
                <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{label}</span>
                <span className="block text-sm text-ink-muted">{description}</span>
              </span>
              <ChevronRight aria-hidden="true" size={16} strokeWidth={1.75} className="text-ink-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={user.name} />
          <div className="min-w-0">
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-ink-muted">
              {user.company.name}, pakiet {planInfo[user.company.plan].name}
            </p>
          </div>
        </div>
        <form action={logout}>
          <button type="submit" className={buttonClasses("secondary", "md")}>
            <LogOut aria-hidden="true" size={16} strokeWidth={1.75} />
            Wyloguj
          </button>
        </form>
      </div>
    </div>
  );
}
