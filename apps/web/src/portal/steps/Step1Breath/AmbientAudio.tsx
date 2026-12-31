'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { AUDIO } from './constants'

interface AmbientAudioProps {
  enabled?: boolean
}

export function AmbientAudio({ enabled = true }: AmbientAudioProps) {
  const [muted, setMuted] = useState(true)
  const ctxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(AUDIO.localStorageKey)
    if (stored !== null) {
      setMuted(stored === 'true')
    }
  }, [])

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop()
        ctxRef.current?.close()
      } catch {
        // Ignore cleanup errors
      }
      oscRef.current = null
      gainRef.current = null
      ctxRef.current = null
    }
  }, [])

  const startSynthesizedTone = useCallback(() => {
    if (typeof window === 'undefined') return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    if (!ctxRef.current) {
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 528
      gain.gain.value = 0.0001
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      ctxRef.current = ctx
      oscRef.current = osc
      gainRef.current = gain
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {})
    }

    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(0.035, ctxRef.current.currentTime, 0.4)
    }
  }, [])

  const stopSynthesizedTone = useCallback(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(0.0001, ctxRef.current.currentTime, 0.25)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    if (!muted) {
      startSynthesizedTone()
    } else {
      stopSynthesizedTone()
    }
  }, [enabled, muted, startSynthesizedTone, stopSynthesizedTone])

  const toggle = () => {
    const next = !muted
    setMuted(next)
    localStorage.setItem(AUDIO.localStorageKey, String(next))
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={muted ? 'Unmute 528Hz Solfeggio ambient tone' : 'Mute 528Hz Solfeggio ambient tone'}
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-[#C9A84C]/35 bg-[#120B2E]/80 px-4 py-2 text-xs text-[#F5EFE6] backdrop-blur-md transition-colors hover:border-[#C9A84C]"
    >
      {muted ? <VolumeX className="h-4 w-4 text-[#C9A84C]" /> : <Volume2 className="h-4 w-4 text-[#C9A84C]" />}
      <span className="font-mono tracking-wider">{muted ? '528 Hz Muted' : '528 Hz Playing'}</span>
    </button>
  )
}
