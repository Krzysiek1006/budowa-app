import "server-only";
import { headers } from "next/headers";

/** Adres strony do linków dla klientów: APP_URL albo adres z bieżącego żądania. */
export async function siteOrigin(): Promise<string> {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function clientPageUrl(token: string) {
  return `${await siteOrigin()}/klient/${token}`;
}

/** Link, przez który pracownik wchodzi do swojego konta w telefonie. */
export async function workerAccessUrl(token: string) {
  return `${await siteOrigin()}/pracownik/wejscie/${token}`;
}
