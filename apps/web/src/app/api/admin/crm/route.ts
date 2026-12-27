import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { isAdminRole } from '@/lib/admin-auth'
import { prisma } from '@aumveda/db'
import { sendEmail } from '@/lib/email'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const outreachSchema = z.object({
  userId: z.string().optional(),
  leadId: z.string().optional(),
  orderId: z.number().int().optional(),
  channel: z.enum(['sms', 'whatsapp', 'email', 'push']),
  recipient: z.string().min(1),
  subject: z.string().max(200).optional(),
  body: z.string().min(1).max(4000),
  templateKey: z.string().max(100).optional(),
})

/**
 * Unified CRM & Ecosystem Admin API:
 * - Connects Lead -> User -> Sessions -> Purchased Products -> 5-Yr LTV -> CRM Outreach
 */
export async function GET(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const userId = req.nextUrl.searchParams.get('userId') || undefined
  const leadId = req.nextUrl.searchParams.get('leadId') || undefined
  const clientId = req.nextUrl.searchParams.get('clientId') || undefined

  if (leadId || clientId) {
    const lead = await prisma.lead.findFirst({
      where: {
        OR: [
          ...(leadId ? [{ id: leadId }, { externalId: leadId }] : []),
          ...(clientId ? [{ anonymousId: clientId }] : []),
        ],
      },
      include: {
        convertedUser: {
          include: {
            lifecycleSummary: true,
            devices: { orderBy: { lastSeenAt: 'desc' } },
            orders: {
              include: {
                items: { include: { product: { select: { id: true, sku: true, title: true } } } },
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
        crmMessages: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const sessions = await prisma.userSession.findMany({
      where: {
        OR: [
          ...(clientId ? [{ anonymousId: clientId }] : []),
          ...(lead?.anonymousId ? [{ anonymousId: lead.anonymousId }] : []),
          ...(lead?.convertedUserId ? [{ userId: lead.convertedUserId }] : []),
        ],
      },
      orderBy: { startedAt: 'desc' },
      take: 30,
    })

    return NextResponse.json({
      success: true,
      attributionTrace: {
        leadId: lead?.externalId || lead?.id || leadId || null,
        clientId: lead?.anonymousId || clientId || null,
        convertedToCustomer: Boolean(lead?.convertedUserId),
        convertedUserId: lead?.convertedUserId ?? null,
        totalPaidINR: lead?.convertedUser?.lifecycleSummary?.netLtvINR ?? 0,
        lead,
        sessions,
      },
    })
  }

  if (userId) {
    const [user, lifecycle, sessions, leads, messages, orders] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          acquiredFromLeadId: true,
          firstUtmSource: true,
          firstUtmMedium: true,
          firstUtmCampaign: true,
          firstTrafficChannel: true,
          lastUtmSource: true,
          lastUtmMedium: true,
          lastUtmCampaign: true,
          createdAt: true,
          devices: { orderBy: { lastSeenAt: 'desc' } },
        },
      }),
      prisma.userLifecycleSummary.findUnique({ where: { userId } }),
      prisma.userSession.findMany({ where: { userId }, orderBy: { startedAt: 'desc' }, take: 30 }),
      prisma.lead.findMany({ where: { convertedUserId: userId }, orderBy: { createdAt: 'desc' } }),
      prisma.crmMessageLog.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 }),
      prisma.order.findMany({
        where: { userId },
        include: {
          items: { include: { product: { select: { id: true, sku: true, title: true } } } },
          fulfillmentLogs: { orderBy: { createdAt: 'desc' } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    return NextResponse.json({
      success: true,
      customer: { user, lifecycle, sessions, leads, messages, orders },
    })
  }

  const [leadsCount, convertedLeadsCount, summaries, recentMessages, pendingFulfillments] =
    await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { status: 'converted' } }),
      prisma.userLifecycleSummary.findMany({
        orderBy: { netLtvINR: 'desc' },
        take: 25,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              firstUtmSource: true,
              firstTrafficChannel: true,
            },
          },
        },
      }),
      prisma.crmMessageLog.findMany({
        where: leadId ? { leadId } : undefined,
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.order.count({
        where: { paymentStatus: 'PAID', status: { in: ['PENDING', 'CONFIRMED', 'PAID'] } },
      }),
    ])

  return NextResponse.json({
    success: true,
    overview: {
      totalLeads: leadsCount,
      convertedLeads: convertedLeadsCount,
      conversionRatePct: leadsCount ? Number(((convertedLeadsCount / leadsCount) * 100).toFixed(2)) : 0,
      pendingFulfillments,
      topCustomers: summaries,
      recentMessages,
    },
  })
}

/**
 * Dispatches & logs outbound SMS / WhatsApp / Email outreach from the CRM.
 */
export async function POST(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = outreachSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    )
  }

  const data = parsed.data
  let status = 'sent'

  if (data.channel === 'email') {
    const emailRes = await sendEmail({
      to: data.recipient,
      subject: data.subject || 'Message from AUMVEDA',
      html: `<p>${data.body.replace(/\n/g, '<br />')}</p>`,
      text: data.body,
    }).catch(() => ({ simulated: true }))
    if ((emailRes as { simulated?: boolean }).simulated) {
      status = 'queued'
    }
  } else if ((data.channel === 'sms' || data.channel === 'whatsapp') && process.env.N8N_WHATSAPP_WEBHOOK) {
    try {
      const res = await fetch(process.env.N8N_WHATSAPP_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: data.channel,
          recipient: data.recipient,
          message: data.body,
          templateKey: data.templateKey,
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) {
        status = 'failed'
      }
    } catch {
      status = 'failed'
    }
  } else {
    status = 'queued'
  }

  const log = await prisma.crmMessageLog.create({
    data: {
      userId: data.userId ?? null,
      leadId: data.leadId ?? null,
      orderId: data.orderId ?? null,
      channel: data.channel,
      direction: 'outbound',
      recipient: data.recipient,
      subject: data.subject ?? null,
      body: data.body,
      templateKey: data.templateKey ?? null,
      status,
      sentBy: session.user.id,
    },
  })

  if (data.leadId) {
    await prisma.lead
      .updateMany({
        where: { id: data.leadId, status: 'submitted' },
        data: { status: 'contacted' },
      })
      .catch(() => null)
  }

  return NextResponse.json({ success: true, message: log }, { status: 201 })
}
