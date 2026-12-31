"use client";

import React, { useState, useEffect } from 'react';
import Link from "next/link";
import { SERVICE_CATEGORIES, getServicesByCategory } from "@/lib/services-catalog";
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart";
import { useCartDrawer } from "@/components/cart/CartDrawer";
import { showSuccess } from "@/utils/toast";

const SIGNATURE_PACKAGES = [
  {
    id: "pkg-1",
    title: "1:1 Somatic & Nervous System Session",
    practitioner: "Sejal Jain",
    duration: "60 Minutes",
    price: 4500,
    priceCents: 450000,
    desc: "Body awareness, grounding, a breathing practice to take home and a personal audio note.",
    tag: "Body & Breath",
  },
  {
    id: "pkg-4",
    title: "Executive Nervous System & Burnout Reset",
    practitioner: "Sejal Jain",
    duration: "75 Minutes",
    price: 5500,
    priceCents: 550000,
    desc: "Targeted somatic protocol for high-pressure executives and leaders navigating silent hyperarousal, sympathetic overload, and career dissociation.",
    tag: "Executive Track",
  },
  {
    id: "pkg-2",
    title: "1:1 Vedic Astrology & Karmic Blueprint",
    practitioner: "Archana Jain",
    duration: "60 Minutes",
    price: 4500,
    priceCents: 450000,
    desc: "Complete natal chart synthesis, Mahadasha timing, gemstone remedies, and Vastu directional alignment.",
    tag: "Sacred Lineage",
  },
  {
    id: "pkg-3",
    title: "The Dual Synergy Session",
    practitioner: "Archana & Sejal Jain",
    duration: "90 Minutes",
    price: 8500,
    priceCents: 850000,
    desc: "Mother-daughter co-facilitated session bridging cosmic astrology timing with nervous system somatic anchoring.",
    tag: "Master Sanctuary",
  }
];

