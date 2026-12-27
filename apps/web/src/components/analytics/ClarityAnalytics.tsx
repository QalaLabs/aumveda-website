'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Clarity from '@microsoft/clarity'
import { syncAttributionContext } from '@/lib/tracking/attribution'

export const CLARITY_PROJECT_ID =
  process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || ''

let clarityInitialized = false

export function isClarityReady(): boolean {
  return clarityInitialized && Boolean(CLARITY_PROJECT_ID)
}

export function trackClarityEvent(
  eventName: string,
  tags?: Record<string, string | string[]>,
  upgradeReason?: string
) {
  if (!isClarityReady()) return
  try {
    Clarity.event(eventName)
    if (tags) {
      for (const [key, value] of Object.entries(tags)) {
        if (value !== undefined && value !== '') {
          Clarity.setTag(key, value)
        }
      }
    }
    if (upgradeReason) {
      Clarity.upgrade(upgradeReason)
    }
  } catch {
    // Never let analytics throw in UI
  }
}

const PROTECTED_ROUTE_PREFIXES = ['/practitioner', '/dashboard', '/community', '/admin']

function isProtectedRoute(pathname: string | null): boolean {
  if (!pathname) return false
  return PROTECTED_ROUTE_PREFIXES.some(prefix => pathname.startsWith(prefix))
}

function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const stored =
      window.localStorage.getItem('aumveda_analytics_consent') ||
      window.localStorage.getItem('cookie_consent')
    if (stored === 'granted' || stored === 'accepted') return true
    return /(?:^|;\s*)aumveda_consent=(?:granted|accepted)/i.test(document.cookie)
  } catch {
    return false
  }
}

export function ClarityAnalytics() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const anonIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!CLARITY_PROJECT_ID || clarityInitialized) return
    if (isProtectedRoute(pathname) || !hasAnalyticsConsent()) return
    try {
      Clarity.init(CLARITY_PROJECT_ID)
      Clarity.consentV2({
        ad_Storage: 'granted',
        analytics_Storage: 'granted',
      })
      clarityInitialized = true
    } catch {
      // Ignore initialization errors
    }
  }, [pathname])

  useEffect(() => {
    if (!isClarityReady() || isProtectedRoute(pathname) || !hasAnalyticsConsent()) return
    try {
      const routePath = pathname || '/'
      const userRole = (session?.user as { role?: string } | undefined)?.role || null
      const attr = syncAttributionContext({
        userId: session?.user?.id ?? null,
        userRole,
      })

      const workspace = 'public'

      // Never pass user PII (like session.user.name) to Clarity.
      Clarity.identify(attr.roleUserId, attr.sessionId ?? undefined, routePath)
      Clarity.setTag('route', routePath)
      Clarity.setTag('workspace', workspace)
      Clarity.setTag('role_user_id', attr.roleUserId)
      Clarity.setTag('client_id', attr.anonymousId)
      Clarity.setTag('anonymous_id', attr.anonymousId)
      if (attr.sessionId) Clarity.setTag('session_id', attr.sessionId)
      Clarity.setTag('user_role', attr.userRole)
      Clarity.setTag('device_id', attr.device.deviceId)
      Clarity.setTag('device_type', attr.device.deviceType)
      Clarity.setTag('device_os', attr.device.os)
      Clarity.setTag('timezone', attr.device.timezone)
      Clarity.setTag('local_date', attr.localDate)
      if (attr.madid) Clarity.setTag('madid', attr.madid)
      if (attr.lastTouch.fbclid) Clarity.setTag('fbclid', attr.lastTouch.fbclid)
      if (attr.lastTouch.gclid) Clarity.setTag('gclid', attr.lastTouch.gclid)
      if (attr.lastTouch.utm_source) Clarity.setTag('utm_source', attr.lastTouch.utm_source)
      if (attr.lastTouch.utm_campaign) Clarity.setTag('utm_campaign', attr.lastTouch.utm_campaign)
    } catch {
      // Ignore identify/tag errors
    }
  }, [pathname, session?.user])

  return null
}
