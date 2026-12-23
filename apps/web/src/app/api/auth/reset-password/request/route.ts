import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { sendEmail } from '@/lib/email'
import crypto from 'crypto'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid email' }, { status: 400 })
    }

    const email = parsed.data.email.toLowerCase().trim()

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      // Silent success to prevent account harvesting
      return NextResponse.json({ ok: true })
    }

    // Generate 6-digit OTP for password reset
    const otpCode = crypto.randomInt(100000, 1000000).toString()
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode,
        otpExpires,
        otpAttempts: 0,
        otpLockedUntil: null,
      },
    })

    // Send OTP email
    const emailResult = await sendEmail({
      to: email,
      subject: 'Your Aumveda Password Reset Code',
      text: `Your password reset verification code is: ${otpCode}. It is valid for 10 minutes.`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
          <h2 style="color: #1A0F3C; text-align: center;">Reset Your Password</h2>
          <p>We received a request to reset your password. Use the 6-digit verification code below to set a new password:</p>
          <div style="background-color: #f7f5fa; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #C9A84C; margin: 20px 0; border-radius: 8px;">
            ${otpCode}
          </div>
          <p style="font-size: 12px; color: #666;">This code is valid for 10 minutes. If you did not request a password reset, please ignore this email.</p>
        </div>
      `,
    })

    if (emailResult.simulated && process.env.NODE_ENV === 'production' && process.env.DEV_BYPASS !== 'true') {
      return NextResponse.json(
        { error: 'Email service is not configured. Please configure SMTP credentials.' },
        { status: 503 }
      )
    }

    return NextResponse.json({ ok: true, simulated: emailResult.simulated })
  } catch (error: any) {
    console.error('PASSWORD RESET REQUEST ERROR:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
