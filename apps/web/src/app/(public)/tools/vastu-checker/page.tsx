"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Home, Compass, CheckCircle2, AlertTriangle, ArrowRight, Sparkles } from 'lucide-react'
import LeadMagnetCTA from '@/components/LeadMagnetCTA'
import CompassHelperButton from '@/components/tools/CompassHelperButton'
import { cn } from '@/lib/utils'

const DIRECTIONS = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West', 'Center'] as const
type Direction = (typeof DIRECTIONS)[number]

interface RoomRule {
  id: string
  label: string
  ideal: Direction[]
  acceptable: Direction[]
  element: string
  remedy: string
}

const ROOMS: RoomRule[] = [
  {
    id: 'entrance',
    label: 'Main Entrance',
    ideal: ['North', 'North-East', 'East'],
    acceptable: ['North-West', 'West'],
    element: 'Air / Prana',
    remedy: 'Place a brass Swastika or Panchmukhi Hanuman symbol, keep the threshold brightly lit, and add a lush green plant.',
  },
  {
    id: 'kitchen',
    label: 'Kitchen (Fire Zone)',
    ideal: ['South-East'],
    acceptable: ['North-West', 'East'],
    element: 'Fire (Agni)',
    remedy: 'If not in South-East, place a yellow Jaisalmer stone slab under the gas stove and avoid placing the sink directly beside the burner.',
  },
  {
    id: 'master_bedroom',
    label: 'Master Bedroom',
    ideal: ['South-West'],
    acceptable: ['South', 'West'],
    element: 'Earth (Prithvi)',
    remedy: 'Sleep with your head pointing South or East, use earthy/beige tones, and avoid mirrors facing the bed.',
  },
  {
    id: 'pooja',
    label: 'Pooja / Meditation Space',
    ideal: ['North-East'],
    acceptable: ['North', 'East'],
    element: 'Water / Ether',
    remedy: 'Face East or North while meditating; use warm copper lamps and keep this zone clutter-free.',
  },
  {
    id: 'office',
    label: 'Work Desk / Home Office',
    ideal: ['North', 'East', 'North-East'],
    acceptable: ['West', 'South-West'],
    element: 'Space / Mercury',
    remedy: 'Sit facing North or East with a solid wall behind you; keep a Citrine or Clear Quartz cluster on the desk.',
  },
  {
    id: 'bathroom',
    label: 'Primary Bathroom / Toilet',
    ideal: ['North-West', 'West'],
    acceptable: ['South', 'South-East'],
    element: 'Water / Disposal',
    remedy: 'Keep a small bowl of sea salt inside (change weekly), keep the door closed, and ensure strong exhaust ventilation.',
  },
]

