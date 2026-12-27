"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Wind, Activity, ArrowRight, RotateCcw, Sparkles } from 'lucide-react'
import LeadMagnetCTA from '@/components/LeadMagnetCTA'
import { cn } from '@/lib/utils'

interface Question {
  id: number
  prompt: string
  options: { label: string; state: 'ventral' | 'sympathetic' | 'dorsal' }[]
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    prompt: 'When you wake up in the morning, what is your first bodily sensation?',
    options: [
      { label: 'Grounded, rested, and able to ease into the day', state: 'ventral' },
      { label: 'Heart racing, mental to-do list spinning immediately', state: 'sympathetic' },
      { label: 'Heavy, foggy, or wanting to stay under the covers', state: 'dorsal' },
    ],
  },
  {
    id: 2,
    prompt: 'How does your jaw, neck, and shoulders feel right now?',
    options: [
      { label: 'Soft and relaxed', state: 'ventral' },
      { label: 'Tight, clenched, or raised toward my ears', state: 'sympathetic' },
      { label: 'Numb, collapsed, or heavy with fatigue', state: 'dorsal' },
    ],
  },
  {
    id: 3,
    prompt: 'When an unexpected problem arises at work or home, you usually:',
    options: [
      { label: 'Pause, breathe, and respond with clarity', state: 'ventral' },
      { label: 'Feel a surge of urgency, irritability, or over-control', state: 'sympathetic' },
      { label: 'Shut down, procrastinate, or feel disconnected', state: 'dorsal' },
    ],
  },
  {
    id: 4,
    prompt: 'How would you describe your breathing pattern during the day?',
    options: [
      { label: 'Slow, rhythmic, and into my belly', state: 'ventral' },
      { label: 'Shallow, fast, and mostly in my upper chest', state: 'sympathetic' },
      { label: 'Barely noticeable or I catch myself holding my breath', state: 'dorsal' },
    ],
  },
  {
    id: 5,
    prompt: 'At night when you try to sleep:',
    options: [
      { label: 'I fall asleep smoothly and wake up restored', state: 'ventral' },
      { label: 'My mind replays conversations or worries endlessly', state: 'sympathetic' },
      { label: 'I feel exhausted all day yet strangely wired or numb at night', state: 'dorsal' },
    ],
  },
  {
    id: 6,
    prompt: 'How does social connection feel to you lately?',
    options: [
      { label: 'Nourishing and easy to engage with', state: 'ventral' },
      { label: 'Overstimulating — I feel impatient or on edge', state: 'sympathetic' },
      { label: 'Draining — I withdraw and prefer to disappear', state: 'dorsal' },
    ],
  },
]

const PROFILES = {
  ventral: {
    title: 'Ventral Vagal Regulation',
    badge: 'Balanced Autonomic State',
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    desc: 'Your nervous system has strong vagal tone and social-engagement capacity. Maintain this baseline with daily breathwork and intentional rest.',
    protocol: 'Daily 5-minute coherent breathing (5.5s inhale / 5.5s exhale) + gratitude anchoring.',
  },
  sympathetic: {
    title: 'Sympathetic Hyperarousal (Fight / Flight)',
    badge: 'High Cortisol & Urgency Loop',
    color: 'text-amber-700 bg-amber-50 border-amber-200',
    desc: 'Your nervous system is locked in high-gear vigilance — common in high-performing leaders and caretakers. Your body is signaling a need for safe deceleration.',
    protocol: 'Physiological Sigh (double inhale through nose, long slow exhale), 396 Hz Solfeggio, and somatic jaw/shoulder release.',
  },
  dorsal: {
    title: 'Dorsal Vagal Shutdown (Freeze / Burnout)',
    badge: 'Protective Energy Conservation',
    color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    desc: 'After prolonged stress, your system has shifted into energy conservation — showing up as brain fog, heaviness, or emotional numbness.',
    protocol: 'Gentle somatic orientation (naming 5 colors in the room), humming/vagal toning, and warm sunlight movement before deep rest.',
  },
}

