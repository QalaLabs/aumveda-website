import { NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

/**
 * POST /api/community/challenges/[id]/check-in — record a day's progress on
 * a challenge. Increments `ChallengeParticipation.daysCompleted` (the field
 * available on the schema for streak/progress tracking) up to
 * `Challenge.durationDays`, and sets `completedAt` once the target is
 * reached.
 */
export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id
  const challengeId = params.id

  try {
    const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } })
    if (!challenge) {
      return NextResponse.json({ ok: false, error: 'Challenge not found' }, { status: 404 })
    }

    const now = new Date()
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.challengeParticipation.findUnique({
        where: { userId_challengeId: { userId, challengeId } },
      })
      if (!existing) {
        return { kind: 'not_enrolled' as const }
      }
      if (existing.completedAt) {
        return { kind: 'already_complete' as const, participation: existing }
      }
      if (existing.lastCheckInAt && existing.lastCheckInAt.getTime() >= today.getTime()) {
        return { kind: 'already_checked_in' as const, participation: existing }
      }

      const daysCompleted = Math.min(existing.daysCompleted + 1, challenge.durationDays)
      const nowComplete = daysCompleted >= challenge.durationDays

      const claimed = await tx.challengeParticipation.updateMany({
        where: {
          userId,
          challengeId,
          completedAt: null,
          OR: [{ lastCheckInAt: null }, { lastCheckInAt: { lt: today } }],
        },
        data: {
          daysCompleted,
          lastCheckInAt: today,
          completedAt: nowComplete ? new Date() : null,
        },
      })

      if (claimed.count === 0) {
        const latest = await tx.challengeParticipation.findUnique({
          where: { userId_challengeId: { userId, challengeId } },
        })
        return { kind: 'already_checked_in' as const, participation: latest }
      }

      if (nowComplete) {
        await tx.communityMember.upsert({
          where: { userId },
          create: { userId, challengesCompleted: 1, lastActiveAt: new Date() },
          update: { challengesCompleted: { increment: 1 }, lastActiveAt: new Date() },
        })
      }

      const participation = await tx.challengeParticipation.findUnique({
        where: { userId_challengeId: { userId, challengeId } },
      })
      return { kind: 'ok' as const, participation }
    })

    if (result.kind === 'not_enrolled') {
      return NextResponse.json(
        { ok: false, error: 'Not enrolled in this challenge' },
        { status: 400 }
      )
    }
    if (result.kind === 'already_complete') {
      return NextResponse.json({ ok: true, data: { participation: result.participation, alreadyComplete: true } })
    }
    if (result.kind === 'already_checked_in') {
      return NextResponse.json({ ok: true, data: { participation: result.participation, alreadyCheckedInToday: true } })
    }

    return NextResponse.json({ ok: true, data: { participation: result.participation } })
  } catch (err) {
    console.error('[POST /api/community/challenges/[id]/check-in]', err)
    return NextResponse.json({ ok: false, error: 'Failed to check in' }, { status: 500 })
  }
}
