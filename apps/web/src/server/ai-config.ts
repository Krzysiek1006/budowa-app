import "server-only";

/**
 * Czy na serwerze jest klucz do API Anthropic. Bez niego panel lokalnie pokazuje przykład bez AI, a w produkcji
 * informację, że wycena AI nie jest włączona; strona główna pisze przy wycenach AI „wkrótce”.
 * Strony statyczne sprawdzają to przy budowaniu.
 */
export function aiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}
