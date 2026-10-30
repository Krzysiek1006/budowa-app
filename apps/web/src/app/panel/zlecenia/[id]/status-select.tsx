"use client";

import { useRef } from "react";
import { JOB_STATUSES, jobStatusLabel, type JobStatus } from "@/lib/labels";
import { setJobStatus } from "@/server/actions/jobs";

/** Zmiana statusu zlecenia: zapis od razu po wyborze, bez dodatkowego przycisku. */
export function StatusSelect({ jobId, status }: { jobId: string; status: JobStatus }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={setJobStatus} className="flex items-center gap-2">
      <input type="hidden" name="jobId" value={jobId} />
      <label htmlFor="job-status" className="text-sm text-ink-muted">
        Status
      </label>
      <select
        id="job-status"
        name="status"
        defaultValue={status}
        key={status}
        onChange={() => formRef.current?.requestSubmit()}
        className="h-11 rounded-md border border-line-strong bg-surface px-3 pr-8 text-sm font-semibold"
      >
        {JOB_STATUSES.map((value) => (
          <option key={value} value={value}>
            {jobStatusLabel[value]}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit">Zmień</button>
      </noscript>
    </form>
  );
}
