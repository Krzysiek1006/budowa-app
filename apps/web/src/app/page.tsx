import { AiQuotes } from "@/components/ai-quotes";
import { Contact } from "@/components/contact";
import { DemoSection } from "@/components/demo-section";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { Pricing } from "@/components/pricing";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { aiConfigured } from "@/server/ai-config";

export default function Home() {
  return (
    <>
      <a
        href="#tresc"
        className="sr-only z-50 rounded-md bg-accent px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Przejdź do treści
      </a>
      <SiteHeader aiSoon={!aiConfigured()} />
      <main id="tresc" tabIndex={-1} className="outline-none">
        <Hero />
        <AiQuotes />
        <Features />
        <DemoSection />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
