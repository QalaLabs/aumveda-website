import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { sendEmail } from '@/lib/email'
import { isApprovedCoach } from '@/lib/coach-auth'
import { z } from 'zod'
import crypto from 'crypto'

const schema = z.object({
  email: z.string().email(),
  portal: z.enum(['client', 'coach']).optional().default('client'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid email' }, { status: 400 })
    }

    const email = parsed.data.email.toLowerCase().trim()
    const portal = parsed.data.portal

    if (portal === 'coach') {
      const existingCoach = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          role: true,
          practitionerProfile: { select: { isActive: true } },
        },
      })

      if (!isApprovedCoach(existingCoach)) {
        return NextResponse.json(
          {
            error:
              'This email is not approved for Coach Workspace access. Please submit the coach registration form or wait for admin approval.',
          },
          { status: 403 }
        )
      }
    }

    // Generate cryptographically secure 6-digit OTP
    const otpCode = crypto.randomInt(100000, 1000000).toString()
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Upsert User (creates client profile if it doesn't exist). Issuing a fresh code
    // also resets the attempt counter/lockout from any previous verification attempts.
    try {
      await prisma.user.upsert({
        where: { email },
        create: {
          email,
          role: 'client',
          emailVerified: null, // Email is verified only after valid OTP submission
          otpCode,
          otpExpires,
          profile: {
            create: {},
          },
        },
        update: {
          otpCode,
          otpExpires,
          otpAttempts: 0,
          otpLockedUntil: null,
        },
      })
    } catch (dbErr) {
      console.warn('Prisma user upsert failed in OTP send, falling back for development:', dbErr)
      if (process.env.NODE_ENV === 'production') {
        throw dbErr
      }
    }

    // Send OTP email (simulated in local development if no SMTP configured)
    const emailResult = await sendEmail({
      to: email,
      subject: 'Your Aumveda Verification Code',
      text: `Your login code is: ${otpCode}. It is valid for 10 minutes.`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; rounded: 12px;">
          <h2 style="color: #1A0F3C; text-align: center;">Welcome to Aumveda</h2>
          <p>Please use the following verification code to sign in to your account:</p>
          <div style="background-color: #f7f5fa; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #C9A84C; margin: 20px 0; border-radius: 8px;">
            ${otpCode}
          </div>
          <p style="font-size: 12px; color: #666;">This code is valid for 10 minutes. If you did not request this code, please ignore this email.</p>
        </div>
      `,
    })

    if (emailResult.simulated && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Email service is not configured. Please configure SMTP credentials.' },
        { status: 503 }
      )
    }

    return NextResponse.json({ ok: true, simulated: emailResult.simulated })
  } catch (error: any) {
    console.error('OTP SEND ROUTE ERROR:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
