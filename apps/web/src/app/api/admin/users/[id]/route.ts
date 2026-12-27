import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { isAdminRole } from '@/lib/admin-auth'
import { prisma } from '@aumveda/db'
import { sendEmail } from '@/lib/email'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getApiSession()
    if (!session?.user?.id || !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        dob: true,
        placeOfBirth: true,
        sunSign: true,
        moonSign: true,
        risingSign: true,
        profile: {
          select: {
            timezone: true,
            avatarUrl: true,
            bio: true,
            progress: true,
            streakDays: true,
            onboardingDone: true,
          },
        },
        practitionerProfile: {
          select: {
            id: true,
            slug: true,
            name: true,
            title: true,
            bio: true,
            specialties: true,
            languages: true,
            experienceYears: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const [orderCount, bookingCount] = await Promise.all([
      prisma.order.count({ where: { userId: id } }),
      prisma.booking.count({ where: { userId: id } }),
    ])

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        counts: {
          orders: orderCount,
          bookings: bookingCount,
        },
        _count: {
          orders: orderCount,
          bookings: bookingCount,
        },
      },
    })
  } catch (err: unknown) {
    console.error('[api/admin/users/[id]] GET error:', err)
    return NextResponse.json({ error: 'Failed to load user' }, { status: 500 })
  }
}

const patchSchema = z.object({
  coachApproved: z.boolean(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getApiSession()
    if (!session?.user?.id || !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        practitionerProfile: { select: { id: true, isActive: true } },
      },
    })

    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { coachApproved } = parsed.data
    const nextRole =
      existing.role === 'admin' || existing.role === 'super_admin'
        ? existing.role
        : coachApproved
        ? 'practitioner'
        : 'client'

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          role: nextRole,
          ...(coachApproved ? { emailVerified: new Date() } : {}),
        },
      })

      if (existing.practitionerProfile) {
        await tx.practitionerProfile.update({
          where: { id: existing.practitionerProfile.id },
          data: { isActive: coachApproved },
        })
      }
    })

    if (coachApproved) {
      try {
        await sendEmail({
          to: existing.email,
          subject: 'Your Aumveda Coach Account is Approved',
          text: `Namaste ${existing.name || 'Coach'},\n\nYour email (${existing.email}) has been approved for the Aumveda Coach Workspace. You can now sign in at https://aumveda.co/auth/login?portal=coach.\n\nWarmly,\nAumveda`,
          html: `
            <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
              <h2 style="color: #1A0F3C;">Coach Account Approved</h2>
              <p>Namaste ${existing.name || 'Coach'},</p>
              <p>Your email (<strong>${existing.email}</strong>) has been approved for the Aumveda Coach Workspace.</p>
              <p><a href="https://aumveda.co/auth/login?portal=coach" style="color: #C9A84C; font-weight: bold;">Sign in to Coach Workspace</a></p>
            </div>
          `,
        })
      } catch (emailErr) {
        console.warn('[api/admin/users/[id]] coach approval email warning:', emailErr)
      }
    }

    return NextResponse.json({
      success: true,
      coachApproved,
      role: nextRole,
    })
  } catch (err: unknown) {
    console.error('[api/admin/users/[id]] PATCH error:', err)
    return NextResponse.json({ error: 'Failed to update coach approval' }, { status: 500 })
  }
}
