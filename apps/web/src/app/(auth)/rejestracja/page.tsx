import type { Metadata } from "next";
import { Suspense } from "react";
import { SkeletonBlock } from "@/components/panel/primitives";
import { brand } from "@/content/brand";
import { isPlan } from "@/lib/plans";
import { RegisterForm } from "../auth-forms";

export const metadata: Metadata = {
  title: `Załóż konto · ${brand.name}`,
};

type SearchParams = Promise<{ pakiet?: string | string[] }>;

export default function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="w-full max-w-4xl space-y-6">
      <div>
        <h1 className="heading text-4xl">Załóż konto firmy</h1>
        <p className="mt-2 text-ink-muted">Wybierz pakiet. Zmienisz go później w ustawieniach.</p>
      </div>
      <Suspense fallback={<SkeletonBlock className="h-[36rem]" />}>
        <RegisterFormForPlan searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Pakiet wybrany na stronie głównej (`?pakiet=solo`) jest od razu zaznaczony. */
async function RegisterFormForPlan({ searchParams }: { searchParams: SearchParams }) {
  const { pakiet } = await searchParams;
  return <RegisterForm defaultPlan={isPlan(pakiet) ? pakiet : undefined} />;
}
