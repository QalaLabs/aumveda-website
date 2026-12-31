import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import crypto from 'crypto'

const schema = z
  .object({
    email: z.string().email(),
    otpCode: z.string().regex(/^\d{6}$/, 'Verification code must be 6 digits').optional(),
    token: z.string().min(1).optional(),
    password: z.string().min(8).max(128),
  })
  .refine((d) => Boolean(d.otpCode || d.token), {
    message: 'Verification code is required',
  })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
    }

    const { email, otpCode, token, password } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        otpCode: true,
        otpExpires: true,
        otpAttempts: true,
        otpLockedUntil: true,
        resetToken: true,
        resetTokenExpires: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired verification code' }, { status: 400 })
    }

    if (otpCode) {
      if (user.otpLockedUntil && new Date() < user.otpLockedUntil) {
        return NextResponse.json(
          { error: 'Too many failed attempts. Please wait 15 minutes and try again.' },
          { status: 429 }
        )
      }

      if (!user.otpCode || !user.otpExpires || new Date() > user.otpExpires) {
        return NextResponse.json({ error: 'Verification code is invalid or expired' }, { status: 400 })
      }

      const storedBuf = Buffer.from(user.otpCode)
      const submittedBuf = Buffer.from(otpCode.trim())
      const isMatch =
        storedBuf.length === submittedBuf.length &&
        crypto.timingSafeEqual(storedBuf, submittedBuf)

      if (!isMatch) {
        const attempts = (user.otpAttempts || 0) + 1
        await prisma.user.update({
          where: { id: user.id },
          data: {
            otpAttempts: { increment: 1 },
            otpLockedUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
          },
        })
        return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 })
      }
    } else if (token) {
      if (!user.resetToken || !user.resetTokenExpires || new Date() > user.resetTokenExpires) {
        return NextResponse.json({ error: 'Password reset link is invalid or expired' }, { status: 400 })
      }

      const storedBuffer = Buffer.from(user.resetToken)
      const tokenBuffer = Buffer.from(token)
      const isValidToken =
        storedBuffer.length === tokenBuffer.length &&
        crypto.timingSafeEqual(storedBuffer, tokenBuffer)

      if (!isValidToken) {
        return NextResponse.json({ error: 'Password reset link is invalid' }, { status: 400 })
      }
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(password, 12)

    // Update password, clear tokens/OTPs, and mark email as verified
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        otpCode: null,
        otpExpires: null,
        otpAttempts: 0,
        otpLockedUntil: null,
        resetToken: null,
        resetTokenExpires: null,
        emailVerified: new Date(), // verified when reset succeeds
      },
    })

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('PASSWORD RESET CONFIRM ERROR:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
