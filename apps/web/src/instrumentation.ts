/** Kod uruchamiany raz, przy starcie serwera, zanim obsłuży pierwsze zapytanie. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV !== "production") {
    await import("./instrumentation-node");
  }
}
