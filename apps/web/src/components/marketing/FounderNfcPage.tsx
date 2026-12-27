"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  UserPlus,
  Share2,
  Check,
  Calendar,
  ArrowUpRight,
  MapPin,
  Sparkles,
} from "lucide-react";
import {
  type FounderProfile,
  FOUNDERS_TOGETHER_IMAGE,
  buildFounderVCard,
} from "@/lib/founders";
import { CONTACT_PHONE, CONTACT_PHONE_DISPLAY } from "@/lib/contact";

const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_BASE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://aumveda.co";

export function FounderNfcPage({ profile }: { profile: FounderProfile }) {
  const [copied, setCopied] = useState(false);

  const canonicalUrl = `${SITE_ORIGIN}/${profile.slug}`;
  const whatsappHref = `https://wa.me/${CONTACT_PHONE}?text=${encodeURIComponent(profile.whatsappMessage)}`;
  const telHref = `tel:+${CONTACT_PHONE}`;

  const handleSaveContact = () => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : SITE_ORIGIN;
    const vcf = buildFounderVCard(profile, `${origin}/${profile.slug}`);
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.firstName}_${profile.lastName}_AUMVEDA.vcf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : canonicalUrl;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${profile.name} — AUMVEDA`,
          text: profile.shortBio,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div className="bg-[hsl(var(--av-ink))] text-[hsl(var(--av-parchment))] min-h-screen pt-24 pb-24">
      {/* ── NFC Digital Card Hero (mobile-first, above-the-fold) ── */}
      <section className="max-w-[980px] mx-auto px-5 sm:px-8 pt-4 pb-16 border-b border-[hsl(var(--av-parchment)/0.12)]">
        <div className="rounded-3xl border border-[hsl(var(--av-parchment)/0.14)] bg-[hsl(var(--av-night)/0.65)] backdrop-blur-xl p-6 sm:p-10 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            {/* Portrait */}
            <div className="md:col-span-5">
              <div className="relative aspect-[3/4] w-full max-w-[320px] mx-auto overflow-hidden rounded-2xl border border-[hsl(var(--av-gold)/0.3)] shadow-xl">
                <Image
                  src={profile.photo}
                  alt={profile.photoAlt}
                  fill
                  priority
                  sizes="(max-width: 768px) 85vw, 320px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--av-ink)/0.7)] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--av-parchment)/0.85)]">
                  <span>AUMVEDA</span>
                  <span className="text-[hsl(var(--av-gold-soft))]">NFC Card</span>
                </div>
              </div>
            </div>

            {/* Identity + One-Tap NFC Actions */}
            <div className="md:col-span-7 space-y-6">
              <div className="space-y-3">
                <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[hsl(var(--av-gold-soft))]">
                  <Sparkles className="w-3.5 h-3.5 text-[hsl(var(--av-gold))]" />
                  {profile.eyebrow}
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl tracking-tight text-[hsl(var(--av-parchment))]">
                  {profile.name}
                </h1>
                <p className="font-body text-sm sm:text-base text-[hsl(var(--av-parchment)/0.78)]">
                  {profile.role}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[hsl(var(--av-parchment)/0.55)]">
                  <MapPin className="w-3.5 h-3.5 text-[hsl(var(--av-gold))]" />
                  {profile.location}
                </p>
              </div>

              <p className="font-body text-sm sm:text-[15px] leading-relaxed text-[hsl(var(--av-parchment)/0.72)]">
                {profile.shortBio}
              </p>

              {/* Primary NFC Tap Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[hsl(var(--av-gold))] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[hsl(var(--av-ink))] transition hover:bg-[hsl(var(--av-gold-soft))] cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Save Contact (vCard)
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[hsl(var(--av-gold)/0.45)] bg-[hsl(var(--av-gold)/0.1)] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[hsl(var(--av-gold-soft))] transition hover:bg-[hsl(var(--av-gold)/0.2)]"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>

                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[hsl(var(--av-parchment)/0.2)] px-5 py-3 text-xs uppercase tracking-[0.16em] text-[hsl(var(--av-parchment)/0.9)] transition hover:border-[hsl(var(--av-gold)/0.6)] hover:text-[hsl(var(--av-gold-soft))]"
                >
                  <Phone className="w-4 h-4" />
                  {CONTACT_PHONE_DISPLAY}
                </a>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[hsl(var(--av-parchment)/0.2)] px-5 py-3 text-xs uppercase tracking-[0.16em] text-[hsl(var(--av-parchment)/0.9)] transition hover:border-[hsl(var(--av-gold)/0.6)] hover:text-[hsl(var(--av-gold-soft))] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      Link Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      Share Card
                    </>
                  )}
                </button>
              </div>

              {/* Direct Booking & Inquiry */}
              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[hsl(var(--av-parchment)/0.1)]">
                <Link
                  href="/step-1"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[hsl(var(--av-gold-soft))] hover:text-[hsl(var(--av-parchment))] transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Book 15-Min Discovery Call
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[hsl(var(--av-parchment)/0.25)]">·</span>
                <Link
                  href={`/contact?service=${profile.contactServiceParam}`}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[hsl(var(--av-parchment)/0.7)] hover:text-[hsl(var(--av-gold-soft))] transition-colors"
                >
                  Send Inquiry
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Highlights Strip ── */}
      <section className="max-w-[980px] mx-auto px-5 sm:px-8 py-12 border-b border-[hsl(var(--av-parchment)/0.12)]">
        <div className="grid grid-cols-3 gap-6 text-center sm:text-left">
          {profile.highlights.map((item) => (
            <div key={item.label}>
              <div className="font-serif text-2xl sm:text-4xl text-[hsl(var(--av-gold))]">
                {item.value}
              </div>
              <div className="mt-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--av-parchment)/0.55)]">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── About & Story ── */}
      <section className="max-w-[980px] mx-auto px-5 sm:px-8 py-16 border-b border-[hsl(var(--av-parchment)/0.12)] space-y-10">
        <div className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[hsl(var(--av-gold))]">
            About {profile.firstName}
          </p>
          <blockquote className="font-serif text-2xl sm:text-3xl leading-[1.35] text-[hsl(var(--av-parchment))] italic">
            &ldquo;{profile.quote}&rdquo;
          </blockquote>
        </div>

        <div className="space-y-5 max-w-[68ch] font-body text-[15px] sm:text-base leading-[1.9] text-[hsl(var(--av-parchment)/0.75)]">
          {profile.story.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </section>

      {/* ── Core Modalities ── */}
      <section className="max-w-[980px] mx-auto px-5 sm:px-8 py-16 border-b border-[hsl(var(--av-parchment)/0.12)] space-y-8">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[hsl(var(--av-gold))]">
            Areas of Practice
          </p>
          <h2 className="font-serif text-3xl text-[hsl(var(--av-parchment))]">
            How {profile.firstName} works with you
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profile.modalities.map((mod) => (
            <Link
              key={mod.name}
              href={mod.href}
              className="group rounded-2xl border border-[hsl(var(--av-parchment)/0.12)] bg-[hsl(var(--av-night)/0.4)] p-5 transition hover:border-[hsl(var(--av-gold)/0.45)] hover:bg-[hsl(var(--av-night)/0.75)]"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg text-[hsl(var(--av-parchment))] group-hover:text-[hsl(var(--av-gold-soft))] transition-colors">
                  {mod.name}
                </h3>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-[hsl(var(--av-parchment)/0.4)] group-hover:text-[hsl(var(--av-gold))]" />
              </div>
              <p className="mt-2 font-body text-xs sm:text-sm leading-relaxed text-[hsl(var(--av-parchment)/0.65)]">
                {mod.detail}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Mother–Daughter Lineage Card ── */}
      <section className="max-w-[980px] mx-auto px-5 sm:px-8 pt-16">
        <div className="rounded-3xl border border-[hsl(var(--av-parchment)/0.14)] bg-[hsl(var(--av-night)/0.55)] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[hsl(var(--av-parchment)/0.15)]">
              <Image
                src={FOUNDERS_TOGETHER_IMAGE}
                alt="Archana Jain and Sejal Jain, Mother and Daughter founders of AUMVEDA"
                fill
                sizes="(max-width: 768px) 90vw, 320px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[hsl(var(--av-gold))]">
              The Mother–Daughter Practice
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[hsl(var(--av-parchment))]">
              Two hands. One sanctuary.
            </h2>
            <p className="font-body text-sm sm:text-[15px] leading-relaxed text-[hsl(var(--av-parchment)/0.72)]">
              AUMVEDA was founded in Delhi by Archana Jain and Sejal Jain — uniting
              25+ years of Vedic lineage with modern nervous-system and somatic care.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${profile.otherFounder.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--av-gold)/0.45)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[hsl(var(--av-gold-soft))] hover:bg-[hsl(var(--av-gold)/0.15)] transition"
              >
                Meet {profile.otherFounder.name}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--av-parchment)/0.2)] px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[hsl(var(--av-parchment)/0.8)] hover:border-[hsl(var(--av-parchment)/0.5)] transition"
              >
                About AUMVEDA
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
