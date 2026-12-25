import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { z } from 'zod'

const draftSchema = z.object({
  draftId: z.string().min(4).max(120),
  name: z.string().max(120).optional(),
  email: z.string().max(160).optional(),
  phone: z.string().max(40).optional(),
  goal: z.string().max(200).optional(),
  concerns: z.array(z.string()).optional(),
  message: z.string().max(2000).optional(),
  tool: z.string().max(100).optional(),
  result: z.string().max(300).optional(),
  source: z.string().max(100).optional(),
  page: z.string().max(500).optional(),
  metadata: z.record(z.unknown()).optional(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    const raw = await req.text()
    if (!raw) {
      return NextResponse.json({ error: 'Empty body' }, { status: 400 })
    }
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = draftSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    )
  }

  const {
    draftId,
    name,
    email,
    phone,
    goal,
    concerns,
    message,
    tool,
    result,
    source,
    page,
    metadata,
  } = parsed.data

  const cleanName = name?.trim() ?? ''
  const cleanEmail = email?.toLowerCase().trim() ?? ''
  const cleanPhone = phone?.trim() ?? ''
  const cleanMessage = message?.trim() ?? ''

  // Require at least one meaningful user-entered field before persisting a draft
  if (!cleanName && !cleanEmail && !cleanPhone && !cleanMessage) {
    return NextResponse.json({ ok: true, skipped: true }, { status: 200 })
  }

  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || null
  const userAgent = req.headers.get('user-agent') || null
  const anonId = req.cookies.get('aumveda_anon_id')?.value ?? null
  const { extractMarketingAttribution } = await import('@/lib/analytics/identity')
  const attr = extractMarketingAttribution(req.cookies.get('aumveda_attr')?.value, metadata)

  const payload = {
    status: 'partial',
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    goal: goal ?? '',
    concerns: concerns ?? [],
    message: cleanMessage,
    tool: tool ?? 'unknown',
    result: result ?? '',
    source: source ?? 'tool_page',
    page: page ?? req.headers.get('referer') ?? '',
    updatedAt: new Date().toISOString(),
    ...(metadata ? { metadata: JSON.parse(JSON.stringify(metadata)) } : {}),
  }

  try {
    const existing = await prisma.event.findUnique({
      where: { eventId: draftId },
      select: { id: true, eventName: true },
    })

    if (existing) {
      if (existing.eventName !== 'lead_draft') {
        return NextResponse.json({ ok: true, skipped: true }, { status: 200 })
      }
      await prisma.event.update({
        where: { eventId: draftId },
        data: {
          payload,
          ipAddress: clientIp,
          userAgent,
        },
      })
    } else {
      await prisma.event.create({
        data: {
          eventId: draftId,
          anonymousId: anonId,
          eventName: 'lead_draft',
          payload,
          source: 'server',
          ipAddress: clientIp,
          userAgent,
        },
      })
    }
    await prisma.lead.upsert({
      where: { externalId: draftId },
      create: {
        externalId: draftId,
        leadType: 'lead_draft',
        status: 'partial',
        name: cleanName || null,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        goal: goal ?? null,
        concerns: concerns ?? [],
        message: cleanMessage || null,
        tool: tool ?? 'unknown',
        result: result ?? null,
        source: source ?? 'tool_page',
        pagePath: page ?? req.headers.get('referer') ?? null,
        landingPath: page ?? req.headers.get('referer') ?? null,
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
        fbp: attr.fbp,
        fbc: attr.fbc,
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
        name: cleanName || null,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        goal: goal ?? null,
        concerns: concerns ?? [],
        message: cleanMessage || null,
        tool: tool ?? 'unknown',
        result: result ?? null,
        source: source ?? 'tool_page',
        pagePath: page ?? req.headers.get('referer') ?? null,
        ipAddress: clientIp,
        userAgent,
        ...(metadata ? { metadata: JSON.parse(JSON.stringify(metadata)) } : {}),
      },
    })
  } catch (err) {
    console.warn('[leads/draft] DB write warning:', err)
  }

  return NextResponse.json({ ok: true, draftId }, { status: 200 })
}
