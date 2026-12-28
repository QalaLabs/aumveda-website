import { prisma } from '@aumveda/db'
import type { MarketingAttribution } from '@/lib/analytics/identity'
import { appendLeadToSheets } from '@/lib/google-sheets'

function truncate(val: string | null | undefined, max = 191): string | null {
  if (!val) return null
  const trimmed = val.trim()
  if (!trimmed) return null
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed
}

export interface SaveLeadInput {
  externalId: string
  leadType: string
  name: string
  email?: string | null
  phone?: string | null
  whatsapp?: string | null
  city?: string | null
  goal?: string | null
  concerns?: string[]
  message?: string | null
  tool?: string | null
  result?: string | null
  source: string
  pagePath?: string | null
  attr: MarketingAttribution
  fbp?: string | null
  fbc?: string | null
  anonymousId?: string | null
  clientIp?: string | null
  userAgent?: string | null
  formData: unknown
  metadata?: unknown
  draftId?: string
  eventName: string
  eventPayload: unknown
}

/**
 * Persists a lead with truncated tracking attributes. Guarantees that contact
 * details are saved even if auxiliary event logging fails, and throws if the
 * Lead row itself cannot be persisted.
 */
export async function saveLeadWithTracking(input: SaveLeadInput) {
  const { attr } = input
  const cleanEmail = input.email ? input.email.toLowerCase().trim() : null

  // 1. Always persist the Lead first so contact details are never lost if event logging fails.
  const lead = await prisma.lead.upsert({
    where: { externalId: input.externalId },
    create: {
      externalId: input.externalId,
      leadType: truncate(input.leadType, 100) || 'lead_magnet',
      status: 'submitted',
      name: truncate(input.name, 150) || input.name,
      email: truncate(cleanEmail, 191),
      phone: truncate(input.phone, 50),
      whatsapp: truncate(input.whatsapp, 50),
      city: truncate(input.city, 100),
      goal: truncate(input.goal, 191),
      concerns: input.concerns ?? [],
      message: input.message ?? null,
      tool: truncate(input.tool, 100),
      result: truncate(input.result, 191),
      source: truncate(input.source, 100) || 'web',
      pagePath: truncate(input.pagePath, 2000),
      landingPath: truncate(input.pagePath, 2000),
      utmSource: truncate(attr.utmSource, 191),
      utmMedium: truncate(attr.utmMedium, 191),
      utmCampaign: truncate(attr.utmCampaign, 1000),
      utmTerm: truncate(attr.utmTerm, 1000),
      utmContent: truncate(attr.utmContent, 1000),
      utmId: truncate(attr.utmId, 191),
      fbclid: truncate(attr.fbclid, 2000),
      gclid: truncate(attr.gclid, 2000),
      ttclid: truncate(attr.ttclid, 2000),
      msclkid: truncate(attr.msclkid, 2000),
      fbp: truncate(input.fbp ?? attr.fbp, 1000),
      fbc: truncate(input.fbc ?? attr.fbc, 1000),
      gaClientId: truncate(attr.gaClientId, 191),
      referrer: truncate(attr.referrer, 2000),
      trafficChannel: truncate(attr.trafficChannel, 100),
      anonymousId: truncate(input.anonymousId, 191),
      ipAddress: truncate(input.clientIp, 100),
      userAgent: truncate(input.userAgent, 2000),
      formData: JSON.parse(JSON.stringify(input.formData ?? {})),
      metadata: input.metadata !== undefined ? JSON.parse(JSON.stringify(input.metadata)) : undefined,
    },
    update: {
      status: 'submitted',
      name: truncate(input.name, 150) || input.name,
      email: truncate(cleanEmail, 191),
      phone: truncate(input.phone, 50),
      whatsapp: truncate(input.whatsapp, 50),
      goal: truncate(input.goal, 191),
      message: input.message ?? null,
    },
  })

  // 2. Best-effort event log & draft cleanup — never fail a saved lead if these error.
  const sideEffects = await Promise.allSettled([
    prisma.event.create({
      data: {
        eventId: input.externalId,
        anonymousId: truncate(input.anonymousId, 191),
        pagePath: truncate(input.pagePath, 2000),
        eventName: input.eventName,
        payload: JSON.parse(JSON.stringify(input.eventPayload ?? {})),
        source: 'server',
        ipAddress: truncate(input.clientIp, 100),
        userAgent: truncate(input.userAgent, 2000),
      },
    }),
    ...(input.draftId
      ? [
          prisma.event.deleteMany({
            where: { eventId: input.draftId, eventName: 'lead_draft' },
          }),
          prisma.lead.deleteMany({
            where: { externalId: input.draftId, status: 'partial' },
          }),
        ]
      : []),
    appendLeadToSheets({
      submittedAt: new Date().toISOString(),
      externalId: input.externalId,
      leadType: input.leadType,
      name: input.name,
      email: cleanEmail,
      phone: input.phone,
      whatsapp: input.whatsapp,
      city: input.city,
      goal: input.goal,
      concerns: input.concerns,
      message: input.message,
      tool: input.tool,
      result: input.result,
      source: input.source,
      pagePath: input.pagePath,
      attr: input.attr,
      metadata:
        input.metadata && typeof input.metadata === 'object'
          ? (input.metadata as Record<string, unknown>)
          : undefined,
    }),
  ])

  for (const res of sideEffects) {
    if (res.status === 'rejected') {
      console.error('[save-lead] Auxiliary lead side-effect failed:', res.reason)
    }
  }

  return lead
}
