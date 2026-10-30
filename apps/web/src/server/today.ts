import "server-only";
import { connection } from "next/server";
import type { ISODate } from "@/lib/dates";

const polandDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Warsaw",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Dzisiejsza data w Polsce (serwer może działać w innej strefie). Tylko w czasie żądania. */
export async function todayInPoland(): Promise<ISODate> {
  await connection();
  return polandDate.format(new Date());
}
