"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Gem, Sparkles, ArrowRight, RotateCcw } from 'lucide-react'
import LeadMagnetCTA from '@/components/LeadMagnetCTA'
import { cn } from '@/lib/utils'

interface ChakraInfo {
  id: string
  name: string
  sanskrit: string
  color: string
  badgeBg: string
  question: string
  crystal: string
  crystalNote: string
  frequency: string
  affirmation: string
}

const CHAKRAS: ChakraInfo[] = [
  {
    id: 'root',
    name: 'Root Chakra',
    sanskrit: 'Muladhara',
    color: 'text-rose-700',
    badgeBg: 'bg-rose-50 border-rose-200',
    question: 'Do you feel ungrounded, anxious about finances/stability, or physically restless?',
    crystal: 'Black Tourmaline & Red Jasper',
    crystalNote: 'Absorbs electromagnetic & emotional static while anchoring your survival nervous system.',
    frequency: '396 Hz (Liberation from Fear)',
    affirmation: 'I am safe, supported, and deeply rooted in the present moment.',
  },
  {
    id: 'sacral',
    name: 'Sacral Chakra',
    sanskrit: 'Svadhisthana',
    color: 'text-orange-700',
    badgeBg: 'bg-orange-50 border-orange-200',
    question: 'Are you experiencing creative blocks, emotional numbness, or guilt around pleasure/rest?',
    crystal: 'Carnelian & Moonstone',
    crystalNote: 'Restores creative flow, emotional fluidity, and healthy relational boundaries.',
    frequency: '417 Hz (Facilitating Change)',
    affirmation: 'I honor my emotions and allow joy and creativity to flow freely.',
  },
  {
    id: 'solar',
    name: 'Solar Plexus Chakra',
    sanskrit: 'Manipura',
    color: 'text-amber-700',
    badgeBg: 'bg-amber-50 border-amber-200',
    question: 'Do you struggle with self-doubt, people-pleasing, or digestive tension under stress?',
    crystal: 'Citrine & Tiger’s Eye',
    crystalNote: 'Kindles personal agency, confidence, and clear boundary setting.',
    frequency: '528 Hz (Transformation & Vitality)',
    affirmation: 'I stand in my quiet power and trust my decisions.',
  },
  {
    id: 'heart',
    name: 'Heart Chakra',
    sanskrit: 'Anahata',
    color: 'text-emerald-700',
    badgeBg: 'bg-emerald-50 border-emerald-200',
    question: 'Are you carrying unresolved grief, guardedness, or difficulty receiving love?',
    crystal: 'Rose Quartz & Green Aventurine',
    crystalNote: 'Softens heart armor, heals relational wounds, and invites compassion.',
    frequency: '639 Hz (Heart Coherence)',
    affirmation: 'My heart is open, resilient, and at peace.',
  },
  {
    id: 'throat',
    name: 'Throat Chakra',
    sanskrit: 'Vishuddha',
    color: 'text-sky-700',
    badgeBg: 'bg-sky-50 border-sky-200',
    question: 'Do you hold back your truth, feel unheard, or experience tight neck/throat tension?',
    crystal: 'Aquamarine & Lapis Lazuli',
    crystalNote: 'Clears unspoken tension and supports calm, authentic expression.',
    frequency: '741 Hz (Authentic Expression)',
    affirmation: 'I speak my truth with clarity, kindness, and calm.',
  },
  {
    id: 'third-eye',
    name: 'Third Eye Chakra',
    sanskrit: 'Ajna',
    color: 'text-indigo-700',
    badgeBg: 'bg-indigo-50 border-indigo-200',
    question: 'Do you feel mentally foggy, indecisive, or disconnected from your intuition?',
    crystal: 'Amethyst & Labradorite',
    crystalNote: 'Quiets mental chatter, deepens sleep, and sharpens intuitive discernment.',
    frequency: '852 Hz (Awakening Intuition)',
    affirmation: 'I trust my inner wisdom and see beyond surface noise.',
  },
  {
    id: 'crown',
    name: 'Crown Chakra',
    sanskrit: 'Sahasrara',
    color: 'text-purple-700',
    badgeBg: 'bg-purple-50 border-purple-200',
    question: 'Do you feel spiritually disconnected, cynical, or overwhelmed by existential fatigue?',
    crystal: 'Clear Quartz & Selenite',
    crystalNote: 'Amplifies clarity, purifies the bio-field, and restores a sense of meaning.',
    frequency: '963 Hz (Pure Consciousness)',
    affirmation: 'I am connected to higher wisdom and effortless stillness.',
  },
]

