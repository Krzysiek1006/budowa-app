import "server-only";

/**
 * Zakładanie nowych kont: lokalnie zawsze, w internecie tylko z REGISTRATION_OPEN=1.
 * Na razie zamknięte, jest samo demo: przed otwarciem potrzebne są polityka prywatności i regulamin.
 */
export function registrationOpen() {
  return process.env.NODE_ENV !== "production" || process.env.REGISTRATION_OPEN === "1";
}
