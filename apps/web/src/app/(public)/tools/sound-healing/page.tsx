"use client"

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Music, Play, Square, Volume2, ArrowRight, Sparkles } from 'lucide-react'
import LeadMagnetCTA from '@/components/LeadMagnetCTA'
import { cn } from '@/lib/utils'

interface SolfeggioFreq {
  hz: number
  title: string
  chakra: string
  benefit: string
  color: string
}

const FREQUENCIES: SolfeggioFreq[] = [
  { hz: 174, title: '174 Hz · Foundation', chakra: 'Physical Body', benefit: 'Reduces physical tension, pain, and nervous-system bracing.', color: 'bg-rose-500' },
  { hz: 285, title: '285 Hz · Restoration', chakra: 'Cellular Field', benefit: 'Supports deep tissue rest and energetic repair.', color: 'bg-orange-500' },
  { hz: 396, title: '396 Hz · Liberation', chakra: 'Root Chakra', benefit: 'Releases subconscious fear, guilt, and sympathetic hyperarousal.', color: 'bg-red-600' },
  { hz: 417, title: '417 Hz · Clearing', chakra: 'Sacral Chakra', benefit: 'Dissolves emotional stagnation and facilitates gentle change.', color: 'bg-amber-500' },
  { hz: 432, title: '432 Hz · Earth Resonance', chakra: 'Full Body', benefit: 'Natural harmonic tuning that calms heart rate and mental chatter.', color: 'bg-emerald-600' },
  { hz: 528, title: '528 Hz · Transformation', chakra: 'Solar Plexus / Heart', benefit: 'The "Miracle Tone" for cortisol reduction and deep repair.', color: 'bg-teal-500' },
  { hz: 639, title: '639 Hz · Heart Coherence', chakra: 'Heart Chakra', benefit: 'Cultivates compassion, forgiveness, and relational harmony.', color: 'bg-sky-500' },
  { hz: 741, title: '741 Hz · Clarity', chakra: 'Throat Chakra', benefit: 'Clears mental fog and supports authentic expression.', color: 'bg-blue-600' },
  { hz: 852, title: '852 Hz · Intuition', chakra: 'Third Eye', benefit: 'Quiets overthinking and sharpens inner discernment.', color: 'bg-indigo-600' },
  { hz: 963, title: '963 Hz · Stillness', chakra: 'Crown Chakra', benefit: 'Pure meditative stillness and expanded awareness.', color: 'bg-purple-600' },
]

