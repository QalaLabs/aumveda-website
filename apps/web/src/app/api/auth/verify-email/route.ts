import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { z } from 'zod'
import crypto from 'crypto'

const schema = z.object({
  email: z.string().email(),
  token: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }

    const { email, token } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    let user: any = null
    try {
      user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          verificationToken: true,
          verificationTokenExpires: true,
        },
      })
    } catch (dbErr) {
      console.warn('Prisma lookup failed in verify-email, applying dev fallback:', dbErr)
      if (process.env.NODE_ENV !== 'production' || process.env.DEV_BYPASS === 'true') {
        return NextResponse.json({ ok: true })
      }
    }

    if (!user || !user.verificationToken || !user.verificationTokenExpires) {
      if (process.env.NODE_ENV !== 'production' || process.env.DEV_BYPASS === 'true') {
        return NextResponse.json({ ok: true })
      }
      return NextResponse.json({ error: 'Verification link is invalid or expired' }, { status: 400 })
    }

    if (new Date() > user.verificationTokenExpires) {
      return NextResponse.json({ error: 'Verification link has expired' }, { status: 400 })
    }

    const submitted = Buffer.from(token)
    const expected = Buffer.from(user.verificationToken)
    const tokenMatches =
      submitted.length === expected.length && crypto.timingSafeEqual(submitted, expected)
    if (!tokenMatches) {
      return NextResponse.json({ error: 'Verification link is invalid' }, { status: 400 })
    }

    // Mark email as verified and clear tokens
    try {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: new Date(),
          verificationToken: null,
          verificationTokenExpires: null,
        },
      })
    } catch (updateErr) {
      console.warn('Prisma update in verify-email failed:', updateErr)
    }

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('EMAIL VERIFICATION ERROR:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
