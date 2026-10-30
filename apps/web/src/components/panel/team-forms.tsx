"use client";

import { useActionState } from "react";
import { FormAlert, SelectField, SubmitButton, TextField, valueOf } from "@/components/panel/forms";
import { initialFormState, type FormState } from "@/lib/form-state";
import { amountInputValue, formatPLN } from "@/lib/money";
import { addTimeEntry, addWorker, addWorkerPayment, payOutRemaining, updateWorker } from "@/server/actions/team";

interface Option {
  id: string;
  name: string;
}

// ---------- Pracownik ----------

export function WorkerForm({
  crews,
  worker,
}: {
  crews: Option[];
  worker?: { id: string; name: string; trade: string | null; phone: string | null; hourlyRateCents: number; crewId: string | null };
}) {
  const [state, action] = useActionState(worker ? updateWorker : addWorker, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      {worker ? <input type="hidden" name="workerId" value={worker.id} /> : null}
      <WorkerFields key={worker ? "edit" : (state.resetKey ?? "initial")} state={state} crews={crews} worker={worker} />
      <FormAlert state={state} />
      <SubmitButton variant={worker ? "secondary" : "primary"}>{worker ? "Zapisz zmiany" : "Dodaj pracownika"}</SubmitButton>
    </form>
  );
}

function WorkerFields({
  state,
  crews,
  worker,
}: {
  state: FormState;
  crews: Option[];
  worker?: { name: string; trade: string | null; phone: string | null; hourlyRateCents: number; crewId: string | null };
}) {
  const errors = state.errors ?? {};
  const fresh = state.ok && !worker;
  const pick = (key: string, current: string | number | null | undefined) => (fresh ? "" : valueOf(state, key, current));
  const prefix = worker ? "worker-edit" : "worker-new";
  return (
    <>
      <TextField id={`${prefix}-name`} name="name" label="Imię i nazwisko" defaultValue={pick("name", worker?.name)} error={errors.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={`${prefix}-rate`}
          name="rate"
          label="Stawka za godzinę, zł"
          inputMode="decimal"
          defaultValue={pick("rate", worker ? amountInputValue(worker.hourlyRateCents) : undefined)}
          error={errors.rate}
        />
        <TextField
          id={`${prefix}-trade`}
          name="trade"
          label="Fach"
          optional
          placeholder="np. glazurnik, pomocnik"
          defaultValue={pick("trade", worker?.trade)}
          error={errors.trade}
        />
        <TextField
          id={`${prefix}-phone`}
          name="phone"
          type="tel"
          label="Telefon"
          optional
          defaultValue={pick("phone", worker?.phone)}
          error={errors.phone}
        />
        {crews.length ? (
          <SelectField id={`${prefix}-crew`} name="crewId" label="Ekipa" optional defaultValue={pick("crewId", worker?.crewId)} error={errors.crewId}>
            <option value="">Bez ekipy</option>
            {crews.map((crew) => (
              <option key={crew.id} value={crew.id}>
                {crew.name}
              </option>
            ))}
          </SelectField>
        ) : null}
      </div>
    </>
  );
}

// ---------- Godziny ----------

export function TimeEntryForm({
  workers,
  jobs,
  today,
  fixedWorkerId,
  fixedJobId,
  compact = false,
}: {
  workers: Option[];
  jobs: (Option & { client?: string })[];
  today: string;
  /** Formularz na stronie pracownika: bez wyboru pracownika. */
  fixedWorkerId?: string;
  /** Formularz na stronie zlecenia: bez wyboru zlecenia. */
  fixedJobId?: string;
  compact?: boolean;
}) {
  const [state, action] = useActionState(addTimeEntry, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      {fixedWorkerId ? <input type="hidden" name="workerId" value={fixedWorkerId} /> : null}
      {fixedJobId ? <input type="hidden" name="jobId" value={fixedJobId} /> : null}
      <TimeEntryFields
        key={state.resetKey ?? "initial"}
        state={state}
        workers={workers}
        jobs={jobs}
        today={today}
        showWorker={!fixedWorkerId}
        showJob={!fixedJobId}
        compact={compact}
      />
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Zapisz godziny</SubmitButton>
    </form>
  );
}

function TimeEntryFields({
  state,
  workers,
  jobs,
  today,
  showWorker,
  showJob,
  compact,
}: {
  state: FormState;
  workers: Option[];
  jobs: (Option & { client?: string })[];
  today: string;
  showWorker: boolean;
  showJob: boolean;
  compact: boolean;
}) {
  const errors = state.errors ?? {};
  return (
    <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
      {showWorker ? (
        <SelectField id="time-worker" name="workerId" label="Pracownik" defaultValue={valueOf(state, "workerId")} error={errors.workerId}>
          <option value="">Wybierz</option>
          {workers.map((worker) => (
            <option key={worker.id} value={worker.id}>
              {worker.name}
            </option>
          ))}
        </SelectField>
      ) : null}
      {showJob ? (
        <SelectField id="time-job" name="jobId" label="Zlecenie" optional defaultValue={valueOf(state, "jobId")} error={errors.jobId}>
          <option value="">Bez zlecenia</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.name}
              {job.client ? `, ${job.client}` : ""}
            </option>
          ))}
        </SelectField>
      ) : null}
      <TextField id="time-date" name="workDate" type="date" label="Dzień" defaultValue={valueOf(state, "workDate", today)} error={errors.workDate} />
      <TextField
        id="time-hours"
        name="hours"
        label="Godziny"
        inputMode="decimal"
        placeholder="np. 8 albo 7,5"
        defaultValue={state.ok ? "" : valueOf(state, "hours")}
        error={errors.hours}
      />
    </div>
  );
}

