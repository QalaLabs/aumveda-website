import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(8).max(128),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { email, name, password } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Check if the user already exists. Never allow an unauthenticated caller
    // who merely knows an email address to attach a password to an existing
    // passwordless (e.g. Google OAuth or OTP) account.
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in with Google or email OTP.' },
        { status: 409 }
      )
    }

    const created = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
        role: 'client',
        emailVerified: null,
        profile: {
          create: {},
        },
      },
    })
    const userId = created.id

    try {
      const { extractClientIp, recordUserDevice, backfillAnonymousJourney } = await import('@/lib/analytics/identity')
      const clientIp = extractClientIp(req.headers)
      const userAgent = req.headers.get('user-agent')
      const anonId = req.cookies.get('aumveda_anon_id')?.value ?? null

      await Promise.all([
        recordUserDevice(userId, clientIp, userAgent),
        backfillAnonymousJourney(userId, anonId, clientIp),
        prisma.lead.updateMany({
          where: { email: normalizedEmail, convertedUserId: null },
          data: { status: 'converted', convertedUserId: userId },
        }),
      ])
    } catch {
      // non-blocking attribution
    }

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('REGISTER LEAD ROUTE ERROR:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
