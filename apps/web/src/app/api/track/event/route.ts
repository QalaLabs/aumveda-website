import { getServerSession } from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'
import { authOptions } from '@/lib/auth'
import { prisma } from '@aumveda/db'
import { dispatchServerEvent, generateEventId, ServerEventPayload } from '@/lib/tracking/gtm-server'
import { extractClientIp, extractMarketingAttribution, parseUserAgent } from '@/lib/analytics/identity'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body = await req.json()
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
    } = body

    const finalEventName = String(eventName || name || '').trim()
    if (!finalEventName) {
      return NextResponse.json({ error: 'Missing event name' }, { status: 400 })
    }

    const eventId = String(clientEventId || generateEventId())
    const userId = session?.user?.id || user?.userId || null
    const anonymousId =
      (typeof bodyAnonId === 'string' && bodyAnonId.trim()) ||
      req.cookies.get('aumveda_anon_id')?.value ||
      user?.clientId ||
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
      (customData?.userRole as string) ||
      (userId ? 'client' : 'guest')
    const roleUserId =
      (customData?.roleUserId as string) ||
      (userId ? `${userRole}:${userId}` : `guest:${anonymousId || 'anonymous'}`)
    const clientIp = extractClientIp(req.headers)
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

    const eventRecord = await prisma.event.create({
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
    })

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

    return NextResponse.json({
      success: true,
      eventId: eventRecord.eventId,
    })
  } catch (error: any) {
    console.error('[Track Event API] Error:', error)
    return NextResponse.json({ error: 'Failed to record tracking event' }, { status: 500 })
  }
}
