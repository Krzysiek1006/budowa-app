import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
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
