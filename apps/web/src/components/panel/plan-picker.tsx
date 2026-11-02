"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { FormAlert, SubmitButton } from "@/components/panel/forms";
import { initialFormState } from "@/lib/form-state";
import { planFeatureList, planInfo, PLANS, type Plan } from "@/lib/plans";
import { updatePlan } from "@/server/actions/company";

/** Trzy karty pakietów jako pola wyboru. Używane w rejestracji i w ustawieniach. */
export function PlanOptions({ defaultPlan, idPrefix, aiSoon }: { defaultPlan: Plan; idPrefix: string; aiSoon: boolean }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {PLANS.map((plan) => {
        const info = planInfo[plan];
        return (
          <label
            key={plan}
            htmlFor={`${idPrefix}-${plan}`}
            className="group relative flex cursor-pointer flex-col rounded-lg border border-line bg-surface p-4 transition-colors hover:border-line-strong/60 has-checked:border-ink has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <input
              id={`${idPrefix}-${plan}`}
              type="radio"
              name="plan"
              value={plan}
              defaultChecked={plan === defaultPlan}
              className="sr-only"
            />
            <span className="flex items-center justify-between gap-3">
              <span className="heading text-xl">{info.name}</span>
              <span
                aria-hidden="true"
                className="flex size-5 items-center justify-center rounded-full border border-line-strong text-white group-has-checked:border-ink group-has-checked:bg-ink"
              >
                <Check size={13} strokeWidth={3} className="hidden group-has-checked:block" />
              </span>
            </span>
            <span className="mt-1 text-sm text-ink-muted">{info.forWhom}</span>
            <ul className="mt-3 space-y-1.5 text-sm">
              {planFeatureList(plan, aiSoon).map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check aria-hidden="true" size={15} strokeWidth={2.25} className="mt-0.5 shrink-0 text-success" />
                  {feature}
                </li>
              ))}
            </ul>
          </label>
        );
      })}
    </div>
  );
}

export function PlanForm({ plan, aiSoon }: { plan: Plan; aiSoon: boolean }) {
  const [state, action] = useActionState(updatePlan, initialFormState);
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="sr-only">Pakiet</legend>
        <PlanOptions defaultPlan={plan} idPrefix="settings-plan" aiSoon={aiSoon} />
      </fieldset>
      <p className="text-sm text-ink-muted">
        Zmiana działa od razu. Po zmianie na mniejszy pakiet dane pracowników, ekip i podwykonawców zostają w bazie, tylko znikają z
        menu. Płatności za pakiety podłączymy w kolejnym etapie.
      </p>
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Zmień pakiet</SubmitButton>
    </form>
  );
}
