import type { MetadataRoute } from "next";
import { brand } from "@/content/brand";

/** Pozwala dodać panel do ekranu głównego telefonu i otwierać go jak aplikację. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: "Zlecenia, wyceny i ludzie w jednym miejscu.",
    lang: "pl",
    start_url: "/panel",
    scope: "/",
    display: "standalone",
    background_color: "#eef1f4",
    theme_color: "#eef1f4",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