export default function VastuCheckerPage() {
  const [selections, setSelections] = useState<Record<string, Direction>>({
    entrance: 'North-East',
    kitchen: 'South-East',
    master_bedroom: 'South-West',
    pooja: 'North-East',
    office: 'North',
    bathroom: 'North-West',
  })
  const [checked, setChecked] = useState(false)

  const evaluate = () => {
    let points = 0
    const breakdown = ROOMS.map((room) => {
      const dir = selections[room.id]
      let status: 'ideal' | 'acceptable' | 'imbalanced' = 'imbalanced'
      if (room.ideal.includes(dir)) {
        status = 'ideal'
        points += 100
      } else if (room.acceptable.includes(dir)) {
        status = 'acceptable'
        points += 70
      } else {
        points += 35
      }
      return { ...room, selected: dir, status }
    })
    const score = Math.round(points / ROOMS.length)
    return { score, breakdown }
  }

  const result = checked ? evaluate() : null

  return (
    <div className="min-h-screen bg-white pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-700 text-sm font-bold mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Tools
        </Link>

        <div className="space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-black uppercase tracking-widest">
            <Compass className="w-3.5 h-3.5" /> Vastu Shastra Audit
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">
            Home &amp; Office Vastu Checker
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed max-w-2xl">
            Select the compass direction of your key rooms from the center of your home or workspace to calculate your Vastu Harmony Score and non-structural remedies.
          </p>
        </div>

        <div className="p-8 bg-slate-50 rounded-[40px] space-y-6 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/70">
            <p className="text-xs text-slate-600 font-medium">
              Stand at the center of your space and check each room’s direction.
            </p>
            <CompassHelperButton label="Open Phone Compass" className="shrink-0" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ROOMS.map((room) => (
              <div key={room.id} className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center justify-between">
                  <span>{room.label}</span>
                  <span className="text-[10px] font-medium text-slate-400">{room.element}</span>
                </label>
                <select
                  value={selections[room.id]}
                  onChange={(e) =>
                    setSelections((s) => ({ ...s, [room.id]: e.target.value as Direction }))
                  }
                  className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {DIRECTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <Button
            onClick={() => setChecked(true)}
            className="w-full h-12 rounded-xl bg-slate-900 hover:bg-black font-bold"
          >
            <Home className="w-4 h-4 mr-2" /> Calculate Vastu Harmony Score
          </Button>
        </div>

        {result && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-10 bg-slate-900 rounded-[40px] text-white text-center space-y-3">
              <p className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400">
                Spatial Energy Score
              </p>
              <div className="text-6xl font-serif font-bold">
                {result.score}%
              </div>
              <p className="text-slate-300 text-sm max-w-md mx-auto">
                {result.score >= 85
                  ? 'Your space has strong elemental alignment supporting clarity, health, and abundance.'
                  : result.score >= 65
                    ? 'Moderate Vastu harmony — targeted non-demolition adjustments can unlock stagnant zones.'
                    : 'Significant elemental friction detected — prioritizing remedies in your key zones is recommended.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.breakdown.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'p-6 rounded-[28px] border space-y-2',
                    item.status === 'ideal'
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : item.status === 'acceptable'
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-rose-50/70 border-rose-200'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm">{item.label}</h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider">
                      {item.status === 'ideal' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      {item.selected} · {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Ideal zones: {item.ideal.join(', ')}
                  </p>
                  {item.status !== 'ideal' && (
                    <p className="text-xs text-slate-700 pt-1">
                      <strong>Remedy:</strong> {item.remedy}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <LeadMagnetCTA
              tool="Vastu Checker"
              result={`Vastu Harmony Score: ${result.score}%`}
              title="Get Your Floor-Plan Vastu Remedy Guide — Free"
              subtitle="Share your space details and receive Archana Jain's non-structural Vastu correction checklist for prosperity, sleep, and emotional calm."
              theme="light"
              goalLabel="Recommended Vastu Plan"
              goals={[
                'DIY Floor-Plan Remedy Checklist (Free)',
                'Targeted Non-Demolition Vastu Correction Plan',
                '1:1 Residential / Commercial Vastu Audit',
              ]}
              defaultGoal={
                result.score >= 85
                  ? 'DIY Floor-Plan Remedy Checklist (Free)'
                  : result.score >= 65
                    ? 'Targeted Non-Demolition Vastu Correction Plan'
                    : '1:1 Residential / Commercial Vastu Audit'
              }
              customFields={[
                {
                  name: 'propertyType',
                  label: 'Property Type',
                  type: 'toggle',
                  options: ['House / Apartment', 'Office / Commercial'],
                  defaultValue: 'House / Apartment',
                  required: true,
                },
                {
                  name: 'primaryIssue',
                  label: 'Primary Issue (if faced any)',
                  type: 'select',
                  options: [
                    'None / Preventive Check',
                    'Sleep & Restlessness',
                    'Financial Stagnation',
                    'Relationship Tension',
                    'Health & Low Energy',
                    'Career / Business Blockage',
                  ],
                  defaultValue: 'None / Preventive Check',
                },
                {
                  name: 'floors',
                  label: 'Number of Floors',
                  type: 'number',
                  placeholder: 'e.g. 1',
                  defaultValue: '1',
                  required: true,
                },
                {
                  name: 'rooms',
                  label: 'Number of Rooms',
                  type: 'number',
                  placeholder: 'e.g. 4',
                  defaultValue: '4',
                  required: true,
                },
              ]}
              ctaText="Get My Vastu Remedy Guide"
              successTitle="Your Floor-Plan Vastu Remedy Guide is on its way!"
              primaryOffer={{ label: 'Book Vastu Consultation', href: '/services/vastu-shastra-consultation' }}
              secondaryOffer={{ label: 'View Vastu Crystals', href: '/shop' }}
            />

            <div className="p-8 bg-emerald-50 rounded-[32px] border border-emerald-100 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Book a Residential or Commercial Vastu Audit</h3>
                <p className="text-sm text-slate-500">
                  Work 1:1 with Archana Jain to map your exact floor plan without structural demolition.
                </p>
              </div>
              <Button asChild className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shrink-0 h-12 px-8">
                <Link href="/services">
                  <Sparkles className="w-4 h-4 mr-2" /> View Services <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
