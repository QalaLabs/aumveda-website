"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Phone, MapPin, Send, Sparkles, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";
import { trackMetaLead } from "@/lib/tracking/meta-pixel";
import { useLeadDraft } from "@/hooks/useLeadDraft";
import { CONTACT_PHONE, CONTACT_PHONE_DISPLAY } from "@/lib/contact";

const SERVICES = [
  { value: "", label: "Select a service…" },
  // Sejal Jain — Psychological
  { value: "cbt", label: "CBT (Cognitive Reframing System)" },
  { value: "hypnosis", label: "Hypnosis — Subconscious Rewiring" },
  { value: "sound-therapy", label: "Sound Therapy — Frequency Regulation" },
  { value: "breathwork", label: "Breathwork — Nervous System Reset" },
  { value: "talk-therapy", label: "Talk Therapy — Conscious Processing" },
  { value: "bioresonance", label: "Bioresonance Frequency Therapy" },
  { value: "behavior-dosing", label: "Behavior Dosing — Daily Healing Protocol" },
  // Archana Jain — Cosmic
  { value: "astrology", label: "Astrology — Vedic + Western Synthesis" },
  { value: "tarot", label: "Tarot / Angel Cards — Intuitive Guidance" },
  { value: "vastu", label: "Vastu Shastra — Space Harmonisation" },
  { value: "relationship", label: "Relationship Counselling" },
  { value: "couple-mediation", label: "Couple Mediation (Divorce / Separation)" },
  { value: "performance-coaching", label: "Performance Coaching" },
  { value: "life-coaching", label: "Life Coaching" },
  { value: "crystal-ball", label: "Crystal Ball Gazing" },
  { value: "past-life", label: "Past Life Regression" },
  { value: "feng-shui", label: "Feng Shui" },
  { value: "unwind-rewind", label: "Unwind, Rewind and Pause" },
  { value: "classes", label: "Classes — Morning / Evening" },
  { value: "learn-tarot", label: "Learn — Tarot Card Reading" },
  { value: "learn-sound-healing", label: "Learn — Sound Healing" },
  { value: "learn-breathwork", label: "Learn — Breathwork Facilitation" },
  // Programs
  { value: "21-day-synthesis", label: "The 21-Day Synthesis Program" },
  { value: "cosmic-alignment", label: "The Cosmic Alignment (3-Month)" },
  { value: "executive-sanctuary", label: "Executive Sanctuary — Elite Program" },
  // Events
  { value: "retreat", label: "Retreat / Immersion" },
  { value: "corporate-wellness", label: "Corporate Wellness" },
  { value: "workshop", label: "Workshop / Micro-Immersion" },
  // General
  { value: "discovery-call", label: "Discovery Call — Not sure yet" },
]

const SERVICE_PARAM_MAP: Record<string, string> = {
  astrology: "astrology",
  tarot: "tarot",
  vastu: "vastu",
  "vastu-consultation": "vastu",
  "vastu-shastra": "vastu",
  relationship: "relationship",
  "couple-mediation": "couple-mediation",
  "performance-coaching": "performance-coaching",
  "life-coaching": "life-coaching",
  "crystal-ball": "crystal-ball",
  "past-life": "past-life",
  "feng-shui": "feng-shui",
  "unwind-rewind": "unwind-rewind",
  classes: "classes",
  "learn-tarot": "learn-tarot",
  "learn-sound-healing": "learn-sound-healing",
  "learn-breathwork": "learn-breathwork",
  crystallomancy: "crystal-ball",
  cbt: "cbt",
  hypnosis: "hypnosis",
  "sound-therapy": "sound-therapy",
  sound: "sound-therapy",
  breathwork: "breathwork",
  "talk-therapy": "talk-therapy",
  bioresonance: "bioresonance",
  "behavior-dosing": "behavior-dosing",
  "21-day": "21-day-synthesis",
  "cosmic-alignment": "cosmic-alignment",
  "executive-sanctuary": "executive-sanctuary",
  retreat: "retreat",
  "corporate-wellness": "corporate-wellness",
  workshop: "workshop",
  discovery: "discovery-call",
  kundli: "astrology",
  numerology: "astrology",
  mbti: "cbt",
  "answer-book": "discovery-call",
}

