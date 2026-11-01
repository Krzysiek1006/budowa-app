import { formatDateLong } from "@/lib/dates";
import { defectList, type HandoverScope } from "@/lib/handover";

/** Treść protokołu odbioru, ta sama w panelu, na stronie klienta i na wydruku. */

export function HandoverScopeList({ scope }: { scope: HandoverScope }) {
  if (!scope.lines.length && !scope.extras.length) {
    return <p className="text-sm text-ink-muted">Bez pozycji. Zakres prac bierze się z oferty i potwierdzonych prac dodatkowych.</p>;
  }
  return (
    <div className="space-y-3 text-sm">
      {scope.lines.length ? (
        <ul aria-label="Pozycje z oferty" className="divide-y divide-line border-y border-line">
          {scope.lines.map((line, index) => (
            <li key={index} className="flex items-baseline justify-between gap-3 py-2 print:break-inside-avoid">
              <span className="min-w-0">{line.name}</span>
              <span className="whitespace-nowrap text-ink-muted tabular-nums">{line.quantity}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {scope.extras.length ? (
        <div>
          <p className="font-medium">Prace dodatkowe</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {scope.extras.map((title, index) => (
              <li key={index}>{title}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function HandoverFindings({
  defects,
  fixBy,
  notes,
  level = 3,
}: {
  defects: string | null;
  fixBy: string | null;
  notes: string | null;
  level?: 2 | 3;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  const list = defectList(defects);
  return (
    <div className="space-y-4 text-sm">
      <div>
        <Heading className="font-semibold">Usterki do poprawki</Heading>
        {list.length ? (
          <>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5">
              {list.map((defect, index) => (
                <li key={index}>{defect}</li>
              ))}
            </ol>
            {fixBy ? (
              <p className="mt-1.5">
                Termin usunięcia: <strong>{formatDateLong(fixBy)}</strong>
              </p>
            ) : null}
          </>
        ) : (
          <p className="mt-1">Bez usterek do poprawki.</p>
        )}
      </div>
      {notes ? (
        <div>
          <Heading className="font-semibold">Uwagi wykonawcy</Heading>
          <p className="mt-1 whitespace-pre-line">{notes}</p>
        </div>
      ) : null}
    </div>
  );
}
