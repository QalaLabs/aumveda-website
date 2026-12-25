import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { z } from 'zod'
import { dispatchServerEvent, generateEventId } from '@/lib/tracking/gtm-server'

const schema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  goal: z.string().max(200).optional(),
  concerns: z.array(z.string()).optional(),
  message: z.string().max(2000).optional(),
  tool: z.string().optional(),
  result: z.string().optional(),
  source: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  draftId: z.string().max(120).optional(),
  eventId: z.string().max(120).optional(),
  customEventId: z.string().max(120).optional(),
  fbp: z.string().max(1000).nullable().optional(),
  fbc: z.string().max(1000).nullable().optional(),
  eventSourceUrl: z.string().max(2000).optional(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const {
    name,
    email,
    phone,
    goal,
    concerns,
    message,
    tool,
    result,
    source,
    metadata,
    draftId,
    eventId,
    customEventId,
    fbp,
    fbc,
    eventSourceUrl,
  } = parsed.data

  const leadEventId = eventId || generateEventId()
  const leadCustomEventId = customEventId || generateEventId()
  const nameParts = name.trim().split(/\s+/)
  const firstName = nameParts[0] || null
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : null
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || null
  const userAgent = req.headers.get('user-agent') || null
  const anonId = req.cookies.get('aumveda_anon_id')?.value ?? null
  const { extractMarketingAttribution } = await import('@/lib/analytics/identity')
  const attr = extractMarketingAttribution(req.cookies.get('aumveda_attr')?.value, metadata)
  const sourceUrl = eventSourceUrl || req.headers.get('referer') || undefined
  const cleanEmail = email.toLowerCase().trim()

  try {
    await prisma.event.create({
      data: {
        eventId: leadEventId,
        anonymousId: anonId,
        pagePath: sourceUrl ?? null,
        eventName: 'lead_magnet',
        payload: {
          name,
          email: cleanEmail,
          phone: phone ?? '',
          goal: goal ?? '',
          concerns: concerns ?? [],
          message: message ?? '',
          tool: tool ?? 'unknown',
          result: result ?? '',
          source: source ?? 'tool_page',
          ...(metadata ? { metadata: JSON.parse(JSON.stringify(metadata)) } : {}),
        },
        source: 'server',
        ipAddress: clientIp,
        userAgent,
      },
    })
    await prisma.lead.upsert({
      where: { externalId: leadEventId },
      create: {
        externalId: leadEventId,
        leadType: source === 'contact' ? 'contact' : 'lead_magnet',
        status: 'submitted',
        name,
        email: cleanEmail,
        phone: phone ?? null,
        goal: goal ?? null,
        concerns: concerns ?? [],
        message: message ?? null,
        tool: tool ?? 'unknown',
        result: result ?? null,
        source: source ?? 'tool_page',
        pagePath: sourceUrl ?? null,
        landingPath: sourceUrl ?? null,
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
        fbp: fbp ?? attr.fbp,
        fbc: fbc ?? attr.fbc,
        gaClientId: attr.gaClientId,
        referrer: attr.referrer,
        trafficChannel: attr.trafficChannel,
        anonymousId: anonId,
        ipAddress: clientIp,
        userAgent,
        formData: JSON.parse(JSON.stringify(body)),
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
      },
      update: {
        status: 'submitted',
        name,
        email: cleanEmail,
        phone: phone ?? null,
        goal: goal ?? null,
        message: message ?? null,
      },
    })
    if (draftId) {
      await Promise.all([
        prisma.event.deleteMany({
          where: { eventId: draftId, eventName: 'lead_draft' },
        }),
        prisma.lead.deleteMany({
          where: { externalId: draftId, status: 'partial' },
        }),
      ])
    }
  } catch (err) {
    console.error('[leads] DB write error:', err)
    return NextResponse.json({ error: 'Failed to save enquiry' }, { status: 500 })
  }

  const userPayload = {
    email: email.toLowerCase().trim(),
    phone: phone || null,
    firstName,
    lastName,
    clientIp,
    userAgent,
    fbp: fbp ?? null,
    fbc: fbc ?? null,
  }

  const customData = {
    contentName: result || tool || 'Aumveda Lead',
    contentCategory: goal || source || 'lead_capture',
    leadSource: source || 'tool_page',
    tool: tool || 'unknown',
    goal: goal || '',
    result: result || '',
    currency: 'INR',
  }

  // Standard Meta Lead + Custom AumvedaLead (deduplicated with browser Pixel via eventId)
  Promise.allSettled([
    dispatchServerEvent({
      eventName: 'lead_magnet',
      eventId: leadEventId,
      eventSourceUrl: sourceUrl,
      user: userPayload,
      customData,
    }),
    dispatchServerEvent({
      eventName: 'AumvedaLead',
      eventId: leadCustomEventId,
      eventSourceUrl: sourceUrl,
      user: userPayload,
      customData,
    }),
  ]).catch(() => {})

  return NextResponse.json({ ok: true, eventId: leadEventId }, { status: 200 })
}
