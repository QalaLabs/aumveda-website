'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { getAttributionContext } from '@/lib/tracking/attribution'

const ANON_KEY = 'aumveda_anon_id'
const SESSION_KEY = 'aumveda_sid'
const ATTR_KEY = 'aumveda_attr'

function getOrCreateId(storage: Storage, key: string, prefix: string): string {
  try {
    let val = storage.getItem(key)
    if (!val) {
      val = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
      storage.setItem(key, val)
    }
    return val
  } catch {
    return `${prefix}_${Date.now()}`
  }
}

function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
  } catch {
    return null
  }
}

function setCookie(name: string, value: string, maxAgeSec = 31536000) {
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSec}; SameSite=Lax`
  } catch {
    // ignore cookie errors in restricted contexts
  }
}

function deriveTrafficChannel(params: {
  utmMedium: string | null
  utmSource: string | null
  fbclid: string | null
  gclid: string | null
  ttclid: string | null
  msclkid: string | null
  referrer: string | null
}): string {
  const med = (params.utmMedium || '').toLowerCase()
  const src = (params.utmSource || '').toLowerCase()
  if (params.fbclid || params.ttclid || ['cpc', 'ppc', 'paid', 'paid_social', 'paidsocial'].includes(med)) {
    if (params.gclid || params.msclkid || src.includes('google') || src.includes('bing')) return 'paid_search'
    return 'paid_social'
  }
  if (params.gclid || params.msclkid) return 'paid_search'
  if (med === 'email' || src.includes('mail') || src.includes('newsletter')) return 'email'
  if (src.includes('whatsapp') || med === 'whatsapp') return 'whatsapp'
  if (med === 'organic' || med === 'social' || src.includes('instagram') || src.includes('youtube') || src.includes('facebook')) {
    return 'organic_social'
  }
  if (params.referrer) {
    if (/google\.|bing\.|duckduckgo\.|yahoo\./i.test(params.referrer)) return 'organic_search'
    return 'referral'
  }
  return 'direct'
}

function sendTrack(payload: Record<string, unknown>, useBeacon = false) {
  const body = JSON.stringify(payload)
  if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
    try {
      const blob = new Blob([body], { type: 'application/json' })
      navigator.sendBeacon('/api/track/event', blob)
      return
    } catch {
      // fall back to fetch
    }
  }
  fetch('/api/track/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: useBeacon,
  }).catch(() => {})
}

export function JourneyTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const maxScrollRef = useRef(0)
  const clicksRef = useRef(0)
  const enteredAtRef = useRef(Date.now())
  const lastPathRef = useRef<string | null>(null)

  useEffect(() => {
    const sharedAttr = getAttributionContext()
    const anonId = sharedAttr.anonymousId || getOrCreateId(window.localStorage, ANON_KEY, 'anon')
    const sessionId = sharedAttr.sessionId || getOrCreateId(window.sessionStorage, SESSION_KEY, 'sess')
    setCookie(ANON_KEY, anonId)

    const fullPath = searchParams?.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname || '/'

    const utmSource = searchParams?.get('utm_source') || null
    const utmMedium = searchParams?.get('utm_medium') || null
    const utmCampaign = searchParams?.get('utm_campaign') || null
    const utmTerm = searchParams?.get('utm_term') || null
    const utmContent = searchParams?.get('utm_content') || null
    const utmId = searchParams?.get('utm_id') || null
    const fbclid = searchParams?.get('fbclid') || null
    const gclid = searchParams?.get('gclid') || searchParams?.get('gbraid') || searchParams?.get('wbraid') || null
    const ttclid = searchParams?.get('ttclid') || null
    const msclkid = searchParams?.get('msclkid') || null
    const fbp = readCookie('_fbp')
    const fbc = readCookie('_fbc')
    const gaClientId = readCookie('_ga')
    const referrer = document.referrer || null
    const trafficChannel = deriveTrafficChannel({
      utmMedium,
      utmSource,
      fbclid,
      gclid,
      ttclid,
      msclkid,
      referrer,
    })

    // Persist first-touch & last-touch marketing attribution
    let storedAttr: Record<string, unknown> = {}
    try {
      const raw = window.localStorage.getItem(ATTR_KEY)
      if (raw) storedAttr = JSON.parse(raw)
    } catch {
      storedAttr = {}
    }

    const hasCampaignSignal = Boolean(
      utmSource || utmMedium || utmCampaign || fbclid || gclid || ttclid || msclkid
    )
    const currentTouch = {
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      utmId,
      fbclid,
      gclid,
      ttclid,
      msclkid,
      fbp,
      fbc,
      gaClientId,
      referrer,
      landingPath: fullPath,
      trafficChannel,
      capturedAt: new Date().toISOString(),
    }

    const nextAttr = {
      firstTouch: storedAttr.firstTouch || currentTouch,
      lastTouch: hasCampaignSignal || !storedAttr.lastTouch ? currentTouch : storedAttr.lastTouch,
    }
    try {
      window.localStorage.setItem(ATTR_KEY, JSON.stringify(nextAttr))
      setCookie(ATTR_KEY, JSON.stringify(nextAttr.lastTouch), 60 * 60 * 24 * 90)
    } catch {
      // ignore storage errors
    }

    // Flush dwell/scroll/clicks for previous page
    if (lastPathRef.current && lastPathRef.current !== fullPath) {
      sendTrack(
        {
          eventName: 'page_exit',
          anonymousId: anonId,
          sessionId,
          pagePath: lastPathRef.current,
          payload: {
            path: lastPathRef.current,
            dwellMs: Date.now() - enteredAtRef.current,
            scrollDepthPct: maxScrollRef.current,
            clicksCount: clicksRef.current,
          },
        },
        true
      )
    }

    lastPathRef.current = fullPath
    enteredAtRef.current = Date.now()
    maxScrollRef.current = 0
    clicksRef.current = 0

    sendTrack({
      eventName: 'page_view',
      anonymousId: anonId,
      sessionId,
      pagePath: fullPath,
      eventSourceUrl: window.location.href,
      payload: {
        path: fullPath,
        title: document.title,
        ...currentTouch,
        firstTouch: nextAttr.firstTouch,
        lastTouch: nextAttr.lastTouch,
        device: {
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screen: `${window.screen.width}x${window.screen.height}`,
        },
      },
    })

    const onScroll = () => {
      const doc = document.documentElement
      const total = doc.scrollHeight - window.innerHeight
      if (total <= 0) return
      const pct = Math.min(100, Math.round((window.scrollY / total) * 100))
      if (pct > maxScrollRef.current) maxScrollRef.current = pct
    }

    const onClick = (e: MouseEvent) => {
      clicksRef.current += 1
      const target = (e.target as HTMLElement | null)?.closest('a,button,[data-track]') as HTMLElement | null
      if (!target) return
      const label =
        target.getAttribute('data-track') ||
        target.getAttribute('aria-label') ||
        target.textContent?.trim().slice(0, 60) ||
        target.tagName
      sendTrack({
        eventName: 'ui_click',
        anonymousId: anonId,
        sessionId,
        pagePath: fullPath,
        payload: {
          path: fullPath,
          tag: target.tagName.toLowerCase(),
          label,
          href: target.getAttribute('href') || null,
        },
      })
    }

    const onBeforeUnload = () => {
      sendTrack(
        {
          eventName: 'page_exit',
          anonymousId: anonId,
          sessionId,
          pagePath: fullPath,
          payload: {
            path: fullPath,
            dwellMs: Date.now() - enteredAtRef.current,
            scrollDepthPct: maxScrollRef.current,
            clicksCount: clicksRef.current,
          },
        },
        true
      )
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('click', onClick, { passive: true })
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('click', onClick)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [pathname, searchParams])

  return null
}
