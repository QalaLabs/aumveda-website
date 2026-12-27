import { NextRequest, NextResponse } from 'next/server'
import { getApiPractitionerSession } from '@/lib/session'
import { z } from 'zod'

export async function GET() {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { prisma } = await import('@aumveda/db')

    // Admins/super_admins see every session; a named practitioner (archana/sejal) only
    // sees their own bookings — never a peer's caseload.
    const isClinicWide = session.user.role === 'admin' || session.user.role === 'super_admin'
    const practitionerFilter = isClinicWide ? {} : { practitioner: session.user.role }

    const sessions = await prisma.booking.findMany({
      where: practitionerFilter,
      include: { user: { select: { name: true } } },
      orderBy: { bookingDatetime: 'desc' },
      take: 50,
    })

    const data = sessions.map(s => ({
      id: s.id,
      clientName: s.user.name || 'Unnamed',
      bookingDatetime: s.bookingDatetime.toISOString(),
      serviceType: s.serviceType,
      zoomLink: s.zoomLink,
      status: s.status,
    }))

    return NextResponse.json({ ok: true, data })
  } catch (e) {
    console.error('[GET /api/practitioner/sessions] DB error:', e)
    return NextResponse.json({ ok: false, error: 'Failed to load sessions' }, { status: 500 })
  }
}

const patchSessionSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']).optional(),
  zoomLink: z.string().url().optional().or(z.literal('')).nullable(),
})

export async function PATCH(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = patchSessionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const { prisma } = await import('@aumveda/db')
  const existing = await prisma.booking.findUnique({
    where: { id: parsed.data.id },
    select: { practitioner: true },
  })
  if (!existing) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
  }
  const isClinicWide = session.user.role === 'admin' || session.user.role === 'super_admin'
  if (!isClinicWide && existing.practitioner !== session.user.role) {
    return NextResponse.json({ error: 'Forbidden: not your booking' }, { status: 403 })
  }

  const updated = await prisma.booking.update({
    where: { id: parsed.data.id },
    data: {
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.zoomLink !== undefined ? { zoomLink: parsed.data.zoomLink || null } : {}),
    },
  })

  return NextResponse.json({ ok: true, data: updated })
}
