import type { NextRequest } from "next/server";
import { payrollCsv } from "@/lib/payroll-export";
import { isMonth, monthOf } from "@/lib/payroll";
import { planFeatures } from "@/lib/plans";
import { requireUser } from "@/server/auth";
import { getPayrollExport } from "@/server/queries";
import { todayInPoland } from "@/server/today";

/** Lista płac za miesiąc (?miesiac=RRRR-MM) jako plik CSV do otwarcia w Excelu. */
export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!planFeatures(user.company.plan).workers) {
    return new Response("Lista płac jest w pakietach Zespół i Firma.", { status: 403 });
  }
  const current = monthOf(await todayInPoland());
  const requested = request.nextUrl.searchParams.get("miesiac");
  const month = requested && isMonth(requested) && requested <= current ? requested : current;
  const data = await getPayrollExport(user.company.id, month);
  return new Response(payrollCsv({ companyName: user.company.name, month, ...data }), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lista-plac-${month}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