function ServiceSelector({ service, setService }: { service: string; setService: (v: string) => void }) {
  const searchParams = useSearchParams()

  useEffect(() => {
    const param = searchParams?.get("service")?.toLowerCase() ?? ""
    if (param && SERVICE_PARAM_MAP[param]) {
      setService(SERVICE_PARAM_MAP[param])
    }
  }, [searchParams, setService])

  return (
    <select
      id="service"
      value={service}
      onChange={e => setService(e.target.value)}
      className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm focus:ring-2 focus:ring-amber-500 outline-none bg-white"
    >
      {SERVICES.map(s => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  )
}

const Contact = () => {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [service, setService] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState("")

  const { draftId, clearDraft } = useLeadDraft({
    enabled: !submitted,
    tool: 'contact_form',
    source: 'contact_page',
    data: {
      name,
      email,
      phone,
      goal: service || 'general_inquiry',
      message,
      result: service || 'discovery',
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError("")
    if (!name.trim()) {
      setFormError("Please enter your full name.")
      return
    }
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.")
      return
    }
    if (!message.trim()) {
      setFormError("Please enter a brief message before sending.")
      return
    }
    setSubmitting(true)
    try {
      const meta = trackMetaLead({
        leadSource: 'contact_page',
        tool: 'contact_form',
        goal: service || 'general_inquiry',
        result: service || 'discovery',
        contentName: service || 'Sanctuary Contact',
        contentCategory: 'contact_inquiry',
        customEventName: 'ContactLead',
      })
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          goal: service || 'general_inquiry',
          message,
          tool: 'contact_form',
          result: service || 'discovery',
          source: 'contact_page',
          draftId,
          eventId: meta.eventId,
          customEventId: meta.customEventId,
          fbp: meta.fbp,
          fbc: meta.fbc,
          eventSourceUrl: meta.eventSourceUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed to send')
      clearDraft()
      setSubmitted(true)
      showSuccess("Your message has been sent to our sanctuary.")
    } catch {
      setFormError("Could not send your message. Please try again.")
      showError("Could not send your message. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          <header className="max-w-3xl space-y-6">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-slate-900 leading-tight">
              Begin Your <br />
              <span className="text-amber-600">Transformation</span>
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed">
              Whether you seek psychological clarity, cosmic guidance, or vibrational healing,
              we are here to guide you home.
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-5 space-y-12">
              <div className="space-y-8">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-night" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Call Us</h4>
                    <p className="text-slate-500">
                      <a href={`tel:+${CONTACT_PHONE}`} className="hover:underline">
                        {CONTACT_PHONE_DISPLAY}
                      </a>
                    </p>
                    <a
                      href={`https://wa.me/${CONTACT_PHONE}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-slate-500 underline"
                    >
                      Message us on WhatsApp
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Where We Work</h4>
                    <p className="text-slate-500">Delhi, and online</p>
                  </div>
                </div>
              </div>

              <Card className="border-none shadow-xl bg-slate-900 text-white rounded-[32px] overflow-hidden">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Sparkles className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-widest">Consultation Hours</span>
                  </div>
                  <div className="space-y-2 text-sm text-slate-400">
                    <div className="flex justify-between">
                      <span>Mon - Fri</span>
                      <span className="text-white font-bold">10:00 AM - 7:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Saturday</span>
                      <span className="text-white font-bold">11:00 AM - 4:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sunday</span>
                      <span className="text-rose-400 font-bold">Closed for Reflection</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-7">
              <Card className="border-none shadow-2xl rounded-[48px] bg-white p-8 md:p-12">
                {submitted ? (
                  <div className="py-10 text-center space-y-6">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                        We&apos;ve Received Your Request, {name}
                      </h2>
                      <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                        A wellness coordinator from Archana &amp; Sejal&apos;s team will reach out to <strong>{email}</strong>{phone ? ` (and WhatsApp ${phone})` : ''} within 24 hours.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                      <Button asChild className="h-12 rounded-2xl bg-slate-900 hover:bg-black text-amber-400 font-bold text-xs px-6">
                        <Link href="/assess">
                          Take 2-Min Assessment Now <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="h-12 rounded-2xl border-slate-200 font-bold text-xs px-6">
                        <Link href="/shop">Explore Crystal Sanctuary</Link>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-8">
                    {formError && (
                      <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {formError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="Your name"
                          className="rounded-xl h-12 border-slate-200"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="rounded-xl h-12 border-slate-200"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">WhatsApp / Phone (for faster response)</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="rounded-xl h-12 border-slate-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="service">Interested Service</Label>
                      <Suspense fallback={
                        <select className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm bg-white">
                          <option>Select a service…</option>
                        </select>
                      }>
                        <ServiceSelector service={service} setService={setService} />
                      </Suspense>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Your Message</Label>
                      <Textarea
                        id="message"
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        placeholder="How can we guide you?"
                        className="min-h-[150px] rounded-2xl border-slate-200"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-14 bg-slate-900 hover:bg-black text-amber-400 rounded-2xl font-bold text-lg shadow-xl shadow-slate-200"
                    >
                      {submitting ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Sending...</>
                      ) : (
                        <><Send className="w-5 h-5 mr-2" /> Send Message</>
                      )}
                    </Button>
                  </form>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact;
