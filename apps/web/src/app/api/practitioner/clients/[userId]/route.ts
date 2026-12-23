import { NextRequest, NextResponse } from 'next/server'
import { getApiPractitionerSession } from '@/lib/session'
import { prisma } from '@aumveda/db'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { userId } = await params
  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
  }

  const [
    user,
    profile,
    portalData,
    checkIns,
    journals,
    homework,
    doseCompletions,
    routineCompletions,
    lessonReflections,
    bookings,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, phone: true, createdAt: true },
    }),
    prisma.profile.findUnique({
      where: { userId },
      select: { progress: true, streakDays: true, timezone: true, onboardingDone: true },
    }),
    prisma.userPortalData.findUnique({
      where: { userId },
    }),
    prisma.dailyCheckIn.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 60,
    }),
    prisma.journal.findMany({
      where: { userId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      take: 60,
    }),
    prisma.clientHomework.findMany({
      where: { userId },
      orderBy: { assignedAt: 'desc' },
      take: 50,
    }),
    prisma.dailyDoseCompletion.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 60,
      include: { dose: { select: { title: true, chakra: true } } },
    }),
    prisma.sanctuaryRoutineCompletion.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 100,
      include: { routineItem: { select: { title: true, period: true, timeLabel: true } } },
    }),
    prisma.lessonReflection.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { lesson: { select: { title: true } } },
    }),
    prisma.booking.findMany({
      where: { userId },
      orderBy: { bookingDatetime: 'desc' },
      take: 20,
      select: { id: true, bookingDatetime: true, serviceType: true, status: true, practitioner: true },
    }),
  ])

  if (!user) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  return NextResponse.json({
    ok: true,
    data: {
      user,
      profile,
      portalData,
      checkIns,
      journals,
      homework,
      doseCompletions,
      routineCompletions,
      lessonReflections,
      bookings,
    },
  })
}