export default function NervousSystemCheckPage() {
  const [answers, setAnswers] = useState<Record<number, 'ventral' | 'sympathetic' | 'dorsal'>>({})
  const [submitted, setSubmitted] = useState(false)

  const allAnswered = Object.keys(answers).length === QUESTIONS.length

  const computeState = () => {
    const counts = { ventral: 0, sympathetic: 0, dorsal: 0 }
    Object.values(answers).forEach((s) => {
      counts[s]++
    })
    const dominant = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] ||
      'ventral') as keyof typeof PROFILES
    const regulationScore = Math.round((counts.ventral / QUESTIONS.length) * 100)
    return { dominant, counts, regulationScore, profile: PROFILES[dominant] }
  }

  const result = submitted ? computeState() : null

  return (
    <div className="min-h-screen bg-white pt-32 pb-24">
      <div className="max-w-3xl mx-auto px-6">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm font-bold mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Tools
        </Link>

        <div className="space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-black uppercase tracking-widest">
            <Activity className="w-3.5 h-3.5" /> Polyvagal &amp; Burnout Diagnostic
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">
            Nervous System State Check
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed">
            Identify whether your autonomic nervous system is operating in Ventral Safety, Sympathetic Fight-or-Flight, or Dorsal Burnout Freeze.
          </p>
        </div>

        {!result ? (
          <div className="space-y-8">
            {QUESTIONS.map((q, idx) => (
              <div key={q.id} className="p-7 bg-slate-50 rounded-[32px] space-y-4">
                <p className="font-serif font-bold text-lg text-slate-900">
                  {idx + 1}. {q.prompt}
                </p>
                <div className="space-y-2.5">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.state
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt.state }))}
                        className={cn(
                          'w-full text-left px-5 py-3.5 rounded-2xl border text-sm font-medium transition-all cursor-pointer',
                          selected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        )}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}

            <Button
              onClick={() => setSubmitted(true)}
              disabled={!allAnswered}
              className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black font-bold"
            >
              <Wind className="w-4 h-4 mr-2" /> Reveal My Autonomic State
            </Button>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-10 bg-slate-900 rounded-[40px] text-white space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                {result.profile.badge}
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">{result.profile.title}</h2>
              <p className="text-slate-300 leading-relaxed">{result.profile.desc}</p>
              <div className="pt-2 grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-white/5">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Ventral</p>
                  <p className="text-xl font-bold text-emerald-400">{result.counts.ventral}/6</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/5">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Fight/Flight</p>
                  <p className="text-xl font-bold text-amber-400">{result.counts.sympathetic}/6</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/5">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Freeze</p>
                  <p className="text-xl font-bold text-indigo-400">{result.counts.dorsal}/6</p>
                </div>
              </div>
            </div>

            <div className={cn('p-7 rounded-[32px] border space-y-2', result.profile.color)}>
              <h3 className="font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Immediate Somatic Reset Protocol
              </h3>
              <p className="text-sm leading-relaxed">{result.profile.protocol}</p>
            </div>

            <LeadMagnetCTA
              tool="Nervous System Check"
              result={`${result.profile.title} (Ventral ${result.counts.ventral}/6)`}
              title="Get Your Custom Somatic Reset Audio & Protocol — Free"
              subtitle="Receive Sejal Jain's guided breathwork memo and polyvagal recovery plan tailored to your nervous system state."
              theme="light"
              goalLabel="Recommended Somatic Plan"
              goals={[
                'Fight-or-Flight Regulation Protocol',
                'Freeze & Burnout Recovery Plan',
                'Resilience & Peak Flow Maintenance',
                '1:1 Somatic & Breathwork Session',
              ]}
              defaultGoal={
                result.counts.sympathetic >= result.counts.dorsal && result.counts.sympathetic >= result.counts.ventral
                  ? 'Fight-or-Flight Regulation Protocol'
                  : result.counts.dorsal >= result.counts.ventral
                    ? 'Freeze & Burnout Recovery Plan'
                    : 'Resilience & Peak Flow Maintenance'
              }
              customFields={[
                {
                  name: 'topSymptom',
                  label: 'Most Frequent Symptom',
                  type: 'select',
                  options: ['Racing thoughts / Anxiety', 'Fatigue / Emotional numbness', 'Poor sleep / Waking tired', 'Digestive / Physical tension'],
                  defaultValue: 'Racing thoughts / Anxiety',
                },
                {
                  name: 'dailyPracticeTime',
                  label: 'Daily Practice Capacity',
                  type: 'select',
                  options: ['5 minutes / day', '10–15 minutes / day', '20+ minutes / day'],
                  defaultValue: '10–15 minutes / day',
                },
              ]}
              ctaText="Get My Somatic Reset Plan"
              successTitle="Your Custom Somatic Reset Protocol is on its way!"
              primaryOffer={{ label: 'Book Somatic Session', href: '/services/1-on-1-somatic-nervous-system-session' }}
              secondaryOffer={{ label: 'Explore Sound Healing', href: '/tools/sound-healing' }}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setAnswers({})
                  setSubmitted(false)
                }}
                className="rounded-xl"
              >
                <RotateCcw className="w-4 h-4 mr-2" /> Retake Assessment
              </Button>
              <Button asChild className="bg-slate-900 hover:bg-black text-white rounded-xl font-bold">
                <Link href="/services">
                  Book Somatic Session with Sejal <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
