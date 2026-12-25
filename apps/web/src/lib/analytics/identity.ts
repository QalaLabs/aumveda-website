import crypto from 'crypto'
import { prisma } from '@aumveda/db'

export interface ParsedDeviceInfo {
  deviceFingerprint: string
  deviceName: string
  deviceType: 'mobile' | 'tablet' | 'desktop'
  browser: string
  os: string
}

export interface MarketingAttribution {
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmTerm: string | null
  utmContent: string | null
  utmId: string | null
  fbclid: string | null
  gclid: string | null
  ttclid: string | null
  msclkid: string | null
  fbp: string | null
  fbc: string | null
  gaClientId: string | null
  referrer: string | null
  trafficChannel: string | null
}

/**
 * Extracts UTM parameters, ad click IDs, and traffic channel from the
 * `aumveda_attr` cookie and/or request payload.
 */
export function extractMarketingAttribution(
  attrCookieRaw: string | undefined,
  payload?: Record<string, unknown>
): MarketingAttribution {
  let cookieAttr: Record<string, unknown> = {}
  if (attrCookieRaw) {
    try {
      cookieAttr = JSON.parse(decodeURIComponent(attrCookieRaw))
    } catch {
      try {
        cookieAttr = JSON.parse(attrCookieRaw)
      } catch {
        cookieAttr = {}
      }
    }
  }
  const pick = (key: string): string | null => {
    const v = payload?.[key] ?? cookieAttr[key]
    return typeof v === 'string' && v.trim() ? v.trim() : null
  }
  return {
    utmSource: pick('utmSource'),
    utmMedium: pick('utmMedium'),
    utmCampaign: pick('utmCampaign'),
    utmTerm: pick('utmTerm'),
    utmContent: pick('utmContent'),
    utmId: pick('utmId'),
    fbclid: pick('fbclid'),
    gclid: pick('gclid'),
    ttclid: pick('ttclid'),
    msclkid: pick('msclkid'),
    fbp: pick('fbp'),
    fbc: pick('fbc'),
    gaClientId: pick('gaClientId'),
    referrer: pick('referrer'),
    trafficChannel: pick('trafficChannel'),
  }
}

export function extractClientIp(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return headers.get('x-real-ip') || headers.get('cf-connecting-ip') || null
}

