import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

const DEFAULT_RETENTION_DAYS = 90

/**
 * Enforces a retention policy on high-volume telemetry (`ui_click`,
 * `ui_click_batch`, `page_exit`, `page_view`, `PageView`, and expired
 * anonymous `UserSession` rows) older than 90 days.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET || process.env.API_INTERNAL_SECRET
  const authHeader = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()
  if (!secret || authHeader !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cutoff = new Date(Date.now() - DEFAULT_RETENTION_DAYS * 86_400_000)

  const [deletedEvents, deletedPageViews, deletedSessions] = await Promise.all([
    prisma.event.deleteMany({
      where: {
        createdAt: { lt: cutoff },
        eventName: { in: ['ui_click', 'ui_click_batch', 'page_exit', 'page_view'] },
      },
    }),
    prisma.pageView.deleteMany({
      where: { createdAt: { lt: cutoff } },
    }),
    prisma.userSession.deleteMany({
      where: { lastSeenAt: { lt: cutoff }, userId: null },
    }),
  ])

  return NextResponse.json({
    ok: true,
    retentionDays: DEFAULT_RETENTION_DAYS,
    deleted: {
      events: deletedEvents.count,
      pageViews: deletedPageViews.count,
      anonymousSessions: deletedSessions.count,
    },
  })
}
