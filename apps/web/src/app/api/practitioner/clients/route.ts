import { NextResponse } from 'next/server'
import { getApiPractitionerSession } from '@/lib/session'

export async function GET() {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { prisma } = await import('@aumveda/db')

    // Admins/super_admins see every client; a named practitioner only sees
    // clients explicitly assigned to them via ClientCoachAssignment or booked with them.
    const isClinicWide = session.user.role === 'admin' || session.user.role === 'super_admin'
    const practitionerScope = isClinicWide
      ? {
          OR: [
            { portalData: { isNot: null } },
            { clientProfile: { isNot: null } },
            { coachAssignments: { some: {} } },
          ],
        }
      : {
          OR: [
            {
              coachAssignments: {
                some: {
                  status: 'active',
                  practitioner: {
                    OR: [{ userId: session.user.id }, { slug: session.user.role }],
                  },
                },
              },
            },
            { bookings: { some: { practitioner: session.user.role } } },
            { therapySessions: { some: { practitioner: session.user.role } } },
          ],
        }

    const clients = await prisma.user.findMany({
      where: practitionerScope,
      select: {
        id: true,
        name: true,
        email: true,
        portalData: {
          select: { profileResult: true },
        },
        bookings: {
          select: { status: true },
          orderBy: { bookingDatetime: 'desc' },
          take: 1,
        },
        packages: {
          select: { sessionsTotal: true, sessionsUsed: true },
        },
        therapySessions: {
          select: { distressFlag: true, sessionDate: true },
          orderBy: { sessionDate: 'desc' },
          take: 1,
        },
        dailyDoseDeliveries: {
          select: { contentJson: true, date: true },
          orderBy: { date: 'desc' },
          take: 1,
        },
      },
    })

    const data = clients.map(c => {
      const pkg = c.packages[0]
      const lastSession = c.therapySessions[0]
      const lastDose = c.dailyDoseDeliveries[0]
      let doseTheme: string | null = null
      try {
        if (lastDose?.contentJson) doseTheme = JSON.parse(lastDose.contentJson)?.theme ?? null
      } catch { /* ignore */ }

      return {
        id: c.id,
        name: c.name || 'Unnamed',
        email: c.email,
        profileResult: c.portalData?.profileResult || '—',
        lastSessionDate: lastSession?.sessionDate?.toISOString() ?? null,
        sessionsRemaining: pkg ? pkg.sessionsTotal - pkg.sessionsUsed : 0,
        currentDoseTheme: doseTheme,
        distressFlag: lastSession?.distressFlag ?? false,
      }
    })

    return NextResponse.json({ ok: true, data })
  } catch (e) {
    console.error('[GET /api/practitioner/clients] DB error:', e)
    return NextResponse.json({ ok: false, error: 'Failed to load clients' }, { status: 500 })
  }
}
