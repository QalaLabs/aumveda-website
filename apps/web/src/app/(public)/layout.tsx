"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const PublicNavigation = dynamic(() => import("@/components/PublicNavigation"), {
  ssr: false,
});

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://aumveda.co";

const publicJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "AUMVEDA",
      url: BASE_URL,
      logo: `${BASE_URL}/images/logo.png`,
      description:
        "Mother–Daughter Neuro-Vedic Healing Practice bridging ancient Indian wisdom and modern autonomic neuroscience.",
      founder: [
        { "@id": `${BASE_URL}/#archana-jain` },
        { "@id": `${BASE_URL}/#sejal-jain` },
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Delhi",
        addressRegion: "Delhi",
        addressCountry: "IN",
      },
      sameAs: [
        "https://www.instagram.com/aumvedahealing",
        "https://www.youtube.com/@aumveda",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: BASE_URL,
      name: "AUMVEDA — Your Daily Dose of Healing",
      publisher: { "@id": `${BASE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${BASE_URL}/insights?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Person",
      "@id": `${BASE_URL}/#archana-jain`,
      name: "Archana Jain",
      jobTitle: "Vedic Astrologer & Vastu Consultant",
      description:
        "Vedic astrologer, vastu consultant and co-founder of AUMVEDA based in Delhi.",
      worksFor: { "@id": `${BASE_URL}/#organization` },
      homeLocation: {
        "@type": "Place",
        name: "Delhi, India",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Delhi",
        addressRegion: "Delhi",
        addressCountry: "IN",
      },
    },
    {
      "@type": "Person",
      "@id": `${BASE_URL}/#sejal-jain`,
      name: "Sejal Jain",
      jobTitle: "Pattern Coach & Wellness Coach",
      description:
        "Pattern coach, wellness coach and co-founder of AUMVEDA based in Delhi.",
      worksFor: { "@id": `${BASE_URL}/#organization` },
      homeLocation: {
        "@type": "Place",
        name: "Delhi, India",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Delhi",
        addressRegion: "Delhi",
        addressCountry: "IN",
      },
    },
  ],
};

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const isHome = pathname === "/";

  return (
    <div
      className={cn(
        "min-h-screen",
        isHome ? "bg-[hsl(var(--av-ink))]" : "bg-[hsl(var(--av-parchment))]"
      )}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(publicJsonLd) }}
      />
      {/* Homepage renders its own floating glass nav (FloatingNav) inside HomePage */}
      {!isHome && <PublicNavigation />}
      <main>{children}</main>

      {/* Homepage carries its own closing beat — no second marketing footer */}
      {!isHome && (
        <footer className="bg-[hsl(var(--av-night))] text-[hsl(var(--av-parchment))] pt-20 pb-12">
          <div className="max-w-[1120px] mx-auto px-6 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-10">
              <div className="space-y-4 max-w-sm">
                <p className="font-serif text-2xl tracking-tight">AUMVEDA</p>
                <p className="font-body text-sm text-[hsl(var(--av-parchment)/0.5)] leading-relaxed">
                  Mother–Daughter Neuro-Vedic Healing. Your Daily Dose of Healing.
                </p>
              </div>
              <nav className="flex flex-wrap gap-x-8 gap-y-3 font-body text-sm text-[hsl(var(--av-parchment)/0.45)]">
                <Link href="/about" className="hover:text-[hsl(var(--av-gold-soft))]">
                  About
                </Link>
                <Link href="/courses" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Academy
                </Link>
                <Link href="/services" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Services
                </Link>
                <Link href="/retreats" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Retreats
                </Link>
                <Link href="/tools" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Tools
                </Link>
                <Link href="/programs" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Programmes
                </Link>
                <Link href="/unwind-rewind" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Unwind &amp; Rewind
                </Link>
                <Link href="/classes" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Classes
                </Link>
                <Link href="/workshops" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Workshops
                </Link>
                <Link href="/thinking-traps" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Thinking traps
                </Link>
                <Link href="/training" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Learn with us
                </Link>
                <Link href="/daily-dose" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Daily Dose
                </Link>
                <Link href="/safety" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Safety
                </Link>
                <Link href="/insights" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Insights
                </Link>
                <Link href="/contact" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Contact
                </Link>
                <Link href="/auth/login?portal=client" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Client login
                </Link>
                <Link href="/auth/login?portal=coach" className="hover:text-[hsl(var(--av-gold-soft))]">
                  Coach login
                </Link>
              </nav>
            </div>
            <div className="pt-8 border-t border-[hsl(var(--av-parchment)/0.1)] flex flex-col sm:flex-row justify-between gap-4 font-body text-xs text-[hsl(var(--av-parchment)/0.3)]">
              <p>© {new Date().getFullYear()} AUMVEDA</p>
              <div className="flex gap-6">
                <Link href="/privacy-policy" className="hover:text-[hsl(var(--av-parchment)/0.6)]">
                  Privacy
                </Link>
                <Link href="/terms-of-service" className="hover:text-[hsl(var(--av-parchment)/0.6)]">
                  Terms
                </Link>
                <Link href="/sitemap" className="hover:text-[hsl(var(--av-parchment)/0.6)]">
                  Sitemap
                </Link>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
