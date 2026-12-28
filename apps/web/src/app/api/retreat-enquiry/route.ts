import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { dispatchServerEvent, generateEventId } from '@/lib/tracking/gtm-server'
import { saveLeadWithTracking } from '@/lib/leads/save-lead'

const schema = z.object({
  id: z.string().max(100).optional(),
  retreat: z.string().max(100).default('mussoorie-2027-01'),
  name: z.string().trim().min(1, 'Enter your name.').max(80),
  whatsapp: z.string().regex(/^\d{8,15}$/, 'Enter a valid WhatsApp number.').or(z.literal('whatsapp_invite')).optional().default('whatsapp_invite'),
  email: z.string().trim().email().max(120).nullable().optional(),
  city: z.string().trim().max(80).nullable().optional(),
  party: z.string().max(60).default('solo'),
  room: z.string().max(60).default('twin_sharing'),
  whatsapp_consent: z.boolean().optional().default(true),
  hero_line: z.string().max(20).optional(),
  dates_ok: z.string().max(80).optional(),
  ready_to_book: z.string().max(80).optional(),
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

    await saveLeadWithTracking({
      externalId: leadEventId,
      leadType: 'retreat_enquiry',
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.whatsapp,
      whatsapp: parsed.data.whatsapp,
      city: parsed.data.city || null,
      goal: `${parsed.data.party}_${parsed.data.room}`,
      source: 'retreat_page',
      pagePath: parsed.data.page || req.headers.get('referer') || null,
      attr,
      fbp: parsed.data.fbp ?? null,
      fbc: parsed.data.fbc ?? null,
      anonymousId: anonId,
      clientIp,
      userAgent,
      formData: body,
      metadata: parsed.data,
      draftId: parsed.data.draftId,
      eventName: 'retreat_enquiry',
      eventPayload: parsed.data,
    })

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
      clientId: anonId,
    }
    const customData = {
      contentName: parsed.data.retreat,
      contentCategory: 'retreat_enquiry',
      leadSource: 'retreat_page',
      goal: `${parsed.data.party}_${parsed.data.room}`,
      value: 41999,
      currency: 'INR',
      dates_ok: parsed.data.dates_ok,
      ready_to_book: parsed.data.ready_to_book,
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