export default function SoundHealingPage() {
  const [selected, setSelected] = useState<SolfeggioFreq>(FREQUENCIES[5]) // 528 Hz default
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.25)
  const [binaural, setBinaural] = useState(true)

  const ctxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const oscLeftRef = useRef<OscillatorNode | null>(null)
  const oscRightRef = useRef<OscillatorNode | null>(null)

  const stopAudio = () => {
    try {
      oscLeftRef.current?.stop()
      oscRightRef.current?.stop()
      ctxRef.current?.close()
    } catch {
      // ignore already stopped
    }
    oscLeftRef.current = null
    oscRightRef.current = null
    ctxRef.current = null
    gainRef.current = null
    setPlaying(false)
  }

  const startAudio = (freq: SolfeggioFreq) => {
    stopAudio()
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.4), ctx.currentTime + 0.8)
    gain.connect(ctx.destination)

    const oscL = ctx.createOscillator()
    oscL.type = 'sine'
    oscL.frequency.setValueAtTime(freq.hz, ctx.currentTime)

    const oscR = ctx.createOscillator()
    oscR.type = 'sine'
    // 6 Hz theta binaural offset when enabled
    oscR.frequency.setValueAtTime(binaural ? freq.hz + 6 : freq.hz, ctx.currentTime)

    if (ctx.createStereoPanner) {
      const panL = ctx.createStereoPanner()
      panL.pan.value = -0.6
      const panR = ctx.createStereoPanner()
      panR.pan.value = 0.6
      oscL.connect(panL).connect(gain)
      oscR.connect(panR).connect(gain)
    } else {
      oscL.connect(gain)
      oscR.connect(gain)
    }

    oscL.start()
    oscR.start()

    ctxRef.current = ctx
    gainRef.current = gain
    oscLeftRef.current = oscL
    oscRightRef.current = oscR
    setPlaying(true)
  }

  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(Math.max(0.005, volume * 0.4), ctxRef.current.currentTime, 0.1)
    }
  }, [volume])

  useEffect(() => {
    return () => stopAudio()
  }, [])

  const handleSelect = (freq: SolfeggioFreq) => {
    setSelected(freq)
    if (playing) startAudio(freq)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm font-bold mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Tools
        </Link>

        <div className="space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 text-amber-300 text-xs font-black uppercase tracking-widest">
            <Music className="w-3.5 h-3.5" /> Sound Therapy &amp; Solfeggio Lab
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold">
            Solfeggio Frequency Player
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
            Listen to pure synthesized Solfeggio frequencies with optional 6 Hz Theta binaural entrainment to regulate your nervous system in real time.
          </p>
        </div>

        {/* Active Player */}
        <div className="p-8 md:p-10 rounded-[40px] bg-white/5 border border-white/10 space-y-6 mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                {selected.chakra}
              </span>
              <h2 className="text-3xl font-serif font-bold">{selected.title}</h2>
              <p className="text-sm text-slate-400 max-w-md">{selected.benefit}</p>
            </div>

            <Button
              onClick={() => (playing ? stopAudio() : startAudio(selected))}
              className={cn(
                'h-14 px-8 rounded-full font-bold text-sm shrink-0',
                playing
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              )}
            >
              {playing ? (
                <>
                  <Square className="w-4 h-4 mr-2 fill-current" /> Stop Tone
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2 fill-current" /> Play {selected.hz} Hz
                </>
              )}
            </Button>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-3 text-sm text-slate-300">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="accent-amber-400 w-32"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                const next = !binaural
                setBinaural(next)
                if (playing) setTimeout(() => startAudio(selected), 20)
              }}
              className={cn(
                'px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer',
                binaural
                  ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                  : 'bg-white/5 border-white/10 text-slate-400'
              )}
            >
              <Sparkles className="w-3.5 h-3.5 inline mr-1.5" />
              6 Hz Theta Binaural: {binaural ? 'ON (Use Headphones)' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Frequency Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
          {FREQUENCIES.map((f) => {
            const active = selected.hz === f.hz
            return (
              <button
                key={f.hz}
                type="button"
                onClick={() => handleSelect(f)}
                className={cn(
                  'p-5 rounded-[28px] border text-left transition-all cursor-pointer flex items-start gap-4',
                  active
                    ? 'bg-white/10 border-amber-400/70'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                )}
              >
                <div className={cn('w-3 h-3 rounded-full mt-1.5 shrink-0', f.color)} />
                <div className="space-y-1">
                  <p className="font-bold text-white text-sm">{f.title}</p>
                  <p className="text-xs text-slate-400">{f.benefit}</p>
                </div>
              </button>
            )
          })}
        </div>

        <LeadMagnetCTA
          tool="Sound Healing Lab"
          result={`${selected.title} (${selected.chakra})`}
          title="Get Your Custom Sound & Breath Prescription — Free"
          subtitle="Receive Sejal Jain's curated Solfeggio listening schedule for deep sleep, anxiety relief, and vagal toning."
          theme="dark"
          goalLabel="Recommended Sound Plan"
          goals={[
            `${selected.title} Listening Schedule`,
            'Deep Sleep & Vagal Toning Sound Plan',
            '1:1 Sound Healing Session with Sejal Jain',
          ]}
          defaultGoal={`${selected.title} Listening Schedule`}
          customFields={[
            {
              name: 'listeningGoal',
              label: 'Primary Listening Goal',
              type: 'select',
              options: ['Deep Sleep', 'Anxiety & Stress Relief', 'Focus & Clarity', 'Emotional Release'],
              defaultValue: 'Deep Sleep',
            },
            {
              name: 'preferredFormat',
              label: 'Listening Setup',
              type: 'toggle',
              options: ['Headphones (Binaural)', 'Room Speakers'],
              defaultValue: 'Headphones (Binaural)',
            },
          ]}
          ctaText="Get My Sound Prescription"
          successTitle="Your Custom Sound & Breath Prescription is on its way!"
          primaryOffer={{ label: 'Book Sound Healing Session', href: '/services/sound-therapy-solfeggio' }}
          secondaryOffer={{ label: 'Try Breathwork Session', href: '/services/somatic-breathwork-trauma-release' }}
        />

        <div className="mt-10 p-8 bg-white/5 rounded-[32px] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-bold text-white mb-1">Experience 1:1 Sound Therapy &amp; Solfeggio</h3>
            <p className="text-sm text-slate-400">
              Book a guided frequency regulation session with Sejal Jain.
            </p>
          </div>
          <Button asChild className="bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-bold shrink-0 h-12 px-8">
            <Link href="/services">
              Book Session <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
