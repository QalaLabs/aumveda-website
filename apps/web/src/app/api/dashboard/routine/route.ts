import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { prisma } from '@aumveda/db'
import { z } from 'zod'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export async function GET() {
  const session = await getApiSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const dateKey = todayKey()

  // Client-specific routine overrides global defaults if any exist
  const clientItems = await prisma.sanctuaryRoutineItem.findMany({
    where: { userId, isActive: true },
    orderBy: [{ period: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
  })

  const items =
    clientItems.length > 0
      ? clientItems
      : await prisma.sanctuaryRoutineItem.findMany({
          where: { userId: null, isActive: true },
          orderBy: [{ period: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
        })

  const completions = await prisma.sanctuaryRoutineCompletion.findMany({
    where: {
      userId,
      dateKey,
      routineItemId: { in: items.map((i) => i.id) },
    },
    select: { routineItemId: true },
  })

  const completedSet = new Set(completions.map((c) => c.routineItemId))

  return NextResponse.json({
    success: true,
    dateKey,
    isPersonalized: clientItems.length > 0,
    items: items.map((i) => ({
      id: i.id,
      period: i.period,
      title: i.title,
      time: i.timeLabel,
      description: i.description,
      completed: completedSet.has(i.id),
    })),
  })
}

const toggleSchema = z.object({
  routineItemId: z.string().min(1),
  completed: z.boolean(),
})

export async function POST(req: NextRequest) {
  const session = await getApiSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = toggleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const userId = session.user.id
  const dateKey = todayKey()
  const { routineItemId, completed } = parsed.data

  if (completed) {
    await prisma.sanctuaryRoutineCompletion.upsert({
      where: {
        userId_routineItemId_dateKey: { userId, routineItemId, dateKey },
      },
      update: { completedAt: new Date() },
      create: { userId, routineItemId, dateKey },
    })
  } else {
    await prisma.sanctuaryRoutineCompletion.deleteMany({
      where: { userId, routineItemId, dateKey },
    })
  }

  return NextResponse.json({ success: true, routineItemId, completed, dateKey })
}
