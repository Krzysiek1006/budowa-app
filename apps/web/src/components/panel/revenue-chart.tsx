import { formatMonth, formatMonthShort, type Month } from "@/lib/payroll";
import { formatCompact, formatPLN, niceCeiling } from "@/lib/money";

/**
 * Wpłaty od klientów w ostatnich miesiącach. Wykres z wyróżnieniem: bieżący miesiąc w kolorze ink,
 * wcześniejsze w szarości. Wartość bieżącego miesiąca podpisana, reszta w podpowiedzi i w tabeli.
 * Bez JavaScriptu: podpowiedź pokazuje się na najechanie i na fokus klawiatury.
 */
export function RevenueChart({ data, current }: { data: { month: Month; cents: number }[]; current: Month }) {
  const max = Math.max(...data.map((point) => point.cents), 0);
  const ceiling = niceCeiling(max);
  const ticks = [ceiling, ceiling / 2, 0];
  const total = data.reduce((sum, point) => sum + point.cents, 0);

  return (
    <figure className="space-y-3">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        {/* Oś Y: trzy zaokrąglone wartości. */}
        <div aria-hidden="true" className="flex h-40 flex-col justify-between text-right text-xs text-ink-muted tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="leading-none">
              {formatCompact(tick)}
            </span>
          ))}
        </div>
        <div className="relative h-40">
          {/* Linie siatki: cienkie, ciągłe, w tle. */}
          <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
            {ticks.map((tick) => (
              <span key={tick} className="h-px bg-line" />
            ))}
          </div>
          <ul className="relative flex h-full items-end justify-around" aria-label="Wpłaty w kolejnych miesiącach">
            {data.map((point) => {
              const isCurrent = point.month === current;
              const height = ceiling > 0 ? (point.cents / ceiling) * 100 : 0;
              return (
                <li key={point.month} className="group relative flex h-full w-10 items-end justify-center">
                  <button
                    type="button"
                    aria-label={`${formatMonth(point.month)}: ${formatPLN(point.cents)}`}
                    className="flex h-full w-full cursor-default items-end justify-center rounded-sm outline-offset-2"
                  >
                    <span
                      className={`block w-6 rounded-t-[4px] transition-opacity group-hover:opacity-85 ${
                        isCurrent ? "bg-ink" : "bg-chart-rest"
                      }`}
                      style={{ height: `${Math.max(height, point.cents > 0 ? 2 : 0)}%` }}
                    />
                  </button>
                  {isCurrent && point.cents > 0 ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-ink tabular-nums"
                      style={{ bottom: `calc(${height}% + 6px)` }}
                    >
                      {formatCompact(point.cents)}
                    </span>
                  ) : null}
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-md bg-surface px-2.5 py-1.5 text-left whitespace-nowrap opacity-0 shadow-pop transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                  >
                    <span className="block text-sm font-semibold text-ink tabular-nums">{formatPLN(point.cents)}</span>
                    <span className="block text-xs text-ink-muted">{formatMonth(point.month)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <span />
        <div aria-hidden="true" className="mt-2 flex justify-around text-xs text-ink-muted">
          {data.map((point) => (
            <span key={point.month} className={`w-10 text-center ${point.month === current ? "font-semibold text-ink" : ""}`}>
              {formatMonthShort(point.month)}
            </span>
          ))}
        </div>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-ink-muted hover:text-ink">Pokaż jako tabelę</summary>
        <table className="mt-2 w-full text-sm">
          <caption className="sr-only">Wpłaty od klientów w kolejnych miesiącach, brutto</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs text-ink-muted">
              <th scope="col" className="py-1.5 font-medium">
                Miesiąc
              </th>
              <th scope="col" className="py-1.5 text-right font-medium">
                Wpłaty
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.month} className="border-b border-line last:border-0">
                <td className="py-1.5">{formatMonth(point.month)}</td>
                <td className="py-1.5 text-right tabular-nums">{formatPLN(point.cents)}</td>
              </tr>
            ))}
            <tr>
              <td className="py-1.5 font-semibold">Razem</td>
              <td className="py-1.5 text-right font-semibold tabular-nums">{formatPLN(total)}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </figure>
  );
}
