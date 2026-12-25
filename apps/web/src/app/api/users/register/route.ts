import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import crypto from 'crypto'
import { sendEmail } from '@/lib/email'

const schema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? 'Invalid input',
        },
        { status: 400 }
      )
    }

    const { name, email, password } = parsed.data
    const normalizedEmail = email.toLowerCase().trim()

    // Check existing user
    let existingUser: any = null
    try {
      existingUser = await prisma.user.findUnique({
        where: {
          email: normalizedEmail,
        },
      })
    } catch (dbErr) {
      console.warn('DB check skipped in register (local dev fallback):', dbErr)
    }

    if (existingUser && existingUser.emailVerified) {
      return NextResponse.json(
        {
          error: 'An account with this email already exists.',
        },
        { status: 409 }
      )
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Generate 6-digit email OTP
    const otpCode = crypto.randomInt(100000, 1000000).toString()
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Create or update unverified user
    let user: any = null
    try {
      if (existingUser && !existingUser.emailVerified) {
        user = await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            name,
            passwordHash,
            otpCode,
            otpExpires,
            otpAttempts: 0,
            otpLockedUntil: null,
          },
          select: {
            id: true,
            email: true,
            name: true,
          },
        })
      } else {
        user = await prisma.user.create({
          data: {
            name,
            email: normalizedEmail,
            passwordHash,
            role: 'client', // Default role is client
            otpCode,
            otpExpires,
            otpAttempts: 0,
            otpLockedUntil: null,
            profile: {
              create: {},
            },
          },
          select: {
            id: true,
            email: true,
            name: true,
          },
        })
      }
    } catch (createErr) {
      console.warn('Prisma user.create failed in register:', createErr)
      if (process.env.NODE_ENV === 'production' && process.env.DEV_BYPASS !== 'true') {
        throw createErr
      }
      user = {
        id: 'dev-registered-' + Date.now(),
        email: normalizedEmail,
        name,
      }
    }

    // Send 6-digit OTP verification email
    const emailResult = await sendEmail({
      to: normalizedEmail,
      subject: 'Your Aumveda Account Verification Code',
      text: `Welcome to Aumveda, ${name}! Your verification code is: ${otpCode}. It is valid for 10 minutes.`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
          <h2 style="color: #1A0F3C; text-align: center;">Welcome to Aumveda!</h2>
          <p>Hello ${name},</p>
          <p>Thank you for starting your healing journey. Please use the verification code below to activate your account:</p>
          <div style="background-color: #f7f5fa; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #C9A84C; margin: 20px 0; border-radius: 8px;">
            ${otpCode}
          </div>
          <p style="font-size: 12px; color: #666;">This code is valid for 10 minutes. If you did not sign up for an account, please ignore this email.</p>
        </div>
      `,
    })

    if (emailResult.simulated && process.env.NODE_ENV === 'production' && process.env.DEV_BYPASS !== 'true') {
      return NextResponse.json(
        { error: 'Email service is not configured. Please configure SMTP credentials.' },
        { status: 503 }
      )
    }

    // Create signup event, record login device & backfill anonymous journey
    try {
      const { extractClientIp, recordUserDevice, backfillAnonymousJourney } = await import('@/lib/analytics/identity')
      const clientIp = extractClientIp(req.headers)
      const userAgent = req.headers.get('user-agent')
      const anonId = req.cookies.get('aumveda_anon_id')?.value ?? null

      await Promise.all([
        prisma.event.create({
          data: {
            userId: user.id,
            anonymousId: anonId,
            eventName: 'sign_up',
            payload: {
              email: user.email,
              method: 'credentials',
            },
            ipAddress: clientIp,
            userAgent,
            source: 'server',
          },
        }),
        recordUserDevice(user.id, clientIp, userAgent),
        backfillAnonymousJourney(user.id, anonId, clientIp),
      ])
    } catch (eventError) {
      // Non-blocking event creation
    }

    return NextResponse.json(
      {
        ok: true,
        userId: user.id,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('REGISTER ROUTE ERROR:', error)
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    )
  }
}