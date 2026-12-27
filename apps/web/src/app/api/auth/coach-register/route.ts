import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { z } from 'zod'
import { sendEmail } from '@/lib/email'
import { isApprovedCoach } from '@/lib/coach-auth'

const coachRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  title: z.string().trim().min(2, 'Professional title is required').max(120),
  specialties: z.array(z.string().trim().min(1)).min(1, 'Select or enter at least one specialty'),
  languages: z.array(z.string().trim().min(1)).optional().default(['English']),
  experienceYears: z.coerce.number().int().min(0).max(80).default(1),
  bio: z.string().trim().min(20, 'Please share at least 20 characters about your background').max(3000),
})

function buildSlugBase(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return base || 'coach'
}

async function generateUniquePractitionerSlug(name: string): Promise<string> {
  const base = buildSlugBase(name)
  const existing = await prisma.practitionerProfile.findUnique({
    where: { slug: base },
    select: { id: true },
  })
  if (!existing) return base
  return `${base}-${crypto.randomBytes(3).toString('hex')}`
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = coachRegisterSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid registration details' },
        { status: 400 }
      )
    }

    const { name, email, password, title, specialties, languages, experienceYears, bio } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        role: true,
        passwordHash: true,
        practitionerProfile: { select: { id: true, isActive: true } },
      },
    })

    if (isApprovedCoach(existingUser)) {
      return NextResponse.json(
        { error: 'This email is already approved for Coach Workspace access. Please sign in.' },
        { status: 409 }
      )
    }

    if (existingUser?.practitionerProfile) {
      return NextResponse.json(
        { error: 'Your coach registration is already pending admin approval.' },
        { status: 409 }
      )
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const slug = await generateUniquePractitionerSlug(name)

    await prisma.$transaction(async (tx) => {
      let userId = existingUser?.id

      if (!userId) {
        const created = await tx.user.create({
          data: {
            name,
            email: normalizedEmail,
            passwordHash,
            role: 'client',
            profile: { create: {} },
          },
          select: { id: true },
        })
        userId = created.id
      } else if (!existingUser?.passwordHash) {
        await tx.user.update({
          where: { id: userId },
          data: { name, passwordHash },
        })
      }

      await tx.practitionerProfile.create({
        data: {
          userId,
          slug,
          name,
          title,
          bio,
          specialties,
          languages,
          experienceYears,
          isActive: false, // Pending admin approval
        },
      })
    })

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: 'Aumveda Coach Application Received',
        text: `Namaste ${name},\n\nThank you for applying to join Aumveda as a Coach (${title}). Your application is currently under review. Once an administrator approves your email, you will be able to sign in to the Coach Workspace.\n\nWarmly,\nAumveda`,
        html: `
          <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
            <h2 style="color: #1A0F3C;">Coach Application Received</h2>
            <p>Namaste ${name},</p>
            <p>Thank you for registering for the Aumveda Coach Workspace as <strong>${title}</strong>.</p>
            <p>Your application is currently <strong>pending admin approval</strong>. Once approved, you will be able to sign in to the Coach Workspace using <strong>${normalizedEmail}</strong>.</p>
          </div>
        `,
      })
    } catch (emailErr) {
      console.warn('[coach-register] confirmation email warning:', emailErr)
    }

    return NextResponse.json(
      {
        ok: true,
        message: 'Coach registration submitted. Your email must be approved by an admin before signing in.',
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('COACH REGISTER ERROR:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