export default function ChakraCrystalFinderPage() {
  const [scores, setScores] = useState<Record<string, number>>({})
  const [done, setDone] = useState(false)

  const allRated = Object.keys(scores).length === CHAKRAS.length

  const topBlocked = [...CHAKRAS].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0)).slice(0, 2)
  const primary = topBlocked[0]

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
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-100 text-purple-700 text-xs font-black uppercase tracking-widest">
            <Gem className="w-3.5 h-3.5" /> Crystallomancy &amp; Chakra Diagnostic
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">
            Chakra &amp; Crystal Alignment Finder
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed">
            Rate how strongly each statement resonates with your current week (1 = Not at all, 5 = Strongly) to discover your primary energy blockage and crystal prescription.
          </p>
        </div>

        {!done ? (
          <div className="space-y-6">
            {CHAKRAS.map((c) => (
              <div key={c.id} className="p-6 bg-slate-50 rounded-[28px] space-y-4">
                <div className="flex items-center justify-between">
                  <span className={cn('text-xs font-black uppercase tracking-widest', c.color)}>
                    {c.name} · {c.sanskrit}
                  </span>
                </div>
                <p className="font-serif font-bold text-lg text-slate-900">{c.question}</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setScores((s) => ({ ...s, [c.id]: val }))}
                      className={cn(
                        'flex-1 h-11 rounded-xl font-bold text-sm border transition-all cursor-pointer',
                        scores[c.id] === val
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                      )}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <Button
              onClick={() => setDone(true)}
              disabled={!allRated}
              className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black font-bold"
            >
              <Sparkles className="w-4 h-4 mr-2" /> Find My Crystal &amp; Chakra Prescription
            </Button>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-10 bg-slate-900 rounded-[40px] text-white space-y-4">
              <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-400">
                Primary Energy Center Needing Support
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">
                {primary.name} ({primary.sanskrit})
              </h2>
              <p className="text-slate-300">
                Recommended Crystal: <strong className="text-amber-300">{primary.crystal}</strong>
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">{primary.crystalNote}</p>
              <div className="pt-2 flex flex-wrap gap-3 text-xs">
                <span className="px-3 py-1.5 rounded-full bg-white/10 text-amber-200">
                  Solfeggio: {primary.frequency}
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/10 text-slate-200 italic">
                  “{primary.affirmation}”
                </span>
              </div>
            </div>

            {/* Secondary */}
            <div className={cn('p-6 rounded-[28px] border space-y-2', topBlocked[1].badgeBg)}>
              <p className="text-xs font-black uppercase tracking-widest text-slate-500">
                Secondary Support Center
              </p>
              <h3 className="font-bold text-slate-900">
                {topBlocked[1].name} — {topBlocked[1].crystal}
              </h3>
              <p className="text-sm text-slate-600">{topBlocked[1].crystalNote}</p>
            </div>

            <LeadMagnetCTA
              tool="Chakra & Crystal Finder"
              result={`${primary.name} (${primary.sanskrit}) — ${primary.crystal}`}
              title="Get Your Personalized Crystal & Ritual Guide — Free"
              subtitle="Receive Archana Jain's cleansing, charging, and daily wearing instructions for your recommended crystal."
              theme="light"
              goalLabel="Recommended Crystal Plan"
              goals={[
                `${primary.name} (${primary.crystal}) Ritual Guide`,
                'Custom Crystal Pairing & Charging Plan',
                '1:1 Chakra & Energy Balancing Session',
              ]}
              defaultGoal={`${primary.name} (${primary.crystal}) Ritual Guide`}
              customFields={[
                {
                  name: 'wearPreference',
                  label: 'How You Prefer to Use Crystals',
                  type: 'select',
                  options: ['Bracelet / Pendant', 'Raw Stone for Desk / Bedside', 'Meditation / Grid Use'],
                  defaultValue: 'Bracelet / Pendant',
                },
                {
                  name: 'mainIntention',
                  label: 'Primary Intention',
                  type: 'select',
                  options: ['Calm & Grounding', 'Confidence & Abundance', 'Heart Healing & Love', 'Clarity & Intuition'],
                  defaultValue: 'Calm & Grounding',
                },
              ]}
              ctaText="Get My Crystal Ritual Guide"
              successTitle="Your Personalized Crystal & Ritual Guide is on its way!"
              primaryOffer={{ label: 'Shop Matched Crystals', href: '/shop' }}
              secondaryOffer={{ label: 'Book Energy Session', href: '/services/life-coaching' }}
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  setScores({})
                  setDone(false)
                }}
                className="rounded-xl"
              >
                <RotateCcw className="w-4 h-4 mr-2" /> Retake Quiz
              </Button>
              <Button asChild className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold">
                <Link href="/shop">
                  Explore Energized Crystals <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
