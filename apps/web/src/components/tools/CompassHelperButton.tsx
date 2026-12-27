"use client"

import { useEffect, useState } from 'react'
import { Compass, ExternalLink, Smartphone, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

type DeviceOS = 'ios' | 'android' | 'desktop'

function detectOS(): DeviceOS {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent || ''
  if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios'
  }
  if (/Android/i.test(ua)) {
    return 'android'
  }
  return 'desktop'
}

function headingToVastuDirection(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360
  const dirs = [
    'North',
    'North-East',
    'East',
    'South-East',
    'South',
    'South-West',
    'West',
    'North-West',
  ]
  const index = Math.round(normalized / 45) % 8
  return dirs[index]
}

interface CompassHelperButtonProps {
  label?: string
  className?: string
}

export default function CompassHelperButton({
  label = 'Open Compass',
  className = '',
}: CompassHelperButtonProps) {
  const [open, setOpen] = useState(false)
  const [os, setOs] = useState<DeviceOS>('desktop')
  const [heading, setHeading] = useState<number | null>(null)
  const [sensorStatus, setSensorStatus] = useState<'idle' | 'active' | 'denied' | 'unsupported'>('idle')

  useEffect(() => {
    setOs(detectOS())
  }, [])

  useEffect(() => {
    if (!open) return

    let listening = false
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        setHeading(Math.round(webkitHeading))
        setSensorStatus('active')
        return
      }
      if (typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        // Convert alpha (counter-clockwise from north) to clockwise compass bearing
        const bearing = Math.round((360 - event.alpha) % 360)
        setHeading(bearing)
        setSensorStatus('active')
      }
    }

    const startSensor = async () => {
      if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
        setSensorStatus('unsupported')
        return
      }
      const DevOrient = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>
      }
      if (typeof DevOrient.requestPermission === 'function') {
        try {
          const perm = await DevOrient.requestPermission()
          if (perm !== 'granted') {
            setSensorStatus('denied')
            return
          }
        } catch {
          setSensorStatus('denied')
          return
        }
      }
      window.addEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleOrientation as EventListener, true)
      window.addEventListener('deviceorientation', handleOrientation, true)
      listening = true
    }

    startSensor()

    return () => {
      if (listening) {
        window.removeEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleOrientation as EventListener, true)
        window.removeEventListener('deviceorientation', handleOrientation, true)
      }
    }
  }, [open])

  const openNativeCompass = () => {
    if (os === 'android') {
      window.location.href =
        'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_COMPASS;end'
      setTimeout(() => {
        window.open('https://play.google.com/store/search?q=compass&c=apps', '_blank', 'noopener,noreferrer')
      }, 1200)
    } else if (os === 'ios') {
      window.location.href = 'compass://'
    }
  }

  const directionLabel = heading !== null ? headingToVastuDirection(heading) : null

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className={`rounded-xl border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-800 font-bold text-xs gap-2 ${className}`}
      >
        <Compass className="w-4 h-4 text-emerald-700" />
        {label}
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-400" />
                <h3 className="font-serif font-bold text-base">Vastu Direction Compass</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                aria-label="Close compass"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-center">
              <div className="relative mx-auto w-44 h-44 rounded-full border-4 border-emerald-100 bg-emerald-50/40 flex flex-col items-center justify-center">
                <span className="absolute top-2 text-[10px] font-black text-emerald-700">N</span>
                <span className="absolute bottom-2 text-[10px] font-bold text-slate-400">S</span>
                <span className="absolute right-3 text-[10px] font-bold text-slate-400">E</span>
                <span className="absolute left-3 text-[10px] font-bold text-slate-400">W</span>

                <div
                  className="transition-transform duration-150"
                  style={{ transform: `rotate(${heading ?? 0}deg)` }}
                >
                  <Compass className="w-12 h-12 text-emerald-600" />
                </div>

                {heading !== null ? (
                  <div className="mt-2">
                    <div className="text-xl font-serif font-bold text-slate-900">{heading}°</div>
                    <div className="text-xs font-black uppercase tracking-wider text-emerald-700">
                      {directionLabel}
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 px-4 text-[11px] text-slate-500">
                    {sensorStatus === 'denied'
                      ? 'Compass permission denied. Enable motion/orientation access in browser settings.'
                      : sensorStatus === 'unsupported' || os === 'desktop'
                        ? 'Live compass sensor works on mobile phones. Open on your phone or use your phone’s Compass app.'
                        : 'Move your phone in a figure-8 to calibrate the compass…'}
                  </p>
                )}
              </div>

              <div className="text-left rounded-2xl bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
                <p className="font-bold text-slate-800">How to check Vastu direction:</p>
                <p>1. Stand at the exact center of your house or office.</p>
                <p>2. Face each room (Entrance, Kitchen, Bedroom, etc.) and read the direction above.</p>
              </div>

              {os !== 'desktop' ? (
                <div className="space-y-2">
                  <Button
                    type="button"
                    onClick={openNativeCompass}
                    className="w-full h-11 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {os === 'ios' ? 'Open iPhone Compass App' : 'Open Android Compass App'}
                  </Button>
                  {os === 'ios' && (
                    <p className="text-[11px] text-slate-400">
                      Tip: If Safari doesn’t switch automatically, swipe down on your Home Screen and tap <strong>Compass</strong>, or ask Siri “Open Compass”.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-xl p-3">
                  <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Open this page on your iPhone or Android to use the live compass sensor or launch your phone’s Compass app.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
