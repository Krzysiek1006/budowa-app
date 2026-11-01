import "server-only";
import { existsSync, mkdirSync } from "node:fs";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import * as schema from "./schema";

export type Database = LibSQLDatabase<typeof schema>;

/**
 * Katalog aplikacji. Serwer może być uruchomiony z katalogu głównego repozytorium
 * (podgląd w aplikacji Claude) albo z apps/web (npm run dev).
 */
function appDir() {
  return existsSync("apps/web/package.json") ? "apps/web" : ".";
}

/**
 * Lokalnie plik SQLite w apps/web/.data; w produkcji baza Turso: DATABASE_URL i DATABASE_AUTH_TOKEN
 * albo zmienne TURSO_*, które ustawia integracja Turso w Vercelu.
 */
const remoteUrl = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL;
const remoteToken = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;

function databaseUrl() {
  if (remoteUrl) return remoteUrl;
  const dir = `${appDir()}/.data`;
  mkdirSync(dir, { recursive: true });
  return `file:${dir}/budowa.db`;
}

interface DbHandle {
  client: Client;
  db: Database;
  ready: Promise<void>;
}

// Jedno połączenie na proces, także po przeładowaniu modułów w trybie dev.
const globalForDb = globalThis as typeof globalThis & { __budowaDb?: DbHandle };

function open(): DbHandle {
  const client = createClient({ url: databaseUrl(), authToken: remoteToken });
  const db = drizzle(client, { schema });
  const ready = (async () => {
    if (client.protocol === "file") {
      await client.execute("PRAGMA journal_mode = WAL");
      await client.execute("PRAGMA busy_timeout = 5000");
    }
    await client.execute("PRAGMA foreign_keys = ON");
    if (process.env.DB_AUTO_MIGRATE !== "0") {
      await migrate(db, { migrationsFolder: `${appDir()}/drizzle` });
    }
  })();
  return { client, db, ready };
}

export async function getDb(): Promise<Database> {
  globalForDb.__budowaDb ??= open();
  try {
    await globalForDb.__budowaDb.ready;
  } catch (error) {
    // Nieudane otwarcie nie może zostać w pamięci na zawsze.
    globalForDb.__budowaDb = undefined;
    throw error;
  }
  return globalForDb.__budowaDb.db;
}
