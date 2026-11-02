import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import { brand } from "@/content/brand";
import { aiConfigured } from "@/server/ai-config";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowSemi = Barlow_Semi_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-semi",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brand.name}: ${brand.tagline}`,
  description: aiConfigured() ? brand.description : brand.descriptionAiSoon,
};

export const viewport: Viewport = {
  themeColor: "#eef1f4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" data-scroll-behavior="smooth" className={`${barlow.variable} ${barlowSemi.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