export function parseUserAgent(uaRaw: string | null | undefined): ParsedDeviceInfo {
  const ua = uaRaw || 'unknown'

  let os = 'Unknown OS'
  if (/Windows NT/i.test(ua)) os = 'Windows'
  else if (/Mac OS X/i.test(ua) && !/iPhone|iPad/i.test(ua)) os = 'macOS'
  else if (/Android/i.test(ua)) os = 'Android'
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS'
  else if (/Linux/i.test(ua)) os = 'Linux'

  let browser = 'Unknown Browser'
  if (/Edg\//i.test(ua)) browser = 'Edge'
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera'
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome'
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari'
  else if (/Firefox\//i.test(ua)) browser = 'Firefox'

  let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop'
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) deviceType = 'tablet'
  else if (/Mobile|iPhone|Android.*Mobile|Windows Phone/i.test(ua)) deviceType = 'mobile'

  const deviceFingerprint = crypto
    .createHash('sha256')
    .update(`${deviceType}|${os}|${browser}|${ua.slice(0, 120)}`)
    .digest('hex')
    .slice(0, 32)

  return {
    deviceFingerprint,
    deviceName: `${browser} on ${os}`,
    deviceType,
    browser,
    os,
  }
}

/**
 * Records or updates a device the user has logged in from.
 */
export async function recordUserDevice(
  userId: string,
  ipAddress: string | null,
  userAgent: string | null
) {
  const parsed = parseUserAgent(userAgent)
  const now = new Date()

  await prisma.userDevice.upsert({
    where: {
      userId_deviceFingerprint: {
        userId,
        deviceFingerprint: parsed.deviceFingerprint,
      },
    },
    create: {
      userId,
      deviceFingerprint: parsed.deviceFingerprint,
      deviceName: parsed.deviceName,
      deviceType: parsed.deviceType,
      browser: parsed.browser,
      os: parsed.os,
      userAgent: userAgent ?? null,
      lastIpAddress: ipAddress,
      firstSeenAt: now,
      lastSeenAt: now,
      loginCount: 1,
    },
    update: {
      lastIpAddress: ipAddress ?? undefined,
      userAgent: userAgent ?? undefined,
      lastSeenAt: now,
      loginCount: { increment: 1 },
    },
  })
}

/**
 * Attributes anonymous sessions, page views, events, and portal telemetry
 * (matched strictly by the per-browser anonymousId cookie — never by IP
 * address, so visitors sharing an IP cannot inherit each other's enquiries)
 * to the authenticated userId once they sign in or register.
 */
export async function backfillAnonymousJourney(
  userId: string,
  anonymousId: string | null | undefined,
  _ipAddress?: string | null | undefined
) {
  if (!anonymousId) return

  const orConditions: Array<Record<string, unknown>> = [{ anonymousId }]
  const sessionOrConditions: Array<Record<string, unknown>> = [{ anonymousId }]

  await Promise.all([
    prisma.event
      .updateMany({
        where: { userId: null, OR: orConditions },
        data: { userId },
      })
      .catch(() => null),
    prisma.pageView
      .updateMany({
        where: { userId: null, OR: orConditions },
        data: { userId },
      })
      .catch(() => null),
    prisma.userSession
      .updateMany({
        where: { userId: null, OR: sessionOrConditions },
        data: { userId },
      })
      .catch(() => null),
    anonymousId
      ? prisma.interactionTelemetry
          .updateMany({
            where: { userId: null, sessionId: anonymousId },
            data: { userId },
          })
          .catch(() => null)
      : Promise.resolve(null),
  ])

  // Copy first-touch & last-touch marketing attribution to User & UserLifecycleSummary,
  // and connect matching Lead -> User
  const [firstSess, lastSess, userRow] = await Promise.all([
    prisma.userSession.findFirst({ where: { userId }, orderBy: { startedAt: 'asc' } }).catch(() => null),
    prisma.userSession.findFirst({ where: { userId }, orderBy: { lastSeenAt: 'desc' } }).catch(() => null),
    prisma.user.findUnique({ where: { id: userId }, select: { email: true } }).catch(() => null),
  ])

  const leadOr: Array<Record<string, unknown>> = []
  if (userRow?.email) leadOr.push({ email: userRow.email.toLowerCase() })
  if (anonymousId) leadOr.push({ anonymousId })
  const firstLead = leadOr.length
    ? await prisma.lead
        .findFirst({
          where: { OR: leadOr },
          orderBy: { createdAt: 'asc' },
          select: { id: true },
        })
        .catch(() => null)
    : null

  if (leadOr.length) {
    await prisma.lead
      .updateMany({
        where: { OR: leadOr, convertedUserId: null },
        data: { status: 'converted', convertedUserId: userId, convertedAt: new Date() },
      })
      .catch(() => null)
  }

  if (firstSess || lastSess || firstLead) {
    await prisma.user
      .update({
        where: { id: userId },
        data: {
          acquiredFromLeadId: firstLead?.id ?? undefined,
          firstUtmSource: firstSess?.utmSource ?? undefined,
          firstUtmMedium: firstSess?.utmMedium ?? undefined,
          firstUtmCampaign: firstSess?.utmCampaign ?? undefined,
          firstLandingPath: firstSess?.landingPath ?? undefined,
          firstReferrer: firstSess?.referrer ?? undefined,
          firstTrafficChannel: firstSess?.trafficChannel ?? undefined,
          lastUtmSource: lastSess?.utmSource ?? undefined,
          lastUtmMedium: lastSess?.utmMedium ?? undefined,
          lastUtmCampaign: lastSess?.utmCampaign ?? undefined,
        },
      })
      .catch(() => null)
  }

  if (firstSess || lastSess) {
    await prisma.userLifecycleSummary
      .upsert({
        where: { userId },
        create: {
          userId,
          joinedAt: new Date(),
          firstSeenAt: firstSess?.startedAt ?? new Date(),
          firstUtmSource: firstSess?.utmSource ?? null,
          firstUtmMedium: firstSess?.utmMedium ?? null,
          firstUtmCampaign: firstSess?.utmCampaign ?? null,
          firstLandingPath: firstSess?.landingPath ?? null,
          firstReferrer: firstSess?.referrer ?? null,
          firstTrafficChannel: firstSess?.trafficChannel ?? null,
          lastUtmSource: lastSess?.utmSource ?? null,
          lastUtmMedium: lastSess?.utmMedium ?? null,
          lastUtmCampaign: lastSess?.utmCampaign ?? null,
        },
        update: {
          firstUtmSource: firstSess?.utmSource ?? undefined,
          firstUtmMedium: firstSess?.utmMedium ?? undefined,
          firstUtmCampaign: firstSess?.utmCampaign ?? undefined,
          firstLandingPath: firstSess?.landingPath ?? undefined,
          firstReferrer: firstSess?.referrer ?? undefined,
          firstTrafficChannel: firstSess?.trafficChannel ?? undefined,
          lastUtmSource: lastSess?.utmSource ?? undefined,
          lastUtmMedium: lastSess?.utmMedium ?? undefined,
          lastUtmCampaign: lastSess?.utmCampaign ?? undefined,
        },
      })
      .catch(() => null)
  }
}
