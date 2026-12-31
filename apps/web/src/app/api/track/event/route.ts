import { getServerSession } from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@aumveda/db'
import { dispatchServerEvent, generateEventId, ServerEventPayload } from '@/lib/tracking/gtm-server'
import { extractClientIp, extractMarketingAttribution, parseUserAgent } from '@/lib/analytics/identity'

const BLOCKED_CLIENT_EVENTS = new Set([
  'purchase',
  'aumvedapurchase',
  'purchase.completed',
  'payment.success',
  'order.paid',
])

const trackEventSchema = z.object({
  name: z.string().max(120).optional(),
  eventName: z.string().max(120).optional(),
  payload: z.record(z.unknown()).optional(),
  customData: z.record(z.unknown()).optional(),
  user: z
    .object({
      clientId: z.string().max(191).optional().nullable(),
      email: z.string().max(191).optional().nullable(),
      phone: z.string().max(50).optional().nullable(),
      firstName: z.string().max(100).optional().nullable(),
      lastName: z.string().max(100).optional().nullable(),
      city: z.string().max(100).optional().nullable(),
      country: z.string().max(100).optional().nullable(),
      fbp: z.string().max(1000).optional().nullable(),
      fbc: z.string().max(1000).optional().nullable(),
    })
    .passthrough()
    .optional(),
  eventId: z.string().max(120).optional(),
  eventSourceUrl: z.string().max(2000).optional(),
  anonymousId: z.string().max(191).optional(),
  sessionId: z.string().max(191).optional(),
  pagePath: z.string().max(2000).optional(),
})

