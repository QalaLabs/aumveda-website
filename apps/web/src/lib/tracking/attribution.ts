'use client'

export interface ClickAndUtmAttribution {
  fbclid?: string
  gclid?: string
  gbraid?: string
  wbraid?: string
  ttclid?: string
  msclkid?: string
  li_fat_id?: string
  epik?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  referrer?: string
  landing_page?: string
  captured_at?: string
}

export interface DeviceInfo {
  deviceId: string
  madid: string | null
  deviceType: 'mobile' | 'tablet' | 'desktop'
  os: string
  browser: string
  language: string
  screen: string
  timezone: string
}

export interface AttributionContext {
  userId: string | null
  userRole: string
  roleUserId: string
  anonymousId: string
  sessionId: string | null
  madid: string | null
  device: DeviceInfo
  occurredAt: string
  localDate: string
  fbp: string | null
  fbc: string | null
  firstTouch: ClickAndUtmAttribution
  lastTouch: ClickAndUtmAttribution
}

const STORAGE_KEY = 'aumveda_attribution_v1'
const ANON_ID_KEY = 'aumveda_anon_id'
const SESSION_ID_KEY = 'aumveda_sid'
const DEVICE_ID_KEY = 'aumveda_device_id'
const MADID_KEY = 'aumveda_madid'

const CLICK_AND_UTM_KEYS = [
  'fbclid',
  'gclid',
  'gbraid',
  'wbraid',
  'ttclid',
  'msclkid',
  'li_fat_id',
  'epik',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const

function safeGetStorage(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSetStorage(key: string, val: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, val)
  } catch {
    // Ignore storage quota/privacy errors
  }
}

function getOrCreateId(key: string, prefix: string): string {
  const existing = safeGetStorage(key)
  if (existing) return existing
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
  const created = `${prefix}_${rand}`
  safeSetStorage(key, created)
  return created
}

function detectDeviceInfo(): DeviceInfo {
  const deviceId = getOrCreateId(DEVICE_ID_KEY, 'dev')
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      deviceId,
      madid: null,
      deviceType: 'desktop',
      os: 'Unknown',
      browser: 'Unknown',
      language: 'en',
      screen: '0x0',
      timezone: 'UTC',
    }
  }

  const ua = navigator.userAgent || ''
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))
  const isMobile = !isTablet && /Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
  const deviceType: DeviceInfo['deviceType'] = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop'

  let os = 'Other'
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS'
  else if (/Android/i.test(ua)) os = 'Android'
  else if (/Windows/i.test(ua)) os = 'Windows'
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS'
  else if (/Linux/i.test(ua)) os = 'Linux'

  let browser = 'Other'
  if (/Edg\//i.test(ua)) browser = 'Edge'
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome'
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari'
  else if (/Firefox\//i.test(ua)) browser = 'Firefox'

  // Capture MADID from query params, native bridge, or localStorage
  const params = new URLSearchParams(window.location.search)
  const bridge = (window as unknown as { __AUMVEDA_NATIVE__?: { madid?: string; idfa?: string; gaid?: string } }).__AUMVEDA_NATIVE__
  const urlMadid =
    params.get('madid') ||
    params.get('idfa') ||
    params.get('gaid') ||
    params.get('aaid') ||
    params.get('advertising_id') ||
    bridge?.madid ||
    bridge?.idfa ||
    bridge?.gaid ||
    null

  if (urlMadid) {
    safeSetStorage(MADID_KEY, urlMadid)
  }
  const madid = urlMadid || safeGetStorage(MADID_KEY)

  let timezone = 'UTC'
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    timezone = 'UTC'
  }

  return {
    deviceId,
    madid,
    deviceType,
    os,
    browser,
    language: navigator.language || 'en',
    screen: typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : '0x0',
    timezone,
  }
}

function getCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null
  const prefix = `${name}=`
  const parts = document.cookie ? document.cookie.split('; ') : []
  for (const part of parts) {
    if (part.startsWith(prefix)) {
      return decodeURIComponent(part.slice(prefix.length))
    }
  }
  return null
}

function getLocalDateIso(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function syncAttributionContext(identity?: {
  userId?: string | null
  userRole?: string | null
}): AttributionContext {
  const cookieAnon = getCookieValue(ANON_ID_KEY)
  const anonymousId = cookieAnon || getOrCreateId(ANON_ID_KEY, 'anon')
  if (cookieAnon) {
    safeSetStorage(ANON_ID_KEY, cookieAnon)
  } else if (typeof document !== 'undefined') {
    try {
      document.cookie = `${ANON_ID_KEY}=${encodeURIComponent(anonymousId)}; path=/; max-age=31536000; SameSite=Lax`
    } catch {
      // Ignore cookie errors
    }
  }

  let sessionId: string | null = null
  if (typeof window !== 'undefined') {
    try {
      sessionId = window.sessionStorage.getItem(SESSION_ID_KEY)
      if (!sessionId) {
        sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
        window.sessionStorage.setItem(SESSION_ID_KEY, sessionId)
      }
    } catch {
      sessionId = null
    }
  }

  const device = detectDeviceInfo()
  const nowIso = new Date().toISOString()
  const localDate = getLocalDateIso()

  let stored: {
    userId?: string | null
    userRole?: string
    firstTouch?: ClickAndUtmAttribution
    lastTouch?: ClickAndUtmAttribution
  } = {}

  const raw = safeGetStorage(STORAGE_KEY)
  if (raw) {
    try {
      stored = JSON.parse(raw)
    } catch {
      stored = {}
    }
  }

  const incoming: ClickAndUtmAttribution = {}
  let hasNewParams = false

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    for (const key of CLICK_AND_UTM_KEYS) {
      const val = params.get(key)
      if (val) {
        incoming[key] = val.slice(0, 300)
        hasNewParams = true
      }
    }
    if (!stored.firstTouch?.landing_page) {
      incoming.landing_page = window.location.pathname
    }
    if (typeof document !== 'undefined' && document.referrer && !stored.firstTouch?.referrer) {
      incoming.referrer = document.referrer.slice(0, 300)
    }
  }

  const firstTouch: ClickAndUtmAttribution = stored.firstTouch?.captured_at
    ? stored.firstTouch
    : {
        ...incoming,
        captured_at: nowIso,
      }

  const lastTouch: ClickAndUtmAttribution = hasNewParams
    ? {
        ...(stored.lastTouch || {}),
        ...incoming,
        captured_at: nowIso,
      }
    : stored.lastTouch || firstTouch

  const userId = identity?.userId !== undefined ? identity.userId : (stored.userId ?? null)
  const userRole = identity?.userRole || stored.userRole || (userId ? 'client' : 'guest')
  const roleUserId = userId ? `${userRole}:${userId}` : `guest:${anonymousId}`

  safeSetStorage(
    STORAGE_KEY,
    JSON.stringify({
      userId,
      userRole,
      firstTouch,
      lastTouch,
    })
  )

  const fbp = getCookieValue('_fbp')
  let fbc = getCookieValue('_fbc')
  if (!fbc && (lastTouch.fbclid || firstTouch.fbclid)) {
    fbc = `fb.1.${Date.now()}.${lastTouch.fbclid || firstTouch.fbclid}`
  }

  return {
    userId,
    userRole,
    roleUserId,
    anonymousId,
    sessionId,
    madid: device.madid,
    device,
    occurredAt: nowIso,
    localDate,
    fbp,
    fbc,
    firstTouch,
    lastTouch,
  }
}

export function getAttributionContext(): AttributionContext {
  return syncAttributionContext()
}
