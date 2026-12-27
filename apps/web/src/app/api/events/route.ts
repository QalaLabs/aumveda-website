import { NextRequest, NextResponse } from 'next/server'
import { getApiSession, getApiPractitionerSession } from '@/lib/session'
import { canCoachAccessClient } from '@/lib/practitioner-auth'
import { Prisma, prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

const ICONS: Record<string, string> = {
  'journal.created': 'BookOpen',
  'journal.completed': 'BookOpen',
  'daily_dose.completed': 'Heart',
  'purchase.completed': 'ShoppingBag',
  'health_sync.completed': 'Activity',
  'ai.tips.generated': 'Sparkles',
  'achievement.unlocked': 'Trophy',
  'portal.completed': 'Compass',
  'portal.step_completed': 'Compass',
  sign_up: 'UserPlus',
}

const MILESTONES = new Set([
  'achievement.unlocked',
  'purchase.completed',
  'portal.completed',
  'sign_up',
])

function describe(name: string, payload: Record<string, unknown> | null): string {
  switch (name) {
    case 'journal.created':
      return 'You wrote a new journal reflection.'
    case 'journal.completed':
      return 'You completed a journal entry with an AI reflection.'
    case 'daily_dose.completed':
      return 'You completed today\'s Daily Dose ritual.'
    case 'purchase.completed':
      return payload?.orderId
        ? `Purchase completed (order ${String(payload.orderId)}).`
        : 'Purchase completed.'
    case 'health_sync.completed':
      return 'Your health metrics were synced.'
    case 'ai.tips.generated':
      return 'Your personalized AI wellness insights were generated.'
    case 'achievement.unlocked':
      return payload?.achievementName
        ? `Achievement unlocked: ${String(payload.achievementName)}.`
        : 'Achievement unlocked.'
    case 'portal.completed':
      return 'You completed your Aumveda intake portal.'
    case 'portal.step_completed':
      return 'You progressed through your intake portal.'
    case 'sign_up':
      return 'Welcome to Aumveda.'
    case 'SanctuaryJournalCreated':
      return payload?.label ? `Journal entry created: ${String(payload.label)}.` : 'Journal entry created.'
    case 'SanctuaryJournalUpdated':
      return payload?.label ? `Journal entry updated: ${String(payload.label)}.` : 'Journal entry updated.'
    case 'SanctuaryJournalAiReflection':
      return 'AI Somatic Reflection generated for journal.'
    case 'SanctuaryCheckInCompleted':
      return 'Daily emotional & somatic check-in completed.'
    case 'SanctuaryDailyDoseCompleted':
      return payload?.label ? `Completed Daily Dose: ${String(payload.label)}.` : 'Completed Daily Dose ritual.'
    case 'SanctuaryRoutineToggled':
      return payload?.label ? `Dinacharya routine updated: ${String(payload.label)}.` : 'Dinacharya routine updated.'
    case 'SanctuaryHomeworkSubmitted':
      return 'Submitted practice homework.'
    case 'CoachSessionNoteSaved':
      return 'Coach saved a clinical session note.'
    case 'CoachOverrideCreated':
      return 'Coach created a Daily Dose override.'
    case 'CoachSessionUpdated':
      return 'Coach updated session status.'
    case 'CoachSanctuaryUpdated':
      return 'Coach updated Sanctuary content.'
    case 'purchase':
    case 'AumvedaPurchase':
      return payload?.orderId ? `Purchase completed (order ${String(payload.orderId)}).` : 'Purchase completed.'
    default:
      return payload?.action ? `Activity recorded: ${String(payload.action)}.` : 'A journey milestone was recorded.'
  }
}

function humanize(name: string): string {
  return name
    .split('.')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export async function GET(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const requestedUserId = searchParams.get('userId')
  let targetUserId = session.user.id
  if (requestedUserId && requestedUserId !== session.user.id) {
    const practSession = await getApiPractitionerSession()
    if (!practSession || !(await canCoachAccessClient(practSession, requestedUserId))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    targetUserId = requestedUserId
  }

  const limit = Math.min(
    Math.max(parseInt(searchParams.get('limit') || '15', 10) || 15, 1),
    100,
  )
  const type = searchParams.get('type') || ''
  const cursorParam = searchParams.get('cursor')

  let cursorId: number | null = null
  if (cursorParam) {
    cursorId = parseInt(cursorParam, 10)
    if (isNaN(cursorId) || cursorId < 0) {
      return NextResponse.json({ success: false, error: 'Invalid cursor' }, { status: 400 })
    }
  }

  const where: Prisma.EventWhereInput = { userId: targetUserId }
  if (type) where.eventName = type
  if (cursorId) where.id = { lt: cursorId }

  const rows = await prisma.event.findMany({
    where,
    orderBy: { id: 'desc' },
    take: limit + 1,
    select: {
      id: true,
      eventId: true,
      userId: true,
      eventName: true,
      payload: true,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
    },
  })

  const hasMore = rows.length > limit
  const page = rows.slice(0, limit)

  const events = page.map((e) => {
    const p = (e.payload && typeof e.payload === 'object' ? e.payload : {}) as Record<string, unknown>
    const lastTouch = (p.lastTouch && typeof p.lastTouch === 'object' ? p.lastTouch : {}) as Record<string, unknown>
    const firstTouch = (p.firstTouch && typeof p.firstTouch === 'object' ? p.firstTouch : {}) as Record<string, unknown>
    const device = (p.device && typeof p.device === 'object' ? p.device : null) as Record<string, unknown> | null
    const location = (p.location && typeof p.location === 'object' ? p.location : null) as Record<string, unknown> | null

    return {
      id: String(e.id),
      eventId: e.eventId,
      userId: e.userId,
      name: e.eventName,
      title: humanize(e.eventName),
      description: describe(e.eventName, p),
      timestamp: e.createdAt.toISOString(),
      icon: ICONS[e.eventName] ?? 'Circle',
      isMilestone: MILESTONES.has(e.eventName),
      insight: null,
      payload: p,
      attribution: {
        roleUserId: (p.roleUserId as string) || (e.userId ? `client:${e.userId}` : 'guest'),
        userRole: (p.userRole as string) || 'client',
        madid: (p.madid as string) || (device?.madid as string) || null,
        device,
        location,
        ipAddress: e.ipAddress,
        userAgent: e.userAgent,
        occurredAt: (p.occurredAt as string) || e.createdAt.toISOString(),
        localDate: (p.localDate as string) || e.createdAt.toISOString().slice(0, 10),
        fbclid: (lastTouch.fbclid as string) || (firstTouch.fbclid as string) || null,
        gclid: (lastTouch.gclid as string) || (firstTouch.gclid as string) || null,
        utm_source: (lastTouch.utm_source as string) || (firstTouch.utm_source as string) || null,
        utm_campaign: (lastTouch.utm_campaign as string) || (firstTouch.utm_campaign as string) || null,
      },
    }
  })

  return NextResponse.json({
    success: true,
    events,
    nextCursor: hasMore ? String(page[page.length - 1].id) : null,
  })
}