export default function ServicesPage() {
  const [selectedService, setSelectedService] = useState<typeof SIGNATURE_PACKAGES[0] | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + 24 * 3600_000).toISOString().split('T')[0]
  );
  const [slots, setSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<any | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { addItem } = useCart();
  const { openCart } = useCartDrawer();

  useEffect(() => {
    if (!selectedService) return;
    setLoadingSlots(true);
    fetch(`/api/services/slots?practitioner=${encodeURIComponent(selectedService.practitioner)}&date=${selectedDate}`)
      .then(res => res.json())
      .then(data => {
        setSlots(data.slots || []);
        if (data.slots && data.slots.length > 0) {
          setSelectedSlot(data.slots[0]);
        } else {
          setSelectedSlot(null);
        }
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedService, selectedDate]);

  const handleBookSession = () => {
    if (!selectedService) return;

    addItem({
      productId: `srv_${selectedService.id}` as any,
      slug: selectedService.id,
      title: `${selectedService.title} (${selectedService.practitioner})`,
      priceCents: selectedService.priceCents,
      compareAtPriceCents: null,
      imageUrl: '/images/sessions/sound-healing-bowls.jpg',
      inventoryCount: 10,
      productType: 'service',
      bundle: null,
    });

    showSuccess(`Session with ${selectedService.practitioner} added to cart!`);
    setSelectedService(null);
    openCart();
  };

  return (
    <div className="min-h-screen bg-parchment texture-paper pt-32 pb-24 text-ink-text">
      {/* Booking Slot Modal */}
      {selectedService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 pt-20 sm:pt-4 bg-[hsl(var(--av-ink)/0.8)] backdrop-blur-md overflow-y-auto"
        >
          <div className="w-full max-w-xl bg-parchment rounded-2xl overflow-hidden shadow-2xl border border-[hsl(var(--av-gold)/0.3)] space-y-6 my-auto">
            <div className="p-6 bg-night text-parchment flex items-center justify-between border-b border-[hsl(var(--av-parchment)/0.1)]">
              <div className="space-y-1.5">
                <Badge className="bg-[hsl(var(--av-gold)/0.15)] text-gold-soft border-[hsl(var(--av-gold)/0.3)] text-[10px] uppercase font-body tracking-[0.2em]">
                  Sanctuary Calendar Synced
                </Badge>
                <h3 id="booking-modal-title" className="font-serif text-xl font-normal text-parchment">{selectedService.title}</h3>
                <p className="text-xs text-[hsl(var(--av-parchment)/0.6)] font-body">Practitioner: {selectedService.practitioner} &bull; {selectedService.duration}</p>
              </div>
              <button
                type="button"
                aria-label="Close booking modal"
                onClick={() => setSelectedService(null)}
                className="text-[hsl(var(--av-parchment)/0.6)] hover:text-parchment p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              <p className="text-xs text-mute font-body leading-relaxed bg-card/60 border border-stone/60 rounded-xl px-4 py-2.5">
                No pressure to unpack everything at once — we go at your nervous system&apos;s pace.
              </p>

              {/* Date Picker */}
              <div className="space-y-2">
                <label htmlFor="booking-date" className="text-[11px] font-medium text-mute uppercase tracking-[0.24em] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gold" /> Select Consultation Date:
                </label>
                <input
                  id="booking-date"
                  aria-label="Select Consultation Date"
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setSelectedDate(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-stone bg-card text-ink-text text-sm font-body focus:outline-none focus:ring-1 focus:ring-gold"
                />
                {(!selectedDate || selectedDate < new Date().toISOString().split('T')[0]) && (
                  <p role="alert" className="text-xs text-red-600 font-body">
                    Please choose today or a future consultation date.
                  </p>
                )}
              </div>

              {/* Slots List */}
              <div className="space-y-2">
                <label className="text-[11px] font-medium text-mute uppercase tracking-[0.24em] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gold" /> Available Time Slots (Asia/Kolkata IST):
                </label>

                {loadingSlots ? (
                  <div className="py-8 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-gold animate-spin" />
                  </div>
                ) : slots.length === 0 ? (
                  <div className="p-4 bg-card rounded-xl border border-stone text-center text-xs text-mute font-body">
                    No slots available on this date. Please pick another date.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                    {slots.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedSlot(s)}
                        className={`p-3 rounded-xl text-xs font-body font-medium text-left border transition-all flex items-center justify-between ${
                          selectedSlot?.startTime === s.startTime
                            ? 'bg-night text-gold-soft border-night shadow-xs'
                            : 'bg-card border-stone text-ink-text hover:border-[hsl(var(--av-gold)/0.4)]'
                        }`}
                      >
                        <span>{s.formattedTime}</span>
                        {selectedSlot?.startTime === s.startTime && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Summary and Confirmation Button */}
              <div className="pt-4 border-t border-stone flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-mute">Consultation Fee</p>
                  <p className="font-mono text-xl font-bold text-night tabular-nums">₹{selectedService.price.toLocaleString('en-IN')}</p>
                </div>

                <Button
                  onClick={handleBookSession}
                  disabled={!selectedSlot}
                  className="bg-gold hover:bg-gold-soft text-ink font-body text-xs font-medium uppercase tracking-[0.14em] rounded-full h-11 px-6 shadow-sm hover:shadow-[0_4px_14px_rgba(201,168,76,0.35)] transition-all active:scale-[0.98]"
                >
                  <CalendarCheck className="w-4 h-4 mr-2" /> Confirm & Add to Sanctuary
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1120px] mx-auto px-6 space-y-20">
        {/* Header */}
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-night text-gold-soft text-[11px] font-body uppercase tracking-[0.24em] border border-[hsl(var(--av-gold)/0.3)]">
            <HeartHandshake className="w-3.5 h-3.5 text-gold" /> 1:1 and Couple Sessions
          </div>
          <h1 className="av-display text-night">
            Sacred Neuro-Vedic <br />
            <span className="italic text-gold">1:1 Consultations</span>
          </h1>
          <p className="av-lede text-mute max-w-[65ch]">
            Direct 1:1 sessions with Archana Jain (Vedic Astrologer &amp; Vastu Consultant, Delhi) and Sejal Jain (Pattern Coach &amp; Wellness Coach, Delhi). Combining deep metaphysical insight with coaching, breath and sound. Every session includes an automated pre-session diagnostic brief and calendar synchronization.
          </p>
        </div>

        {/* Signature Consultation Tiers */}
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-stone pb-4">
            <h2 className="av-title text-night text-2xl md:text-3xl">1:1 Signature Consultation Tracks</h2>
            <span className="text-xs font-body tracking-wider text-mute uppercase">
              Instant Google Meet &amp; Calendar Sync
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SIGNATURE_PACKAGES.map(pkg => (
              <div
                key={pkg.id}
                className="av-card-luxury rounded-2xl p-8 flex flex-col justify-between relative group overflow-hidden"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-body font-medium uppercase tracking-[0.24em] text-gold bg-night px-2.5 py-1 rounded-full border border-[hsl(var(--av-gold)/0.3)]">
                      {pkg.tag}
                    </span>
                    <span className="text-xs font-body text-mute flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 stroke-[1.5]" /> {pkg.duration}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-normal text-night leading-snug">
                    {pkg.title}
                  </h3>

                  <p className="text-xs font-body uppercase tracking-[0.2em] text-gold">
                    Facilitator: {pkg.practitioner}
                  </p>

                  <p className="text-[13px] text-mute font-body leading-relaxed">
                    {pkg.desc}
                  </p>
                </div>

                <div className="pt-8 border-t border-stone space-y-4 mt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-2xl font-bold text-night tabular-nums">
                      ₹{pkg.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] font-body text-sage font-medium">
                      Includes diagnostic brief
                    </span>
                  </div>

                  <Button
                    onClick={() => setSelectedService(pkg)}
                    className="w-full h-11 rounded-full bg-night hover:bg-ink text-gold-soft font-body text-xs tracking-wider uppercase border border-[hsl(var(--av-gold)/0.3)] shadow-xs transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Select Date &amp; Book
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* High-Pressure Careers & Male Demographic Somatic Focus */}
        <div className="rounded-3xl border border-[hsl(var(--av-gold)/0.3)] bg-night text-parchment p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[hsl(var(--av-gold)/0.15)] text-gold-soft text-[10px] font-body uppercase tracking-[0.24em] border border-[hsl(var(--av-gold)/0.3)]">
              Executive Health &amp; Somatic De-escalation
            </div>
            <h2 className="font-serif text-2xl md:text-3xl text-parchment leading-snug">
              For High-Pressure Leaders, Executives &amp; Men in Silent Hyperarousal
            </h2>
            <p className="font-body text-sm text-[hsl(var(--av-parchment)/0.75)] leading-relaxed">
              In demanding leadership, finance, tech, and entrepreneurial roles, stress rarely manifests as panic. It manifests as silent hyperarousal: shallow upper-chest breathing, chronic jaw or shoulder bracing, hyper-rational detachment, and somatic dissociation from fatigue. You deliver at the highest level outside while feeling internally hollowed.
            </p>
            <p className="font-body text-sm text-[hsl(var(--av-parchment)/0.75)] leading-relaxed">
              Our executive somatic protocol offers breath and grounding practice with Sejal Jain, paired with strategic karmic and directional clarity with Archana Jain. Grounded, non-performative, and strictly private — designed to reset your autonomic baseline so performance ceases to come at the expense of your life.
            </p>
          </div>
        </div>

        <p className="text-sm text-mute">
          Want to learn these skills?{" "}
          <Link href="/training" className="text-gold underline">Learn with us</Link>. Please also read{" "}
          <Link href="/safety" className="text-gold underline">safety and limits</Link> before booking.
        </p>

        {SERVICE_CATEGORIES.map((category) => (
          <div key={category.slug} className="space-y-8">
            <div className="border-b border-stone pb-4">
              <span className="av-eyebrow-ink text-gold">{category.healerName}</span>
              <h2 className="av-title text-night text-2xl md:text-3xl mt-1">
                <Link href={`/services/${category.slug}`}>{category.name}</Link>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getServicesByCategory(category.slug).map((srv) => (
                <Link
                  key={srv.slug}
                  href={`/services/${srv.slug}`}
                  className="rounded-2xl border border-stone bg-card p-6 transition-colors hover:border-[hsl(var(--av-gold)/0.6)]"
                >
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{srv.shortDesc}</p>
                  <h3 className="mt-2 font-serif text-xl text-night">{srv.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-mute">{srv.whatItIs}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

