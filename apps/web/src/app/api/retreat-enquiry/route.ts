import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { z } from 'zod'
import { dispatchServerEvent, generateEventId } from '@/lib/tracking/gtm-server'

const schema = z.object({
  id: z.string().max(100).optional(),
  retreat: z.string().max(100).default('mussoorie-2027-01'),
  name: z.string().trim().min(1, 'Enter your name.').max(80),
  whatsapp: z.string().regex(/^\d{8,15}$/, 'Enter a valid WhatsApp number.'),
  email: z.string().trim().email().max(120).nullable().optional(),
  city: z.string().trim().max(80).nullable().optional(),
  party: z.enum(['solo', 'friend', 'couple']).default('solo'),
  room: z.enum(['undecided', 'shared', 'private']).default('undecided'),
  whatsapp_consent: z.literal(true),
  source: z.record(z.string().max(2000)).optional(),
  page: z.string().max(2000).optional(),
  sent_at: z.string().max(64).optional(),
  draftId: z.string().max(120).optional(),
  eventId: z.string().max(120).optional(),
  customEventId: z.string().max(120).optional(),
  fbp: z.string().max(1000).nullable().optional(),
  fbc: z.string().max(1000).nullable().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const leadEventId = parsed.data.eventId || generateEventId()
    const leadCustomEventId = parsed.data.customEventId || generateEventId()
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || null
    const userAgent = req.headers.get('user-agent') || null
    const anonId = req.cookies.get('aumveda_anon_id')?.value ?? null
    const { extractMarketingAttribution } = await import('@/lib/analytics/identity')
    const attr = extractMarketingAttribution(req.cookies.get('aumveda_attr')?.value, parsed.data.source)

    await Promise.all([
      prisma.event.create({
        data: {
          eventId: leadEventId,
          anonymousId: anonId,
          pagePath: parsed.data.page || null,
          eventName: 'retreat_enquiry',
          payload: parsed.data,
          source: 'server',
          ipAddress: clientIp,
          userAgent,
        },
      }),
      prisma.lead.upsert({
        where: { externalId: leadEventId },
        create: {
          externalId: leadEventId,
          leadType: 'retreat_enquiry',
          status: 'submitted',
          name: parsed.data.name,
          email: parsed.data.email || null,
          whatsapp: parsed.data.whatsapp,
          phone: parsed.data.whatsapp,
          city: parsed.data.city || null,
          goal: `${parsed.data.party}_${parsed.data.room}`,
          source: 'retreat_page',
          pagePath: parsed.data.page || req.headers.get('referer') || null,
          landingPath: parsed.data.page || req.headers.get('referer') || null,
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
          fbp: parsed.data.fbp ?? attr.fbp,
          fbc: parsed.data.fbc ?? attr.fbc,
          gaClientId: attr.gaClientId,
          referrer: attr.referrer,
          trafficChannel: attr.trafficChannel,
          anonymousId: anonId,
          ipAddress: clientIp,
          userAgent,
          formData: JSON.parse(JSON.stringify(body)),
          metadata: JSON.parse(JSON.stringify(parsed.data)),
        },
        update: {
          status: 'submitted',
          name: parsed.data.name,
          email: parsed.data.email || null,
          whatsapp: parsed.data.whatsapp,
        },
      }),
    ])

    if (parsed.data.draftId) {
      await Promise.all([
        prisma.event
          .deleteMany({
            where: { eventId: parsed.data.draftId, eventName: 'lead_draft' },
          })
          .catch(() => {}),
        prisma.lead
          .deleteMany({
            where: { externalId: parsed.data.draftId, status: 'partial' },
          })
          .catch(() => {}),
      ])
    }

    const nameParts = parsed.data.name.trim().split(/\s+/)
    const userPayload = {
      email: parsed.data.email || null,
      phone: parsed.data.whatsapp,
      firstName: nameParts[0] || null,
      lastName: nameParts.length > 1 ? nameParts.slice(1).join(' ') : null,
      city: parsed.data.city || null,
      clientIp,
      userAgent,
      fbp: parsed.data.fbp ?? null,
      fbc: parsed.data.fbc ?? null,
    }
    const customData = {
      contentName: parsed.data.retreat,
      contentCategory: 'retreat_enquiry',
      leadSource: 'retreat_page',
      goal: `${parsed.data.party}_${parsed.data.room}`,
      currency: 'INR',
    }

    Promise.allSettled([
      dispatchServerEvent({
        eventName: 'retreat_enquiry',
        eventId: leadEventId,
        eventSourceUrl: parsed.data.page || req.headers.get('referer') || undefined,
        user: userPayload,
        customData,
      }),
      dispatchServerEvent({
        eventName: 'RetreatEnquiry',
        eventId: leadCustomEventId,
        eventSourceUrl: parsed.data.page || req.headers.get('referer') || undefined,
        user: userPayload,
        customData,
      }),
    ]).catch(() => {})

    return NextResponse.json({ ok: true, eventId: leadEventId }, { status: 200 })
  } catch (err) {
    console.error('[retreat-enquiry] Error saving enquiry:', err)
    return NextResponse.json({ error: 'Failed to save enquiry' }, { status: 500 })
  }
}
