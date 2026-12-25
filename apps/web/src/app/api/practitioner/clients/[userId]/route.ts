import { NextRequest, NextResponse } from 'next/server'
import { getApiPractitionerSession } from '@/lib/session'
import { canCoachAccessClient } from '@/lib/practitioner-auth'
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

  if (!(await canCoachAccessClient(session, userId))) {
    return NextResponse.json(
      { error: 'Forbidden: client not assigned to this coach' },
      { status: 403 }
    )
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
    eventLog,
    sessions,
    devices,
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
    prisma.event.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        eventId: true,
        eventName: true,
        payload: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
      },
    }),
    prisma.userSession.findMany({
      where: { userId },
      orderBy: { lastSeenAt: 'desc' },
      take: 20,
      select: {
        id: true,
        sessionId: true,
        ipAddress: true,
        deviceType: true,
        browser: true,
        os: true,
        country: true,
        city: true,
        landingPath: true,
        utmSource: true,
        utmCampaign: true,
        pageViewsCount: true,
        eventsCount: true,
        startedAt: true,
        lastSeenAt: true,
      },
    }),
    prisma.userDevice.findMany({
      where: { userId },
      orderBy: { lastSeenAt: 'desc' },
      take: 20,
      select: {
        id: true,
        deviceName: true,
        deviceType: true,
        browser: true,
        os: true,
        lastIpAddress: true,
        loginCount: true,
        lastSeenAt: true,
      },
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
      eventLog,
      sessions,
      devices,
    },
  })
}
