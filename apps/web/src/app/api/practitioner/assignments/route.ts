import { NextRequest, NextResponse } from 'next/server'
import { getApiPractitionerSession } from '@/lib/session'
import { isClinicWideRole } from '@/lib/practitioner-auth'
import { prisma } from '@aumveda/db'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const assignSchema = z.object({
  clientId: z.string().min(1),
  practitionerId: z.string().min(1),
  role: z.enum(['primary', 'astrology', 'somatic', 'support']).default('primary'),
  status: z.enum(['active', 'paused', 'completed']).default('active'),
  isPrimary: z.boolean().default(true),
  notes: z.string().max(2000).optional(),
})

export async function GET(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const clientId = req.nextUrl.searchParams.get('clientId') || undefined
  const practitionerId = req.nextUrl.searchParams.get('practitionerId') || undefined
  const isAdmin = isClinicWideRole(session.user.role)

  const [assignments, practitioners] = await Promise.all([
    prisma.clientCoachAssignment.findMany({
      where: {
        ...(clientId ? { clientId } : {}),
        ...(practitionerId ? { practitionerId } : {}),
        ...(!isAdmin
          ? {
              practitioner: {
                OR: [{ userId: session.user.id }, { slug: session.user.role }],
              },
            }
          : {}),
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
            clientProfile: true,
          },
        },
        practitioner: {
          select: {
            id: true,
            slug: true,
            name: true,
            title: true,
          },
        },
      },
      orderBy: [{ isPrimary: 'desc' }, { assignedAt: 'desc' }],
    }),
    prisma.practitionerProfile.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, name: true, title: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return NextResponse.json({ ok: true, assignments, practitioners })
}

export async function POST(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!isClinicWideRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden: only admins can manage coach assignments' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = assignSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    )
  }

  const { clientId, practitionerId, role, status, isPrimary, notes } = parsed.data

  await prisma.clientProfile.upsert({
    where: { userId: clientId },
    create: { userId: clientId, status: 'active', onboardedAt: new Date() },
    update: {},
  })

  const assignment = await prisma.clientCoachAssignment.upsert({
    where: { clientId_practitionerId: { clientId, practitionerId } },
    create: { clientId, practitionerId, role, status, isPrimary, notes: notes ?? null },
    update: { role, status, isPrimary, notes: notes ?? null },
    include: {
      client: { select: { id: true, name: true, email: true } },
      practitioner: { select: { id: true, slug: true, name: true } },
    },
  })

  return NextResponse.json({ ok: true, assignment })
}

export async function DELETE(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!isClinicWideRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden: only admins can remove coach assignments' }, { status: 403 })
  }

  const { id } = (await req.json().catch(() => ({}))) as { id?: string }
  if (!id) {
    return NextResponse.json({ error: 'Missing assignment id' }, { status: 400 })
  }

  await prisma.clientCoachAssignment.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
