import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { z } from 'zod'

const createSchema = z.object({
  practitioner: z.string().min(1),
  serviceType: z.string().min(1),
  bookingDatetime: z.string().min(1),
  durationMinutes: z.number().int().positive().optional(),
  amountPaid: z.number().nonnegative().optional(),
  razorpayPaymentId: z.string().optional().nullable(),
  zoomLink: z.string().optional().nullable(),
})

export async function POST(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { prisma } = await import('@aumveda/db')
    const body = await req.json()
    const parsed = createSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { practitioner, serviceType, bookingDatetime, durationMinutes, amountPaid, razorpayPaymentId, zoomLink } = parsed.data

    const when = new Date(bookingDatetime)
    if (Number.isNaN(when.getTime())) {
      return NextResponse.json({ error: 'Invalid booking time.' }, { status: 400 })
    }

    // Fail closed on payments: live Razorpay verification is not implemented here, so a
    // paid booking must never be minted from a client-supplied (unverifiable) payment ID.
    const isFree = amountPaid === undefined || amountPaid === 0
    if (!isFree || razorpayPaymentId) {
      return NextResponse.json(
        { error: 'Online payments are not enabled on this endpoint. Please book a free session or use the verified checkout flow.' },
        { status: 402 }
      )
    }

    // The session's user id is authoritative — never trust a client-supplied userId.
    const userId = session.user.id
    const duration = durationMinutes || 60
    const slotStart = when
    const slotEnd = new Date(when.getTime() + duration * 60_000)

    const booking = await prisma.$transaction(async (tx) => {
      // Prevent double-booking the same practitioner's slot — re-checked inside the
      // transaction to close the race window between check and create. A practitioner's
      // longest session is well under 12 hours, so that's a safe upper bound for how far
      // back an existing booking could still overlap this slot.
      const candidates = await tx.booking.findMany({
        where: {
          practitioner,
          status: { in: ['pending', 'confirmed'] },
          bookingDatetime: {
            gte: new Date(slotStart.getTime() - 12 * 60 * 60_000),
            lt: slotEnd,
          },
        },
        select: { bookingDatetime: true, durationMinutes: true },
      })
      const overlaps = candidates.some(
        (b) => new Date(b.bookingDatetime.getTime() + b.durationMinutes * 60_000) > slotStart
      )
      if (overlaps) {
        throw new Error('SLOT_TAKEN')
      }

      return tx.booking.create({
        data: {
          userId,
          practitioner,
          serviceType,
          bookingDatetime: when,
          durationMinutes: duration,
          amountPaid: 0,
          razorpayPaymentId: null,
          zoomLink: zoomLink || null,
          status: 'pending',
        },
      })
    })

    return NextResponse.json({ ok: true, data: booking })
  } catch (e) {
    if (e instanceof Error && e.message === 'SLOT_TAKEN') {
      return NextResponse.json(
        { ok: false, error: 'That time slot is no longer available. Please choose another.' },
        { status: 409 }
      )
    }
    console.error('BOOKINGS POST ERROR:', e)
    return NextResponse.json({ ok: false, error: 'Internal server error' }, { status: 500 })
  }
}

// Status and payment confirmation are never client-settable here: this endpoint has no
// payment-verification integration, so allowing a client to flip `status` to "confirmed"
// or set an arbitrary `razorpayPaymentId` would let a user mint a paid booking for free.
// Those transitions belong to dedicated, server-verified endpoints (cancel/reschedule, or
// a payment webhook once one exists).
const patchSchema = z.object({
  bookingId: z.string().min(1),
  zoomLink: z.string().optional().nullable(),
})

export async function PATCH(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { prisma } = await import('@aumveda/db')
    const body = await req.json()
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { bookingId, zoomLink } = parsed.data

    // Ownership check — only the owner of the booking may update it.
    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { userId: true },
    })
    if (!existing) {
      return NextResponse.json({ ok: false, error: 'Booking not found' }, { status: 404 })
    }
    if (existing.userId !== session.user.id) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
    }

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        ...(zoomLink && { zoomLink }),
      },
    })

    return NextResponse.json({ ok: true, data: booking })
  } catch (e) {
    console.error('BOOKINGS PATCH ERROR:', e)
    return NextResponse.json({ ok: false, error: 'Internal server error' }, { status: 500 })
  }
}