const RATE_WINDOW_MS = 60_000
const RATE_MAX_EVENTS = 60
const rateBuckets = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(key: string): boolean {
  const now = Date.now()
  const entry = rateBuckets.get(key)
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > RATE_MAX_EVENTS
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers)
    if (isRateLimited(clientIp || 'unknown')) {
      return NextResponse.json({ error: 'Too many events' }, { status: 429 })
    }

    const session = await getServerSession(authOptions)
    const rawBody = await req.json().catch(() => null)
    const parsed = trackEventSchema.safeParse(rawBody)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid event payload' }, { status: 400 })
    }

    const {
      name,
      eventName,
      payload,
      customData,
      user,
      eventId: clientEventId,
      eventSourceUrl,
      anonymousId: bodyAnonId,
      sessionId: bodySessionId,
      pagePath: bodyPagePath,
    } = parsed.data

    const finalEventName = String(eventName || name || '').trim()
    if (!finalEventName) {
      return NextResponse.json({ error: 'Missing event name' }, { status: 400 })
    }
    if (BLOCKED_CLIENT_EVENTS.has(finalEventName.toLowerCase())) {
      return NextResponse.json({ error: 'Server-only event cannot be triggered from client' }, { status: 403 })
    }

    const eventId = String(clientEventId || generateEventId())
    // Never trust userId from an unauthenticated client payload.
    const userId = session?.user?.id || null
    const anonymousId =
      (typeof bodyAnonId === 'string' && bodyAnonId.trim()) ||
      req.cookies.get('aumveda_anon_id')?.value ||
      (typeof user?.clientId === 'string' ? user.clientId : null) ||
      null
    const sessionId =
      (typeof bodySessionId === 'string' && bodySessionId.trim()) ||
      (typeof payload?.sessionId === 'string' && payload.sessionId.trim()) ||
      null
    const pagePath =
      (typeof bodyPagePath === 'string' && bodyPagePath.trim()) ||
      (typeof payload?.path === 'string' && payload.path.trim()) ||
      null

    const userRole =
      (session?.user as { role?: string } | undefined)?.role ||
      (userId ? 'client' : 'guest')
    const roleUserId = userId ? `${userRole}:${userId}` : `guest:${anonymousId || 'anonymous'}`
    const userAgent = req.headers.get('user-agent') || null
    const parsedUa = parseUserAgent(userAgent)

    const geoLocation = {
      country:
        req.headers.get('x-vercel-ip-country') ||
        req.headers.get('cf-ipcountry') ||
        req.headers.get('x-appengine-country') ||
        null,
      region:
        req.headers.get('x-vercel-ip-country-region') ||
        req.headers.get('x-appengine-region') ||
        null,
      city:
        req.headers.get('x-vercel-ip-city') ||
        req.headers.get('x-appengine-city') ||
        null,
      timezone: (customData?.device as { timezone?: string } | undefined)?.timezone || null,
    }

    const rawPayload = payload || customData || {}
    const enrichedPayload = {
      ...rawPayload,
      roleUserId,
      userRole,
      userId,
      anonymousId,
      sessionId,
      pagePath,
      occurredAt: rawPayload.occurredAt || new Date().toISOString(),
      localDate: rawPayload.localDate || new Date().toISOString().slice(0, 10),
      location: geoLocation,
    }

    let eventRecord: { eventId: string; id: number }
    try {
      eventRecord = await prisma.event.create({
        data: {
          eventId,
          userId: userId ?? undefined,
          anonymousId,
          sessionId,
          pagePath,
          eventName: finalEventName,
          payload: JSON.parse(JSON.stringify(enrichedPayload)),
          source: 'client',
          ipAddress: clientIp,
          userAgent,
          forwarded: false,
        },
        select: { id: true, eventId: true },
      })
    } catch (dbErr) {
      console.warn('[Track Event API] Database unavailable, skipping persistence:', dbErr)
      return NextResponse.json({ success: true, eventId, skippedDb: true, degraded: true }, { status: 202 })
    }

    // Upsert visitor session & page view in MySQL
    if (sessionId && anonymousId) {
      const isPageView = finalEventName === 'page_view'
      const attr = extractMarketingAttribution(req.cookies.get('aumveda_attr')?.value, rawPayload)
      await prisma.userSession
        .upsert({
          where: { sessionId },
          create: {
            sessionId,
            anonymousId,
            userId,
            ipAddress: clientIp,
            userAgent,
            deviceType: parsedUa.deviceType,
            browser: parsedUa.browser,
            os: parsedUa.os,
            country: geoLocation.country,
            city: geoLocation.city,
            landingPath: pagePath,
            referrer: attr.referrer,
            utmSource: attr.utmSource,
            utmMedium: attr.utmMedium,
            utmCampaign: attr.utmCampaign,
            utmTerm: attr.utmTerm,
            utmContent: attr.utmContent,
            utmId: attr.utmId,
            fbclid: attr.fbclid,
            gclid: attr.gclid,
            ttclid: attr.ttclid,
            msclkid: attr.msclkid,
            fbp: attr.fbp ?? user?.fbp ?? null,
            fbc: attr.fbc ?? user?.fbc ?? null,
            gaClientId: attr.gaClientId,
            trafficChannel: attr.trafficChannel,
            pageViewsCount: isPageView ? 1 : 0,
            eventsCount: 1,
          },
          update: {
            userId: userId ?? undefined,
            ipAddress: clientIp ?? undefined,
            lastSeenAt: new Date(),
            utmSource: attr.utmSource ?? undefined,
            utmMedium: attr.utmMedium ?? undefined,
            utmCampaign: attr.utmCampaign ?? undefined,
            utmTerm: attr.utmTerm ?? undefined,
            utmContent: attr.utmContent ?? undefined,
            utmId: attr.utmId ?? undefined,
            fbclid: attr.fbclid ?? undefined,
            gclid: attr.gclid ?? undefined,
            ttclid: attr.ttclid ?? undefined,
            msclkid: attr.msclkid ?? undefined,
            trafficChannel: attr.trafficChannel ?? undefined,
            pageViewsCount: isPageView ? { increment: 1 } : undefined,
            eventsCount: { increment: 1 },
          },
        })
        .catch(() => null)
    }

    if (finalEventName === 'page_view' && pagePath) {
      await prisma.pageView
        .create({
          data: {
            sessionId,
            anonymousId,
            userId,
            path: pagePath,
            title: typeof rawPayload.title === 'string' ? rawPayload.title : null,
            referrer: typeof rawPayload.referrer === 'string' ? rawPayload.referrer : null,
            ipAddress: clientIp,
          },
        })
        .catch(() => null)
    } else if (finalEventName === 'page_exit' && sessionId && pagePath) {
      const latestView = await prisma.pageView
        .findFirst({
          where: { sessionId, path: pagePath },
          orderBy: { createdAt: 'desc' },
          select: { id: true },
        })
        .catch(() => null)
      if (latestView) {
        await prisma.pageView
          .update({
            where: { id: latestView.id },
            data: {
              scrollDepthPct: Number(rawPayload.scrollDepthPct) || 0,
              dwellMs: Number(rawPayload.dwellMs) || 0,
              clicksCount: Number(rawPayload.clicksCount) || 0,
            },
          })
          .catch(() => null)
      }
    }

    // Server-Side GTM Dispatch Payload
    const serverPayload: ServerEventPayload = {
      eventName: finalEventName,
      eventId: eventRecord.eventId,
      eventSourceUrl: eventSourceUrl || req.headers.get('referer') || undefined,
      user: {
        userId,
        email: session?.user?.email || user?.email || null,
        phone: user?.phone || null,
        firstName: user?.firstName || null,
        lastName: user?.lastName || null,
        city: geoLocation.city || user?.city || null,
        country: geoLocation.country || user?.country || null,
        clientIp,
        userAgent,
        fbp: user?.fbp || null,
        fbc: user?.fbc || null,
        clientId: anonymousId || user?.clientId || null,
      },
      customData: enrichedPayload,
    }

    const TELEMETRY_ONLY_EVENTS = new Set(['ui_click', 'ui_click_batch', 'page_exit'])
    if (!TELEMETRY_ONLY_EVENTS.has(finalEventName)) {
      dispatchServerEvent(serverPayload)
        .then(async (result) => {
          if (result.dispatchedToGtm || result.metaCapiSuccess || result.ga4Success) {
            await prisma.event
              .update({
                where: { id: eventRecord.id },
                data: { forwarded: true },
              })
              .catch(() => {})
          }
        })
        .catch((err) => {
          console.warn(`[Track Event API] Dispatch warning for ${finalEventName}:`, err)
        })
    }

    return NextResponse.json({
      success: true,
      eventId: eventRecord.eventId,
    })
  } catch (error: any) {
    if (error?.name === 'PrismaClientInitializationError') {
      console.warn('[Track Event API] Database unavailable, skipping persistence')
      return NextResponse.json({ success: true, skippedDb: true })
    }
    console.error('[Track Event API] Error:', error)
    return NextResponse.json({ error: 'Failed to record tracking event' }, { status: 500 })
  }
}
