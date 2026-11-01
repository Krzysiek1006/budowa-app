"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Building2,
  Calculator,
  CalendarDays,
  ClipboardList,
  Ellipsis,
  HardHat,
  LayoutDashboard,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import type { PlanFeatures } from "@/lib/plans";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  /** Inne ścieżki, przy których pozycja jest aktywna. */
  also?: string[];
  feature?: keyof PlanFeatures;
}

const workItems: NavItem[] = [
  { href: "/panel", label: "Pulpit", icon: LayoutDashboard, exact: true },
  { href: "/panel/zlecenia", label: "Zlecenia", icon: ClipboardList },
  { href: "/panel/kalendarz", label: "Kalendarz", icon: CalendarDays },
  { href: "/panel/klienci", label: "Klienci", icon: Users },
];

export const teamItems: NavItem[] = [
  { href: "/panel/pracownicy", label: "Pracownicy", icon: UserRound, feature: "workers" },
  { href: "/panel/ekipy", label: "Ekipy", icon: HardHat, feature: "crews" },
  { href: "/panel/podwykonawcy", label: "Podwykonawcy", icon: Building2, feature: "subcontractors" },
];

const companyItems: NavItem[] = [
  { href: "/panel/katalog", label: "Katalog stawek", icon: Calculator },
  { href: "/panel/ustawienia", label: "Ustawienia", icon: Settings },
];

const bottomItems: NavItem[] = [
  { href: "/panel", label: "Pulpit", icon: LayoutDashboard, exact: true },
  { href: "/panel/zlecenia", label: "Zlecenia", icon: ClipboardList },
  { href: "/panel/kalendarz", label: "Kalendarz", icon: CalendarDays },
  { href: "/panel/klienci", label: "Klienci", icon: Users },
  {
    href: "/panel/wiecej",
    label: "Więcej",
    icon: Ellipsis,
    also: ["/panel/katalog", "/panel/ekipy", "/panel/ustawienia", "/panel/pracownicy", "/panel/podwykonawcy"],
  },
];

export const BASIC_FEATURES: PlanFeatures = { workers: false, crews: false, subcontractors: false };

function isActive(item: NavItem, pathname: string | null) {
  if (!pathname) return false;
  const paths = [item.href, ...(item.also ?? [])];
  return paths.some((path) => (item.exact ? pathname === path : pathname === path || pathname.startsWith(`${path}/`)));
}

function SidebarLink({ item, pathname }: { item: NavItem; pathname: string | null }) {
  const active = isActive(item, pathname);
  const Icon = item.icon;
  return (
    <li>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`relative flex h-10 items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium no-underline transition-colors ${
          active ? "bg-surface text-ink shadow-sheet" : "text-ink-muted hover:bg-surface/70 hover:text-ink"
        }`}
      >
        {active ? <span aria-hidden="true" className="absolute inset-y-2.5 -left-3 w-1 rounded-r-full bg-ink" /> : null}
        <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
        {item.label}
      </Link>
    </li>
  );
}

/** Menu w bocznym pasku. `pathname` = null w wersji zastępczej (bez podświetlenia). */
export function SidebarNav({ pathname, features }: { pathname: string | null; features: PlanFeatures }) {
  const team = teamItems.filter((item) => !item.feature || features[item.feature]);
  return (
    <nav aria-label="Panel" className="space-y-5">
      <ul className="space-y-0.5">
        {workItems.map((item) => (
          <SidebarLink key={item.href} item={item} pathname={pathname} />
        ))}
      </ul>
      {team.length ? (
        <div>
          <p className="mb-1.5 px-3 text-xs font-medium text-ink-muted">Zespół</p>
          <ul className="space-y-0.5">
            {team.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </ul>
        </div>
      ) : null}
      <div>
        <p className="mb-1.5 px-3 text-xs font-medium text-ink-muted">Firma</p>
        <ul className="space-y-0.5">
          {companyItems.map((item) => (
            <SidebarLink key={item.href} item={item} pathname={pathname} />
          ))}
        </ul>
      </div>
    </nav>
  );
}

export function ActiveSidebarNav({ features }: { features: PlanFeatures }) {
  return <SidebarNav pathname={usePathname()} features={features} />;
}

export function BottomNav({ pathname }: { pathname: string | null }) {
  return (
    <ul className="grid grid-cols-5">
      {bottomItems.map((item) => {
        const active = isActive(item, pathname);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium no-underline ${
                active ? "text-ink" : "text-ink-muted"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-accent" : ""}`}
              >
                <Icon aria-hidden="true" size={20} strokeWidth={1.75} />
              </span>
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ActiveBottomNav() {
  return <BottomNav pathname={usePathname()} />;
}

const jobTabs = [
  { segment: "", label: "Przegląd" },
  { segment: "wycena", label: "Wycena" },
  { segment: "prace-dodatkowe", label: "Prace dodatkowe" },
  { segment: "plan", label: "Plan" },
  { segment: "odbior", label: "Odbiór" },
  { segment: "rozliczenie", label: "Rozliczenie" },
];

/** Zakładki zlecenia. */
export function JobTabs({ jobId, pathname }: { jobId: string; pathname: string | null }) {
  const base = `/panel/zlecenia/${jobId}`;
  return (
    // Linia pod zakładkami to cień wewnętrzny, a nie ramka: przewijany w poziomie pasek przycina
    // wszystko poza sobą, więc podkreślenie aktywnej zakładki musi mieścić się w środku.
    <nav
      aria-label="Sekcje zlecenia"
      className="-mx-4 overflow-x-auto overflow-y-hidden px-4 shadow-[inset_0_-1px_0_var(--color-line)] [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex min-w-max gap-1">
        {jobTabs.map((tab) => {
          const href = tab.segment ? `${base}/${tab.segment}` : base;
          const active = pathname === href;
          return (
            <li key={tab.segment}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center border-b-2 px-3 text-[0.9375rem] font-semibold no-underline transition-colors ${
                  active ? "border-ink text-ink" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ActiveJobTabs({ jobId }: { jobId: string }) {
  return <JobTabs jobId={jobId} pathname={usePathname()} />;
}
