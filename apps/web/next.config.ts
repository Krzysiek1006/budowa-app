import { randomBytes } from "node:crypto";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  env: {
    // Klucz do skrótów nieudanych logowań (server/limits.ts), losowany przy każdym budowaniu. Trafia tylko do kodu
    // serwera, a nie do bazy, więc dostawca bazy nie odwróci skrótów. Stały klucz można ustawić w LOGIN_HASH_SECRET.
    LOGIN_HASH_BUILD_KEY: randomBytes(32).toString("base64url"),
  },
  partialPrefetching: true,
  // Migracje bazy są czytane z dysku przy pierwszym połączeniu, więc muszą trafić na serwer (np. Vercel).
  outputFileTracingIncludes: {
    "/*": ["./drizzle/**/*"],
  },
  experimental: {
    serverActions: {
      // Wycena AI dostaje do 6 zdjęć, zmniejszonych w przeglądarce do ok. 0,3–0,8 MB każde.
      bodySizeLimit: "8mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
