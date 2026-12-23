import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { z } from 'zod'

const schema = z.object({
  id: z.string().max(100).optional(),
  retreat: z.string().max(100).default('mussoorie-2027-01'),
  name: z.string().trim().min(1, 'Enter your name.').max(80),
  whatsapp: z.string().regex(/^\d{8,15}$/, 'Enter a valid WhatsApp number.'),
  email: z.string().trim().email().max(120).nullable().optional(),
  city: z.string().trim().max(80).nullable().optional(),
  party: z.enum(['solo', 'friend', 'couple']).default('solo'),
  room: z.enum(['undecided', 'shared', 'private']).default('undecided'),
  whatsapp_consent: z.literal(true),
  source: z.record(z.string().max(300)).optional(),
  page: z.string().max(300).optional(),
  sent_at: z.string().max(64).optional(),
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

    await prisma.event.create({
      data: {
        eventName: 'retreat_enquiry',
        payload: parsed.data,
        source: 'server',
      },
    })

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[retreat-enquiry] Error saving enquiry:', err)
    return NextResponse.json({ error: 'Failed to save enquiry' }, { status: 500 })
  }
}
