'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useLeadDraft } from '@/hooks/useLeadDraft'
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Clock,
  HeartHandshake,
  Calendar,
  ShoppingBag,
  BrainCircuit,
  Moon,
  Flame,
  Compass,
  Loader2,
  Lock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { showError, showSuccess } from '@/utils/toast'
import { trackMetaLead } from '@/lib/tracking/meta-pixel'

const GOALS = [
  {
    id: 'nervous-system',
    title: 'Regulate Nervous System & Burnout',
    desc: 'Calm chronic hyperarousal, high-functioning anxiety, and executive fatigue.',
    icon: BrainCircuit,
    recommendedBundle: 'Pyrite Abundance + Executive Somatic Reset',
    recommendedCrystal: 'Raw Pyrite Cluster (528 Hz)',
    recommendedSession: 'Executive Nervous System & Burnout Reset (Sejal Jain)',
  },
  {
    id: 'deep-sleep',
    title: 'Restore Deep, Unbroken Sleep',
    desc: 'End midnight rumination and build a wind-down ritual your body trusts.',
    icon: Moon,
    recommendedBundle: 'Amethyst Intuition + Vedic Natal Blueprint',
    recommendedCrystal: 'Deep Amethyst Geode (432 Hz)',
    recommendedSession: '1:1 Somatic & Nervous System Session (Sejal Jain)',
  },
  {
    id: 'emotional-release',
    title: 'Release Emotional & Pattern Loops',
    desc: 'Metabolize grief, relationship blocks, or recurring subconscious patterns.',
    icon: Flame,
    recommendedBundle: 'Tourmaline Talisman + Dual Synergy Sanctuary',
    recommendedCrystal: 'Black Tourmaline & Smoky Quartz',
    recommendedSession: 'The Dual Synergy Session (Archana & Sejal)',
  },
  {
    id: 'cosmic-clarity',
    title: 'Vedic Timing & Life Direction',
    desc: 'Align career, relationships, and Vastu space with your Jyotish blueprint.',
    icon: Compass,
    recommendedBundle: 'Amethyst Intuition + Vedic Natal Blueprint',
    recommendedCrystal: 'Labradorite & Amethyst Altar Set',
    recommendedSession: '1:1 Vedic Astrology & Karmic Blueprint (Archana Jain)',
  },
]

const STATES = [
  {
    id: 'wired',
    label: 'Wired & Exhausted',
    detail: 'Mind races even when my body is tired; hard to switch off.',
  },
  {
    id: 'overthinking',
    label: 'Overthinking at Night',
    detail: 'Sleep feels light or delayed; wake up feeling unrefreshed.',
  },
  {
    id: 'stuck',
    label: 'Heavy & Energetically Stuck',
    detail: 'Same emotional or life patterns keep repeating despite effort.',
  },
  {
    id: 'crossroads',
    label: 'At a Major Crossroads',
    detail: 'Seeking clear clinical & cosmic timing before a big decision.',
  },
]

