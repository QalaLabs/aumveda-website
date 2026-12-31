import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { sendEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

/**
 * Processes queued `crmMessageLog` rows (e.g. order shipment/delivery
 * notifications) via SMTP email or N8N WhatsApp webhook.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET || process.env.API_INTERNAL_SECRET
  const authHeader = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (!secret || authHeader !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const queued = await prisma.crmMessageLog.findMany({
    where: { status: 'queued' },
    orderBy: { createdAt: 'asc' },
    take: 50,
  })

  let sent = 0
  let failed = 0

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

  for (const msg of queued) {
    let nextStatus: 'sent' | 'failed' = 'failed'

    try {
      if (msg.channel === 'email') {
        const res = await sendEmail({
          to: msg.recipient,
          subject: msg.subject || 'Update from AUMVEDA',
          html: `<p>${escapeHtml(msg.body).replace(/\n/g, '<br />')}</p>`,
          text: msg.body,
        })
        if (!res.simulated) {
          nextStatus = 'sent'
        }
      } else if ((msg.channel === 'whatsapp' || msg.channel === 'sms') && process.env.N8N_WHATSAPP_WEBHOOK) {
        const res = await fetch(process.env.N8N_WHATSAPP_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: msg.channel,
            recipient: msg.recipient,
            message: msg.body,
            templateKey: msg.templateKey,
            orderId: msg.orderId,
          }),
          signal: AbortSignal.timeout(8000),
        })
        if (res.ok) {
          nextStatus = 'sent'
        }
      }
    } catch {
      nextStatus = 'failed'
    }

    await prisma.crmMessageLog
      .update({
        where: { id: msg.id },
        data: { status: nextStatus },
      })
      .catch(() => null)

    if (nextStatus === 'sent') sent += 1
    else failed += 1
  }

  return NextResponse.json({ ok: true, processed: queued.length, sent, failed })
}
