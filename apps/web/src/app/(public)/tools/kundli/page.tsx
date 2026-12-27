"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Sun, Star, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react'
import LeadMagnetCTA from '@/components/LeadMagnetCTA'
import { computeVedicChart, type VedicChartResult } from '@/lib/astrology/vedicEngine'
import {
  resolveCityCoords,
  SIGN_SYMBOLS,
  PLANET_DISPLAY,
  detectYogas,
} from '@/lib/astrology/kundliHelpers'
import { NorthIndianChart } from '@/components/astrology/NorthIndianChart'

export default function KundliPage() {
  const [form, setForm] = useState({ name: '', dob: '', tob: '', city: '' })
  const [chart, setChart] = useState<VedicChartResult | null>(null)
  const [cityLabel, setCityLabel] = useState('')

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const generate = () => {
    if (!form.dob || !form.tob || !form.city) return
    const coords = resolveCityCoords(form.city)
    setCityLabel(coords.label)
    const res = computeVedicChart({
      dob: form.dob,
      timeOfBirth: form.tob,
      lat: coords.lat,
      lng: coords.lng,
    })
    setChart(res)
  }

  const lagna = chart?.risingSign || chart?.moonSign || ''
  const yogas = chart ? detectYogas(chart.planets) : []
  const currentDasha = chart?.dashaTimeline.find((d) => d.isCurrent) || chart?.dashaTimeline[0]

  return (
    <div className="min-h-screen bg-white pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6">
        <div className="flex items-center justify-between gap-4 mb-10">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Tools
          </Link>
          <Link
            href="/tools/kundli-checker"
            className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 text-xs font-black uppercase tracking-widest transition-colors"
          >
            <ShieldCheck className="w-4 h-4" /> Check Doshas & Gun Milan
          </Link>
        </div>

        <div className="space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-black uppercase tracking-widest">
            <Sun className="w-3 h-3" /> Vedic Astrology · Lahiri Ayanamsa
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">Kundli Generator</h1>
          <p className="text-lg text-slate-500 leading-relaxed max-w-xl">
            Enter your birth details to compute your sidereal Vedic birth chart (Janam Kundli), Lagna, Nakshatra, and Vimshottari Dasha.
          </p>
        </div>

        <div className="p-8 bg-slate-50 rounded-[40px] space-y-6 mb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="kundli-name" className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Full Name
              </label>
              <Input
                id="kundli-name"
                name="name"
                value={form.name}
                onChange={set('name')}
                placeholder="Your name"
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="kundli-dob" className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Date of Birth
              </label>
              <Input
                id="kundli-dob"
                name="dob"
                type="date"
                value={form.dob}
                onChange={set('dob')}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="kundli-tob" className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Time of Birth
              </label>
              <Input
                id="kundli-tob"
                name="tob"
                type="time"
                value={form.tob}
                onChange={set('tob')}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="kundli-city" className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Birth City
              </label>
              <Input
                id="kundli-city"
                name="city"
                value={form.city}
                onChange={set('city')}
                placeholder="e.g. Mumbai, Delhi, Bengaluru"
                className="h-12 rounded-xl"
              />
            </div>
          </div>
          <Button
            onClick={generate}
            disabled={!form.dob || !form.tob || !form.city}
            className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black font-bold"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Generate Kundli
          </Button>
        </div>

        {chart && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Lagna (Ascendant)', value: `${SIGN_SYMBOLS[lagna] || ''} ${lagna}` },
                { label: 'Moon Sign (Rasi)', value: `${SIGN_SYMBOLS[chart.moonSign] || ''} ${chart.moonSign}` },
                { label: 'Sun Sign', value: `${SIGN_SYMBOLS[chart.sunSign] || ''} ${chart.sunSign}` },
                { label: 'Nakshatra', value: `${chart.nakshatra} (P${chart.nakshatraPada})` },
              ].map((item) => (
                <div key={item.label} className="p-5 bg-orange-50 rounded-2xl border border-orange-100 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-orange-400 mb-1">
                    {item.label}
                  </p>
                  <p className="font-bold text-slate-900 text-sm">{item.value}</p>
                </div>
              ))}
            </div>

            {/* North Indian Diamond Chart + Planetary Positions */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
              <div className="lg:col-span-2 p-6 bg-slate-50 rounded-[32px] flex flex-col items-center">
                <NorthIndianChart
                  risingSign={chart.risingSign}
                  moonSign={chart.moonSign}
                  planets={chart.planets}
                  title={form.name ? `${form.name} · ${cityLabel}` : cityLabel}
                />
                <p className="text-[11px] text-slate-400 mt-2">
                  Lahiri Ayanamsa: {chart.ayanamsa}°
                </p>
              </div>

              <div className="lg:col-span-3 bg-slate-50 rounded-[32px] overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-orange-500" /> Planetary Positions (Sidereal)
                  </h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {chart.planets.map((p) => (
                    <div key={p.name} className="flex items-center justify-between px-6 py-3.5 text-sm">
                      <span className="font-bold text-slate-700 w-28">
                        {PLANET_DISPLAY[p.name] || p.name}
                      </span>
                      <span className="text-slate-600">
                        {SIGN_SYMBOLS[p.sign] || ''} {p.sign}
                      </span>
                      <span className="text-slate-400 text-xs">{p.signDegree}°</span>
                      <span className="text-slate-400 text-xs hidden sm:block">
                        {p.nakshatra} · H{p.house}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Yogas & Dasha */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-amber-50 rounded-[32px] border border-amber-100 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-widest">
                  Yogas Detected
                </h3>
                {yogas.length > 0 ? (
                  yogas.map((y) => (
                    <div key={y.name} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="text-sm font-bold text-slate-800">{y.name}</span>
                      </div>
                      <p className="text-xs text-slate-600 pl-6">{y.desc}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    Your chart expresses balanced planetary placements without dominant classical Raja/Mahapurusha yogas.
                  </p>
                )}
              </div>
              <div className="p-6 bg-slate-900 rounded-[32px] space-y-4 text-white">
                <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400">
                  Current Vimshottari Dasha
                </h3>
                <p className="text-2xl font-serif font-bold">
                  {currentDasha
                    ? `${currentDasha.mahadasha} Mahadasha · ${currentDasha.antardasha} Antardasha`
                    : `${chart.nakshatraLord} Mahadasha`}
                </p>
                {currentDasha && (
                  <p className="text-xs text-amber-300/80 font-mono">
                    {currentDasha.startDate} → {currentDasha.endDate}
                  </p>
                )}
                <p className="text-slate-400 text-sm leading-relaxed">
                  Your current planetary period shapes the karmic themes, nervous-system pace, and opportunities of this chapter.
                </p>
              </div>
            </div>

            <LeadMagnetCTA
              tool="Kundli"
              result={`${lagna} Lagna / ${chart.moonSign} Moon / ${chart.nakshatra} / ${currentDasha?.mahadasha || chart.nakshatraLord} Dasha`}
              title="Get Your Full Kundli Report — Free"
              subtitle="Receive your complete birth chart interpretation: planetary strengths, current dasha predictions, yoga analysis, and remedies tailored to your chart."
              theme="light"
              goalLabel="Recommended Astrology Plan"
              goals={[
                'Complete Natal Chart & Dasha Synthesis (Free)',
                'Career, Wealth & Rajyoga Analysis',
                'Marriage & Relationship Timing Plan',
                '1:1 Birth Chart Reading with Archana Jain',
              ]}
              defaultGoal="Complete Natal Chart & Dasha Synthesis (Free)"
              customFields={[
                {
                  name: 'primaryQuestion',
                  label: 'Primary Question Area',
                  type: 'select',
                  options: ['Career & Business', 'Marriage & Relationships', 'Health & Vitality', 'Spiritual Growth & Purpose'],
                  defaultValue: 'Career & Business',
                },
                {
                  name: 'birthTimeAccuracy',
                  label: 'Birth Time Accuracy',
                  type: 'select',
                  options: ['Exact (Birth Certificate)', 'Approximate (±15 mins)', 'Unsure / Needs Rectification'],
                  defaultValue: 'Exact (Birth Certificate)',
                },
              ]}
              ctaText="Get My Kundli Report"
              successTitle="Your personalised Kundli report is on its way!"
              primaryOffer={{ label: 'Book Birth Chart Reading', href: '/services/1-on-1-vedic-astrology-karmic-blueprint' }}
              secondaryOffer={{ label: 'View Gemstone Remedies', href: '/shop' }}
            />

            <div className="p-8 bg-orange-50 rounded-[32px] border border-orange-100 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Want to check Doshas or Compatibility?</h3>
                <p className="text-sm text-slate-500">
                  Run a Mangal Dosha, Kaal Sarp, Sade Sati, or 36-point Kundli Milan check, or book a 1:1 reading with Archana Jain.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Button asChild variant="outline" className="rounded-xl font-bold h-12 px-6 border-orange-200 text-orange-700 hover:bg-orange-100">
                  <Link href="/tools/kundli-checker">Kundli Checker</Link>
                </Button>
                <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold h-12 px-8">
                  <Link href="/contact">
                    Book Reading <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
