import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BUDOWA · program do zleceń, ekipy i wycen",
  description:
    "Program dla firm budowlanych, remontowych i instalacyjnych. Zlecenia, kalendarz ekipy, wyceny, prace dodatkowe i rozliczenia w jednym miejscu. W biurze i na budowie, także z telefonu.",
};

export const viewport: Viewport = {
  themeColor: "#f5f5f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" data-scroll-behavior="smooth" className={`${archivo.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
