'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { syncAttributionContext } from '@/lib/tracking/attribution'

const ANON_KEY = 'aumveda_anon_id'
const ATTR_COOKIE_KEY = 'aumveda_attr'
const CLICK_FLUSH_INTERVAL_MS = 5000
const CLICK_BATCH_MAX = 20

interface QueuedClick {
  path: string
  tag: string
  label: string
  href: string | null
  at: string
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
  utmMedium?: string | null
  utmSource?: string | null
  fbclid?: string | null
  gclid?: string | null
  ttclid?: string | null
  msclkid?: string | null
  referrer?: string | null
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
  const clickBatchRef = useRef<QueuedClick[]>([])
  const enteredAtRef = useRef(Date.now())
  const lastPathRef = useRef<string | null>(null)

  useEffect(() => {
    // Single source of truth for attribution & anonymous/session IDs.
    const attrCtx = syncAttributionContext()
    const anonId = attrCtx.anonymousId
    const sessionId = attrCtx.sessionId || `sess_${Date.now()}`
    setCookie(ANON_KEY, anonId)

    const fullPath = searchParams?.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname || '/'

    const last = attrCtx.lastTouch
    const trafficChannel = deriveTrafficChannel({
      utmMedium: last.utm_medium,
      utmSource: last.utm_source,
      fbclid: last.fbclid,
      gclid: last.gclid || last.gbraid || last.wbraid,
      ttclid: last.ttclid,
      msclkid: last.msclkid,
      referrer: last.referrer,
    })

    const serverAttrPayload = {
      utmSource: last.utm_source || null,
      utmMedium: last.utm_medium || null,
      utmCampaign: last.utm_campaign || null,
      utmTerm: last.utm_term || null,
      utmContent: last.utm_content || null,
      utmId: searchParams?.get('utm_id') || null,
      fbclid: last.fbclid || null,
      gclid: last.gclid || last.gbraid || last.wbraid || null,
      ttclid: last.ttclid || null,
      msclkid: last.msclkid || null,
      fbp: attrCtx.fbp,
      fbc: attrCtx.fbc,
      gaClientId: readCookie('_ga'),
      referrer: last.referrer || null,
      landingPath: last.landing_page || fullPath,
      trafficChannel,
      capturedAt: last.captured_at || attrCtx.occurredAt,
    }
    setCookie(ATTR_COOKIE_KEY, JSON.stringify(serverAttrPayload), 60 * 60 * 24 * 90)

    const flushClicks = (useBeacon = false) => {
      if (clickBatchRef.current.length === 0) return
      const clicks = clickBatchRef.current.splice(0, clickBatchRef.current.length)
      sendTrack(
        {
          eventName: 'ui_click_batch',
          anonymousId: anonId,
          sessionId,
          pagePath: lastPathRef.current || fullPath,
          payload: { count: clicks.length, clicks },
        },
        useBeacon
      )
    }

    // Flush dwell/scroll/clicks for previous page
    if (lastPathRef.current && lastPathRef.current !== fullPath) {
      flushClicks(true)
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
        ...serverAttrPayload,
        firstTouch: attrCtx.firstTouch,
        lastTouch: attrCtx.lastTouch,
        device: {
          timezone: attrCtx.device.timezone,
          screen: attrCtx.device.screen,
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
      clickBatchRef.current.push({
        path: fullPath,
        tag: target.tagName.toLowerCase(),
        label,
        href: target.getAttribute('href') || null,
        at: new Date().toISOString(),
      })
      if (clickBatchRef.current.length >= CLICK_BATCH_MAX) {
        flushClicks(false)
      }
    }

    const onBeforeUnload = () => {
      flushClicks(true)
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

    const flushTimer = window.setInterval(() => flushClicks(false), CLICK_FLUSH_INTERVAL_MS)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('click', onClick, { passive: true })
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      window.clearInterval(flushTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('click', onClick)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [pathname, searchParams])

  return null
}
