"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ArrowLeft,
  ShieldCheck,
  Heart,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Flame,
} from 'lucide-react'
import LeadMagnetCTA from '@/components/LeadMagnetCTA'
import { computeVedicChart, type VedicChartResult } from '@/lib/astrology/vedicEngine'
import {
  resolveCityCoords,
  checkDoshas,
  computeGunMilan,
  SIGN_SYMBOLS,
  type DoshaReport,
  type GunMilanResult,
} from '@/lib/astrology/kundliHelpers'
import { NorthIndianChart } from '@/components/astrology/NorthIndianChart'
import { cn } from '@/lib/utils'

interface BirthInput {
  name: string
  dob: string
  tob: string
  city: string
}

const EMPTY_INPUT: BirthInput = { name: '', dob: '', tob: '12:00', city: '' }

export default function KundliCheckerPage() {
  const [mode, setMode] = useState<'dosha' | 'milan'>('dosha')

  // Single Dosha Check state
  const [person, setPerson] = useState<BirthInput>(EMPTY_INPUT)
  const [singleResult, setSingleResult] = useState<{
    chart: VedicChartResult
    doshas: DoshaReport
    cityLabel: string
  } | null>(null)

  // Kundli Milan state
  const [partnerA, setPartnerA] = useState<BirthInput>({ ...EMPTY_INPUT })
  const [partnerB, setPartnerB] = useState<BirthInput>({ ...EMPTY_INPUT })
  const [milanResult, setMilanResult] = useState<{
    chartA: VedicChartResult
    chartB: VedicChartResult
    doshasA: DoshaReport
    doshasB: DoshaReport
    milan: GunMilanResult
  } | null>(null)

  const runDoshaCheck = () => {
    if (!person.dob || !person.city) return
    const coords = resolveCityCoords(person.city)
    const chart = computeVedicChart({
      dob: person.dob,
      timeOfBirth: person.tob || '12:00',
      lat: coords.lat,
      lng: coords.lng,
    })
    const doshas = checkDoshas(chart)
    setSingleResult({ chart, doshas, cityLabel: coords.label })
  }

  const runGunMilan = () => {
    if (!partnerA.dob || !partnerB.dob) return
    const coordsA = resolveCityCoords(partnerA.city || 'Delhi')
    const coordsB = resolveCityCoords(partnerB.city || 'Delhi')
    const chartA = computeVedicChart({
      dob: partnerA.dob,
      timeOfBirth: partnerA.tob || '12:00',
      lat: coordsA.lat,
      lng: coordsA.lng,
    })
    const chartB = computeVedicChart({
      dob: partnerB.dob,
      timeOfBirth: partnerB.tob || '12:00',
      lat: coordsB.lat,
      lng: coordsB.lng,
    })
    const doshasA = checkDoshas(chartA)
    const doshasB = checkDoshas(chartB)
    const milan = computeGunMilan(chartA, chartB)
    setMilanResult({ chartA, chartB, doshasA, doshasB, milan })
  }

  return (
    <div className="min-h-screen bg-white pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex items-center justify-between gap-4 mb-10">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Tools
          </Link>
          <Link
            href="/tools/kundli"
            className="text-xs font-black uppercase tracking-widest text-amber-600 hover:text-amber-700"
          >
            Open Full Kundli Generator →
          </Link>
        </div>

        <div className="space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-black uppercase tracking-widest">
            <ShieldCheck className="w-3.5 h-3.5" /> Vedic Kundli Checker
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">
            Kundli Dosha &amp; Compatibility Checker
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed max-w-2xl">
            Check your birth chart for Mangal Dosha, Kaal Sarp Dosha, Saturn Sade Sati &amp; Pitra Dosha — or run a 36-point Ashtakoota Gun Milan compatibility check.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 mb-10">
          <button
            type="button"
            onClick={() => setMode('dosha')}
            className={cn(
              'px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2',
              mode === 'dosha'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <Flame className="w-4 h-4" /> Dosha &amp; Sade Sati Check
          </button>
          <button
            type="button"
            onClick={() => setMode('milan')}
            className={cn(
              'px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2',
              mode === 'milan'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <Heart className="w-4 h-4" /> Kundli Milan (36 Gunas)
          </button>
        </div>

        {mode === 'dosha' && (
          <div className="space-y-10">
            <div className="p-8 bg-slate-50 rounded-[40px] space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Full Name
                  </label>
                  <Input
                    value={person.name}
                    onChange={(e) => setPerson((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your name"
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Date of Birth *
                  </label>
                  <Input
                    type="date"
                    value={person.dob}
                    onChange={(e) => setPerson((p) => ({ ...p, dob: e.target.value }))}
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Time of Birth
                  </label>
                  <Input
                    type="time"
                    value={person.tob}
                    onChange={(e) => setPerson((p) => ({ ...p, tob: e.target.value }))}
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Birth City *
                  </label>
                  <Input
                    value={person.city}
                    onChange={(e) => setPerson((p) => ({ ...p, city: e.target.value }))}
                    placeholder="e.g. Delhi, Mumbai, Bengaluru"
                    className="h-12 rounded-xl"
                  />
                </div>
              </div>
              <Button
                onClick={runDoshaCheck}
                disabled={!person.dob || !person.city}
                className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black font-bold"
              >
                <Sparkles className="w-4 h-4 mr-2" /> Check My Kundli Doshas
              </Button>
            </div>

            {singleResult && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                  <div className="lg:col-span-2 p-6 bg-slate-50 rounded-[32px] flex flex-col items-center">
                    <NorthIndianChart
                      risingSign={singleResult.chart.risingSign}
                      moonSign={singleResult.chart.moonSign}
                      planets={singleResult.chart.planets}
                      title={
                        person.name
                          ? `${person.name} · ${singleResult.cityLabel}`
                          : singleResult.cityLabel
                      }
                    />
                    <div className="mt-4 text-center space-y-1">
                      <p className="text-xs font-bold text-slate-700">
                        Lagna: {SIGN_SYMBOLS[singleResult.chart.risingSign || singleResult.chart.moonSign]}{' '}
                        {singleResult.chart.risingSign || singleResult.chart.moonSign} · Moon:{' '}
                        {singleResult.chart.moonSign}
                      </p>
                      <p className="text-xs text-slate-500">
                        Nakshatra: {singleResult.chart.nakshatra} (Pada {singleResult.chart.nakshatraPada})
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-3 grid grid-cols-1 gap-4">
                    {/* Mangal Dosha */}
                    <div
                      className={cn(
                        'p-6 rounded-[28px] border space-y-2',
                        singleResult.doshas.mangalDosha.present
                          ? 'bg-rose-50/70 border-rose-200'
                          : 'bg-emerald-50/60 border-emerald-200'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">Mangal Dosha (Manglik)</h3>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full',
                            singleResult.doshas.mangalDosha.present
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          )}
                        >
                          {singleResult.doshas.mangalDosha.present ? (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {singleResult.doshas.mangalDosha.severity}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{singleResult.doshas.mangalDosha.summary}</p>
                      {singleResult.doshas.mangalDosha.severity !== 'None' && (
                        <p className="text-xs text-slate-500 pt-1">
                          <strong>Remedy:</strong> {singleResult.doshas.mangalDosha.remedy}
                        </p>
                      )}
                    </div>

                    {/* Kaal Sarp Dosha */}
                    <div
                      className={cn(
                        'p-6 rounded-[28px] border space-y-2',
                        singleResult.doshas.kaalSarpDosha.present
                          ? 'bg-amber-50 border-amber-200'
                          : 'bg-emerald-50/60 border-emerald-200'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">Kaal Sarp Dosha</h3>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full',
                            singleResult.doshas.kaalSarpDosha.present
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          )}
                        >
                          {singleResult.doshas.kaalSarpDosha.present ? 'Present' : 'Not Present'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{singleResult.doshas.kaalSarpDosha.summary}</p>
                    </div>

                    {/* Sade Sati */}
                    <div
                      className={cn(
                        'p-6 rounded-[28px] border space-y-2',
                        singleResult.doshas.sadeSati.active
                          ? 'bg-indigo-50 border-indigo-200'
                          : 'bg-slate-50 border-slate-200'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">Shani Sade Sati Status</h3>
                        <span
                          className={cn(
                            'text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full',
                            singleResult.doshas.sadeSati.active
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-200 text-slate-700'
                          )}
                        >
                          {singleResult.doshas.sadeSati.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{singleResult.doshas.sadeSati.summary}</p>
                      <p className="text-xs text-slate-500">
                        <strong>Guidance:</strong> {singleResult.doshas.sadeSati.remedy}
                      </p>
                    </div>

                    {/* Pitra Dosha */}
                    <div className="p-6 rounded-[28px] border bg-slate-50 border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">Pitra Dosha Indicators</h3>
                        <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-slate-200 text-slate-700">
                          {singleResult.doshas.pitraDosha.present ? 'Indicated' : 'Clear'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{singleResult.doshas.pitraDosha.summary}</p>
                    </div>
                  </div>
                </div>

                <LeadMagnetCTA
                  tool="Kundli Checker (Dosha)"
                  result={`Mangal: ${singleResult.doshas.mangalDosha.severity} | Kaal Sarp: ${singleResult.doshas.kaalSarpDosha.present ? 'Yes' : 'No'} | Sade Sati: ${singleResult.doshas.sadeSati.phase}`}
                  title="Get Your Personalized Dosha Remedy Plan — Free"
                  subtitle="Receive a custom Neuro-Vedic remedy guide combining mantra, crystal alignment, and nervous-system regulation from Archana & Sejal Jain."
                  theme="light"
                  goalLabel="Recommended Remedy Plan"
                  goals={[
                    'Dosha Balancing & Mantra Guide (Free)',
                    'Mangal & Relationship Harmony Protocol',
                    'Sade Sati & Transit Protection Plan',
                    '1:1 Vedic Astrology Consultation',
                  ]}
                  defaultGoal={
                    singleResult.doshas.mangalDosha.severity !== 'None'
                      ? 'Mangal & Relationship Harmony Protocol'
                      : singleResult.doshas.sadeSati.phase !== 'None'
                        ? 'Sade Sati & Transit Protection Plan'
                        : 'Dosha Balancing & Mantra Guide (Free)'
                  }
                  customFields={[
                    {
                      name: 'concernArea',
                      label: 'Primary Concern',
                      type: 'select',
                      options: ['Marriage Delay / Compatibility', 'Career & Financial Stability', 'Mental Peace & Anxiety', 'General Dosha Check'],
                      defaultValue: 'Marriage Delay / Compatibility',
                    },
                    {
                      name: 'preferredRemedy',
                      label: 'Preferred Remedy Style',
                      type: 'toggle',
                      options: ['Mantras & Rituals', 'Crystals & Lifestyle'],
                      defaultValue: 'Mantras & Rituals',
                    },
                  ]}
                  ctaText="Get My Dosha Remedy Plan"
                  successTitle="Your Personalized Dosha Remedy Plan is on its way!"
                  primaryOffer={{ label: 'Book Astrology Consultation', href: '/services/vedic-astrology-deep-dive' }}
                  secondaryOffer={{ label: 'View Remedy Crystals', href: '/shop' }}
                />
              </div>
            )}
          </div>
        )}

        {mode === 'milan' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: 'Partner 1', state: partnerA, setter: setPartnerA },
                { label: 'Partner 2', state: partnerB, setter: setPartnerB },
              ].map(({ label, state, setter }) => (
                <div key={label} className="p-7 bg-slate-50 rounded-[32px] space-y-4">
                  <h3 className="font-serif font-bold text-xl text-slate-900">{label}</h3>
                  <div className="space-y-3">
                    <Input
                      value={state.name}
                      onChange={(e) => setter((s) => ({ ...s, name: e.target.value }))}
                      placeholder="Name"
                      className="h-11 rounded-xl"
                    />
                    <Input
                      type="date"
                      value={state.dob}
                      onChange={(e) => setter((s) => ({ ...s, dob: e.target.value }))}
                      className="h-11 rounded-xl"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        type="time"
                        value={state.tob}
                        onChange={(e) => setter((s) => ({ ...s, tob: e.target.value }))}
                        className="h-11 rounded-xl"
                      />
                      <Input
                        value={state.city}
                        onChange={(e) => setter((s) => ({ ...s, city: e.target.value }))}
                        placeholder="Birth City"
                        className="h-11 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button
              onClick={runGunMilan}
              disabled={!partnerA.dob || !partnerB.dob}
              className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black font-bold"
            >
              <Heart className="w-4 h-4 mr-2" /> Calculate 36-Point Gun Milan
            </Button>

            {milanResult && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-10 bg-slate-900 rounded-[40px] text-white text-center space-y-4">
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-400">
                    Ashtakoota Compatibility Score
                  </p>
                  <div className="text-6xl font-serif font-bold text-white">
                    {milanResult.milan.total} <span className="text-2xl text-slate-400">/ 36</span>
                  </div>
                  <p className="text-xl font-serif text-amber-200">{milanResult.milan.verdict}</p>
                  <div className="flex flex-wrap justify-center gap-4 pt-2 text-xs text-slate-300">
                    <span>
                      {partnerA.name || 'Partner 1'}: {milanResult.chartA.moonSign} Moon ·{' '}
                      {milanResult.chartA.nakshatra}
                    </span>
                    <span>•</span>
                    <span>
                      {partnerB.name || 'Partner 2'}: {milanResult.chartB.moonSign} Moon ·{' '}
                      {milanResult.chartB.nakshatra}
                    </span>
                  </div>
                </div>

                {/* 8 Koota Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {milanResult.milan.kootas.map((k) => (
                    <div key={k.name} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">{k.name}</span>
                        <span className="font-mono text-xs font-bold text-amber-600">
                          {k.score}/{k.max}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full"
                          style={{ width: `${(k.score / k.max) * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500">{k.meaning}</p>
                    </div>
                  ))}
                </div>

                {/* Manglik & Nadi Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 rounded-3xl bg-amber-50 border border-amber-100 space-y-1.5">
                    <h4 className="font-bold text-slate-900 text-sm">Manglik Compatibility</h4>
                    <p className="text-sm text-slate-600">
                      {partnerA.name || 'Partner 1'}:{' '}
                      <strong>{milanResult.doshasA.mangalDosha.severity}</strong> ·{' '}
                      {partnerB.name || 'Partner 2'}:{' '}
                      <strong>{milanResult.doshasB.mangalDosha.severity}</strong>.
                      {milanResult.doshasA.mangalDosha.present === milanResult.doshasB.mangalDosha.present
                        ? ' Balanced Martian energy between both charts.'
                        : ' Asymmetric Mars placement — recommended to review Synastry & Dasha timing.'}
                    </p>
                  </div>
                  <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <h4 className="font-bold text-slate-900 text-sm">Nadi &amp; Bhakoot Check</h4>
                    <p className="text-sm text-slate-600">
                      {milanResult.milan.nadiDosha
                        ? 'Nadi Dosha is indicated (same Nadi) — traditional remedies or Nakshatra Pada check advised.'
                        : 'Nadi is clear (8/8 points) — strong physiological & energetic resonance.'}
                    </p>
                  </div>
                </div>

                <LeadMagnetCTA
                  tool="Kundli Milan"
                  result={`Gun Milan: ${milanResult.milan.total}/36 (${milanResult.milan.verdict})`}
                  title="Get Your Full Relationship Synastry Report — Free"
                  subtitle="Receive a deep-dive compatibility synthesis covering emotional temperament, communication, and timing from Archana Jain."
                  theme="light"
                  goalLabel="Recommended Compatibility Plan"
                  goals={[
                    'Full Relationship Synastry Report (Free)',
                    'Nadi / Bhakoot Remedy Guidance',
                    '1:1 Pre-Marriage Compatibility Consultation',
                  ]}
                  defaultGoal={
                    milanResult.milan.total < 18
                      ? 'Nadi / Bhakoot Remedy Guidance'
                      : milanResult.milan.total < 25
                        ? '1:1 Pre-Marriage Compatibility Consultation'
                        : 'Full Relationship Synastry Report (Free)'
                  }
                  customFields={[
                    {
                      name: 'relationshipStage',
                      label: 'Relationship Stage',
                      type: 'select',
                      options: ['Exploring / Talking', 'Committed / Engaged', 'Married'],
                      defaultValue: 'Exploring / Talking',
                    },
                    {
                      name: 'focusArea',
                      label: 'Key Focus',
                      type: 'select',
                      options: ['Overall Match & Timing', 'Communication & Emotional Bond', 'Family & Long-Term Stability'],
                      defaultValue: 'Overall Match & Timing',
                    },
                  ]}
                  ctaText="Get My Synastry Report"
                  successTitle="Your Relationship Synastry Report is on its way!"
                  primaryOffer={{ label: 'Book Couple Mediation / Match', href: '/services/spiritual-couple-mediation' }}
                  secondaryOffer={{ label: 'View Harmony Crystals', href: '/shop' }}
                />
              </div>
            )}
          </div>
        )}

        <div className="mt-12 p-8 bg-orange-50 rounded-[32px] border border-orange-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-bold text-slate-900 mb-1">Need a 1:1 Vedic Astrology Deep-Dive?</h3>
            <p className="text-sm text-slate-500">
              Book a private consultation with Archana Jain for complete chart synthesis, remedies, and timing.
            </p>
          </div>
          <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shrink-0 h-12 px-8">
            <Link href="/services">
              Explore Services <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
