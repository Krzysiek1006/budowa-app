import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonClasses } from "@/components/ui";
import { addMonths, formatMonth, type Month } from "@/lib/payroll";

/** Przełącznik miesięcy: poprzedni, bieżący, następny. `basePath` bez parametrów. */
export function MonthNav({ basePath, month, current }: { basePath: string; month: Month; current: Month }) {
  const href = (target: Month) => (target === current ? basePath : `${basePath}?miesiac=${target}`);
  return (
    <nav aria-label="Miesiące" className="flex items-center gap-2">
      <Link href={href(addMonths(month, -1))} className={buttonClasses("secondary", "md", "no-underline")}>
        <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} />
        <span className="sr-only">Poprzedni miesiąc: {formatMonth(addMonths(month, -1))}</span>
      </Link>
      <span className="min-w-36 text-center font-semibold capitalize">{formatMonth(month)}</span>
      <Link
        href={href(addMonths(month, 1))}
        aria-disabled={month >= current ? true : undefined}
        className={buttonClasses("secondary", "md", `no-underline ${month >= current ? "pointer-events-none opacity-40" : ""}`)}
        tabIndex={month >= current ? -1 : undefined}
      >
        <span className="sr-only">Następny miesiąc: {formatMonth(addMonths(month, 1))}</span>
        <ChevronRight aria-hidden="true" size={16} strokeWidth={2} />
      </Link>
    </nav>
  );
}
