import type { Metadata } from "next";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { PlanForm } from "@/components/panel/plan-picker";
import { Card, DefinitionList, PageHeader, SkeletonBlock } from "@/components/panel/primitives";
import { buttonClasses } from "@/components/ui";
import { planInfo } from "@/lib/plans";
import { aiConfigured } from "@/server/ai-config";
import { logout } from "@/server/actions/auth";
import { requireUser } from "@/server/auth";
import { CompanyForm } from "./company-form";

export const metadata: Metadata = { title: "Ustawienia" };

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Ustawienia" />
      <Suspense fallback={<SkeletonBlock className="h-96" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const user = await requireUser();
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card id="company" title="Dane firmy" description="Klient widzi je na ofercie i na swojej stronie zlecenia.">
          <CompanyForm company={user.company} />
        </Card>
        <Card id="account" title="Twoje konto" className="self-start">
          <DefinitionList
            items={[
              { label: "Imię", value: user.name },
              { label: "E-mail", value: user.email },
              { label: "Rola", value: user.role === "owner" ? "Właściciel" : "Pracownik" },
            ]}
          />
          <form action={logout} className="mt-5">
            <button type="submit" className={buttonClasses("secondary", "md")}>
              <LogOut aria-hidden="true" size={16} strokeWidth={1.75} />
              Wyloguj
            </button>
          </form>
        </Card>
      </div>
      <Card id="plan" title="Pakiet" description={`Teraz: ${planInfo[user.company.plan].name}. Od pakietu zależy, co widzisz w menu.`}>
        {user.role === "owner" ? (
          <PlanForm plan={user.company.plan} aiSoon={!aiConfigured()} />
        ) : (
          <p className="text-sm text-ink-muted">Pakiet zmienia właściciel konta.</p>
        )}
      </Card>
    </div>
  );
}