// ---------- Zaliczki i wypłaty ----------

export function WorkerPaymentForm({ workerId, month, today }: { workerId: string; month: string; today: string }) {
  const [state, action] = useActionState(addWorkerPayment, initialFormState);
  return (
    <form action={action} noValidate className="space-y-4">
      <input type="hidden" name="workerId" value={workerId} />
      <input type="hidden" name="month" value={month} />
      <PaymentFields key={state.resetKey ?? "initial"} state={state} today={today} />
      <FormAlert state={state} />
      <SubmitButton variant="secondary">Zapisz</SubmitButton>
    </form>
  );
}

function PaymentFields({ state, today }: { state: FormState; today: string }) {
  const errors = state.errors ?? {};
  const fresh = state.ok;
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <SelectField id="wp-kind" name="kind" label="Rodzaj" defaultValue={fresh ? "zaliczka" : valueOf(state, "kind", "zaliczka")}>
        <option value="zaliczka">Zaliczka</option>
        <option value="wyplata">Wypłata</option>
      </SelectField>
      <TextField
        id="wp-amount"
        name="amount"
        label="Kwota, zł"
        inputMode="decimal"
        defaultValue={fresh ? "" : valueOf(state, "amount")}
        error={errors.amount}
      />
      <TextField id="wp-date" name="paidOn" type="date" label="Data" defaultValue={fresh ? today : valueOf(state, "paidOn", today)} error={errors.paidOn} />
    </div>
  );
}

/** „Wypłać resztę”: zapisuje wypłatę równą temu, co zostało za miesiąc. */
export function PayOutForm({ workerId, month, remainingCents }: { workerId: string; month: string; remainingCents: number }) {
  const [state, action] = useActionState(payOutRemaining, initialFormState);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="workerId" value={workerId} />
      <input type="hidden" name="month" value={month} />
      <SubmitButton variant="primary" className="w-full" pendingLabel="Zapisywanie…">
        Zapisz wypłatę {formatPLN(remainingCents)}
      </SubmitButton>
      <FormAlert state={state} />
    </form>
  );
}
