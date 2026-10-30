import type { MetadataRoute } from "next";

/** Pozwala dodać panel do ekranu głównego telefonu i otwierać go jak aplikację. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BUDOWA",
    short_name: "BUDOWA",
    description: "Zlecenia, ekipa i wyceny w jednym miejscu.",
    lang: "pl",
    start_url: "/panel",
    scope: "/",
    display: "standalone",
    background_color: "#f5f5f2",
    theme_color: "#f5f5f2",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
