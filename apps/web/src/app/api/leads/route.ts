import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  goal: z.string().max(200).optional(),
  concerns: z.array(z.string()).optional(),
  message: z.string().max(2000).optional(),
  tool: z.string().optional(),
  result: z.string().optional(),
  source: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const { name, email, phone, goal, concerns, message, tool, result, source, metadata } = parsed.data

  try {
    await prisma.event.create({
      data: {
        eventName: 'lead_magnet',
        payload: {
          name,
          email: email.toLowerCase().trim(),
          phone: phone ?? '',
          goal: goal ?? '',
          concerns: concerns ?? [],
          message: message ?? '',
          tool: tool ?? 'unknown',
          result: result ?? '',
          source: source ?? 'tool_page',
          ...(metadata ? { metadata: JSON.parse(JSON.stringify(metadata)) } : {}),
        },
        source: 'server',
      },
    })
  } catch (err) {
    console.warn('[leads] DB write warning:', err)
  }

  return NextResponse.json({ ok: true }, { status: 200 })
}
