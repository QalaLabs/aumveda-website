"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useScrollProgress } from "./useScrollProgress";
import { useCart } from "@/lib/cart";
import { useCartDrawer } from "@/components/cart/CartDrawer";

const SECTIONS = [
  { id: "top", label: "01 Hero" },
  { id: "origin", label: "02 Origin" },
  { id: "philosophy", label: "03 Philosophy" },
  { id: "dose", label: "04 Daily Dose" },
  { id: "journey", label: "05 The Journey" },
  { id: "healers", label: "06 Healers" },
  { id: "services", label: "07 Services" },
  { id: "crystals", label: "08 Crystals" },
  { id: "discovery", label: "09 Discovery" },
  { id: "reflections", label: "10 Reflections" },
  { id: "insights", label: "11 Insights" },
];

export function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const progress = useScrollProgress((s) => s.progress);
  const { totalItems } = useCart();
  const { openCart } = useCartDrawer();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <div
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none"
        aria-hidden
      >
        <div
          className="h-full bg-gradient-to-r from-[hsl(var(--av-gold))] via-[hsl(var(--av-copper-soft))] to-[hsl(var(--av-gold-soft))] shadow-[0_0_8px_hsl(var(--av-gold)/0.6)]"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* Main Luxury Header */}
      <header
        className={`fixed inset-x-0 top-0 z-[100] flex items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4 md:px-12 transition-all duration-500 ${
          scrolled
            ? "bg-[hsl(var(--av-ink)/0.82)] backdrop-blur-lg border-b border-[hsl(var(--av-parchment)/0.08)] sm:py-3.5 shadow-2xl"
            : "bg-transparent"
        }`}
      >
        <Link
          href="#top"
          className="flex items-center gap-2 sm:gap-3 text-[hsl(var(--av-parchment))] group shrink-0"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full border border-[hsl(var(--av-gold)/0.4)] bg-[hsl(var(--av-night)/0.6)] text-[13px] font-serif text-[hsl(var(--av-gold))] transition-all group-hover:border-[hsl(var(--av-gold))] group-hover:shadow-[0_0_12px_rgba(201,168,76,0.3)]">
            ॐ
          </span>
          <span className="font-serif text-base sm:text-lg md:text-xl tracking-[0.12em] sm:tracking-[0.14em] text-[hsl(var(--av-parchment))] font-light">
            AUMVEDA
          </span>
        </Link>

        {/* Center Navigation Links for Desktop */}
        <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-[0.22em] text-[hsl(var(--av-parchment)/0.65)]">
          <Link href="#origin" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Origin
          </Link>
          <Link href="#philosophy" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Philosophy
          </Link>
          <Link href="#dose" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Daily Dose
          </Link>
          <Link href="/services" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Services
          </Link>
          <Link href="/retreats" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Retreats
          </Link>
          <Link href="/tools" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Tools
          </Link>
          <Link href="#crystals" className="transition-colors hover:text-[hsl(var(--av-gold-soft))]">
            Shop
          </Link>
        </nav>

        {/* Action CTAs */}
        <div className="flex items-center gap-1.5 sm:gap-4 md:gap-6 shrink-0">
          {/* Cart Trigger */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open Sacred Cart, ${totalItems} items`}
            className="relative min-h-[44px] min-w-[44px] p-2 sm:p-2.5 rounded-full text-[hsl(var(--av-parchment))] hover:text-[hsl(var(--av-gold-soft))] hover:bg-white/10 transition-all duration-200 cursor-pointer flex items-center justify-center"
          >
            <ShoppingBag className="w-4 h-4" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[hsl(var(--av-gold))] text-[hsl(var(--av-ink))] text-[10px] font-mono font-bold flex items-center justify-center shadow-xs animate-in zoom-in-50">
                {totalItems}
              </span>
            )}
          </button>

          <Link
            href="/auth/login?portal=client"
            className="inline-flex min-h-[44px] items-center whitespace-nowrap px-1.5 sm:px-2 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.22em] text-[hsl(var(--av-parchment)/0.75)] transition-colors hover:text-[hsl(var(--av-parchment))]"
          >
            Sign In
          </Link>
          <Link
            href="/step-1"
            className="inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full border border-[hsl(var(--av-gold)/0.5)] bg-[hsl(var(--av-gold)/0.12)] px-3 py-2 sm:px-5 sm:py-2.5 text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.26em] text-[hsl(var(--av-gold-soft))] backdrop-blur-sm transition-all duration-300 hover:border-[hsl(var(--av-gold))] hover:bg-[hsl(var(--av-gold))] hover:text-[hsl(var(--av-ink))] shadow-sm"
          >
            <span>Begin</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden min-h-[44px] min-w-[44px] p-2 rounded-full text-[hsl(var(--av-parchment))] hover:text-[hsl(var(--av-gold-soft))] hover:bg-white/10 transition-colors flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-x-0 top-[64px] z-[99] lg:hidden bg-[hsl(var(--av-ink)/0.96)] backdrop-blur-xl border-b border-[hsl(var(--av-parchment)/0.12)] px-6 py-6 flex flex-col gap-3 shadow-2xl">
          {[
            { label: "Origin", href: "#origin" },
            { label: "Philosophy", href: "#philosophy" },
            { label: "Daily Dose", href: "#dose" },
            { label: "Services", href: "/services" },
            { label: "Retreats", href: "/retreats" },
            { label: "Tools", href: "/tools" },
            { label: "Shop", href: "/shop" },
            { label: "Academy", href: "/courses" },
            { label: "Contact", href: "/contact" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-2 text-xs uppercase tracking-[0.22em] text-[hsl(var(--av-parchment)/0.85)] hover:text-[hsl(var(--av-gold-soft))] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

/** Interactive Vertical Section Milestone Rail */
export function SectionRail() {
  const progress = useScrollProgress((s) => s.progress);
  const activeIndex = Math.min(
    SECTIONS.length - 1,
    Math.floor(progress * SECTIONS.length)
  );

  return (
    <div className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex select-none">
      {SECTIONS.map((sec, i) => (
        <a
          key={sec.id}
          href={`#${sec.id}`}
          aria-label={sec.label}
          className="group relative flex items-center justify-end py-1"
        >
          {/* Hover / Active Label tooltip */}
          <span
            className={`mr-3 text-[10px] uppercase tracking-[0.2em] transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-2 ${
              i === activeIndex
                ? "text-[hsl(var(--av-gold))] font-medium opacity-80 translate-x-0"
                : "text-[hsl(var(--av-parchment)/0.6)]"
            }`}
          >
            {sec.label}
          </span>
          {/* Milestone Indicator */}
          <span
            className={`block rounded-full transition-all duration-500 ${
              i === activeIndex
                ? "h-2 w-2 bg-[hsl(var(--av-gold))] shadow-[0_0_8px_hsl(var(--av-gold))]"
                : "h-1.5 w-1.5 bg-[hsl(var(--av-parchment)/0.25)] group-hover:bg-[hsl(var(--av-parchment)/0.6)] group-hover:scale-125"
            }`}
          />
        </a>
      ))}
    </div>
  );
}