export default function AssessFunnelPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [selectedGoal, setSelectedGoal] = useState(GOALS[0])
  const [selectedState, setSelectedState] = useState(STATES[0])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { draftId, clearDraft } = useLeadDraft({
    enabled: step !== 4,
    tool: 'neuro_vedic_assessment',
    source: 'assess_funnel_page',
    data: {
      name,
      email,
      phone,
      goal: selectedGoal.title,
      concerns: [selectedState.label],
      result: `${selectedGoal.title} — ${selectedState.label}`,
      metadata: { goalId: selectedGoal.id, stateId: selectedState.id, step },
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      showError('Please enter your name and email.')
      return
    }

    setSubmitting(true)
    try {
      const meta = trackMetaLead({
        leadSource: 'assess_funnel_page',
        tool: 'neuro_vedic_assessment',
        goal: selectedGoal.title,
        result: `${selectedGoal.title} — ${selectedState.label}`,
        contentName: selectedGoal.title,
        contentCategory: selectedState.label,
        customEventName: 'AssessmentLead',
        metadata: { goalId: selectedGoal.id, stateId: selectedState.id },
      })
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          goal: selectedGoal.title,
          concerns: [selectedState.label],
          tool: 'neuro_vedic_assessment',
          result: `${selectedGoal.title} — ${selectedState.label}`,
          source: 'assess_funnel_page',
          draftId,
          metadata: {
            goalId: selectedGoal.id,
            stateId: selectedState.id,
          },
          eventId: meta.eventId,
          customEventId: meta.customEventId,
          fbp: meta.fbp,
          fbc: meta.fbc,
          eventSourceUrl: meta.eventSourceUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed to submit')
      clearDraft()
      showSuccess('Your personalized Neuro-Vedic Protocol is ready!')
      setStep(4)
    } catch {
      showError('Could not save your assessment. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-stone-50/60 pt-24 pb-24">
      <div className="max-w-5xl mx-auto px-6 space-y-12">
        {/* Focused Funnel Header (Airborne distraction-free pattern) */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Sanctuary Home
          </Link>
          <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <Lock className="w-3 h-3" /> 100% Private &bull; Free 2-Min Assessment
          </div>
        </div>

        {/* Above-the-Fold Hook (Ranfort Wellness + Airborne) */}
        {step < 4 && (
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <Badge className="bg-slate-900 text-amber-300 border-none text-[10px] font-black uppercase tracking-[0.25em] px-4 py-1.5">
              <Sparkles className="w-3 h-3 mr-1.5" /> Clinical Psychology &times; Vedic Jyotish
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-slate-900 leading-tight">
              Discover Your Root-Cause{' '}
              <span className="text-amber-600 italic">Neuro-Vedic Blueprint</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              No generic advice or crash routines. Answer 3 quick questions to receive a personalized nervous-system &amp; cosmic alignment protocol designed by Sejal Jain &amp; Archana Jain.
            </p>
          </div>
        )}

        {/* Interactive Multi-Step Funnel Card */}
        <div className="bg-white rounded-[36px] border border-stone-200 shadow-xl p-6 sm:p-10 max-w-3xl mx-auto">
          {/* Progress Bar */}
          {step < 4 && (
            <div className="space-y-2 mb-8">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span>Step {step} of 3</span>
                <span>{Math.round((step / 3) * 100)}% Complete</span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-600 transition-all duration-500 rounded-full"
                  style={{ width: `${(step / 3) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* STEP 1: Primary Goal */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  1. What is your primary healing focus right now?
                </h2>
                <p className="text-xs text-slate-500">Select the outcome that matters most over the next 21–30 days.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {GOALS.map(g => {
                  const Icon = g.icon
                  const active = selectedGoal.id === g.id
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGoal(g)}
                      className={`text-left p-5 rounded-2xl border-2 transition-all space-y-2 ${
                        active
                          ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        {active && <CheckCircle2 className="w-5 h-5 text-amber-600" />}
                      </div>
                      <h3 className="font-serif font-bold text-base text-slate-900">{g.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{g.desc}</p>
                    </button>
                  )
                })}
              </div>

              <Button
                onClick={() => setStep(2)}
                className="w-full h-13 rounded-2xl bg-slate-900 hover:bg-black text-amber-400 font-black text-sm"
              >
                Continue to Step 2 <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {/* STEP 2: Current Nervous System / Inner State */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  2. Which statement best describes your current state?
                </h2>
                <p className="text-xs text-slate-500">This helps us calibrate both your somatic practice and crystal frequency.</p>
              </div>

              <div className="space-y-3">
                {STATES.map(st => {
                  const active = selectedState.id === st.id
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedState(st)}
                      className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                        active
                          ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div>
                        <p className="font-serif font-bold text-base text-slate-900">{st.label}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{st.detail}</p>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />}
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="h-13 rounded-2xl px-6 font-bold text-xs"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  className="flex-1 h-13 rounded-2xl bg-slate-900 hover:bg-black text-amber-400 font-black text-sm"
                >
                  Unlock My Blueprint <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Contact & WhatsApp Capture */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1">
                <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                  Protocol Ready
                </Badge>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  Where should we send your custom Neuro-Vedic Protocol?
                </h2>
                <p className="text-xs text-slate-500">
                  Matched for: <strong>{selectedGoal.title}</strong> ({selectedState.label})
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Full Name *</label>
                  <Input
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your full name"
                    className="h-12 rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Email Address *</label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    WhatsApp Number (for 3-Min Audio Dose &amp; Coordinator Follow-up)
                  </label>
                  <Input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="h-12 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="h-13 rounded-2xl px-6 font-bold text-xs"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-13 rounded-2xl bg-slate-900 hover:bg-black text-amber-400 font-black text-sm shadow-xl"
                >
                  {submitting ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Protocol...</>
                  ) : (
                    <>Reveal My Free Protocol <ArrowRight className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </div>

              <p className="text-[11px] text-center text-slate-400">
                Your health &amp; birth data is strictly confidential. No spam, ever.
              </p>
            </form>
          )}

          {/* STEP 4: Personalized Bridge & Tripwire Offer Page */}
          {step === 4 && (
            <div className="space-y-8">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <Badge className="bg-amber-100 text-amber-900 border-amber-300 text-[10px] font-black uppercase tracking-widest">
                  Protocol Dispatched to {email}
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                  {name}, Here Is Your Recommended Path
                </h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">
                  Based on your focus on <strong>{selectedGoal.title}</strong> and current state (<strong>{selectedState.label}</strong>), our clinical &amp; Vedic team recommends:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Recommended 1:1 Session
                  </span>
                  <h3 className="font-serif text-lg font-bold">{selectedGoal.recommendedSession}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Receive a live clinical assessment, custom breathwork/somatic prescription, and natal chart timing alignment.
                  </p>
                  <Button asChild className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs">
                    <Link href="/services">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" /> Book 1:1 Session
                    </Link>
                  </Button>
                </div>

                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-800">
                    Recommended Sanctuary Tool
                  </span>
                  <h3 className="font-serif text-lg font-bold text-slate-900">{selectedGoal.recommendedCrystal}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Pair with <strong>{selectedGoal.recommendedBundle}</strong>. Use code <strong>SANCTUARY10</strong> at checkout for 10% off.
                  </p>
                  <Button asChild variant="outline" className="w-full h-11 rounded-xl border-amber-400 bg-white text-slate-900 font-black text-xs">
                    <Link href="/shop">
                      <ShoppingBag className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> Explore Crystal Sanctuary
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="text-center pt-2 border-t border-stone-100">
                <p className="text-xs text-slate-500 mb-3">
                  Want the full interactive 8-step breath, chakra &amp; birth-chart decode?
                </p>
                <Button asChild variant="ghost" className="text-xs font-bold text-amber-700 hover:text-amber-900">
                  <Link href="/step-1">
                    Enter Full 8-Step Aumveda Portal &rarr;
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Ranfort Wellness Trust & Authority Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-4">
          <div className="bg-white p-6 rounded-3xl border border-stone-200 text-center space-y-2">
            <HeartHandshake className="w-6 h-6 text-amber-600 mx-auto" />
            <p className="font-serif font-bold text-lg text-slate-900">Mother–Daughter Lineage</p>
            <p className="text-xs text-slate-600">Sejal Jain (Clinical Psychology) &amp; Archana Jain (Vedic Jyotish &amp; Vastu).</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-stone-200 text-center space-y-2">
            <Clock className="w-6 h-6 text-emerald-600 mx-auto" />
            <p className="font-serif font-bold text-lg text-slate-900">94% Deeper Sleep</p>
            <p className="text-xs text-slate-600">Reported by clients completing our 21-day nervous system &amp; somatic protocol.</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-stone-200 text-center space-y-2">
            <ShieldCheck className="w-6 h-6 text-slate-700 mx-auto" />
            <p className="font-serif font-bold text-lg text-slate-900">Zero Crash Protocols</p>
            <p className="text-xs text-slate-600">Evidence-based polyvagal regulation paired with authentic Jaipur-energized tools.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
