import { NextRequest, NextResponse } from 'next/server'
import { getApiPractitionerSession } from '@/lib/session'
import { canPublishContent } from '@/lib/content-publishing'
import { canCoachAccessClient, getAccessibleClientIds } from '@/lib/practitioner-auth'
import { prisma } from '@aumveda/db'

export async function GET(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const clientId = req.nextUrl.searchParams.get('clientId') || undefined
  if (clientId && !(await canCoachAccessClient(session, clientId))) {
    return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
  }

  const accessibleClientIds = clientId ? null : await getAccessibleClientIds(session)
  const clientOnlyWhere = clientId
    ? { userId: clientId }
    : accessibleClientIds !== null
      ? { userId: { in: accessibleClientIds } }
      : undefined
  const clientOrGlobalWhere = clientId
    ? { OR: [{ userId: clientId }, { userId: null }] }
    : accessibleClientIds !== null
      ? { OR: [{ userId: { in: accessibleClientIds } }, { userId: null }] }
      : undefined

  const [homework, dailyDoses, dailyDoseOverrides, cosmicNotes, routineItems, foodGuides, resources] =
    await Promise.all([
      prisma.clientHomework.findMany({
        where: clientOnlyWhere,
        orderBy: { assignedAt: 'desc' },
        take: 50,
        include: { user: { select: { id: true, name: true, email: true } } },
      }),
      prisma.dailyDose.findMany({
        orderBy: [{ publishDate: 'desc' }, { id: 'desc' }],
        take: 30,
      }),
      prisma.dailyDoseOverride.findMany({
        where: clientOnlyWhere,
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.cosmicNote.findMany({
        orderBy: [{ weekOf: 'desc' }, { id: 'desc' }],
        take: 20,
      }),
      prisma.sanctuaryRoutineItem.findMany({
        where: clientOrGlobalWhere,
        orderBy: [{ userId: 'asc' }, { period: 'asc' }, { sortOrder: 'asc' }],
      }),
      prisma.sanctuaryFoodGuide.findMany({
        where: clientOrGlobalWhere,
        orderBy: [{ userId: 'asc' }, { sortOrder: 'asc' }],
      }),
      prisma.sanctuaryResource.findMany({
        where: clientOrGlobalWhere,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    ])

  return NextResponse.json({
    ok: true,
    data: {
      homework,
      dailyDoses,
      dailyDoseOverrides,
      cosmicNotes,
      routineItems,
      foodGuides,
      resources,
    },
  })
}

export async function POST(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!canPublishContent(session)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { entity, payload } = body as { entity: string; payload: Record<string, any> }

  if (!entity || !payload) {
    return NextResponse.json({ error: 'Missing entity or payload' }, { status: 400 })
  }

  const targetClientId = payload.userId ? String(payload.userId) : null
  if (targetClientId && !(await canCoachAccessClient(session, targetClientId))) {
    return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
  }

  try {
    switch (entity) {
      case 'homework': {
        if (payload.id && payload.action === 'review') {
          const existing = await prisma.clientHomework.findUnique({
            where: { id: String(payload.id) },
            select: { userId: true },
          })
          if (!existing) {
            return NextResponse.json({ error: 'Homework not found' }, { status: 404 })
          }
          if (!(await canCoachAccessClient(session, existing.userId))) {
            return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
          }
          const updated = await prisma.clientHomework.update({
            where: { id: String(payload.id) },
            data: {
              status: 'reviewed',
              reviewNote: payload.reviewNote ? String(payload.reviewNote) : null,
              reviewedAt: new Date(),
            },
          })
          return NextResponse.json({ ok: true, data: updated })
        }
        if (!targetClientId) {
          return NextResponse.json({ error: 'Missing userId for homework' }, { status: 400 })
        }
        const created = await prisma.clientHomework.create({
          data: {
            userId: targetClientId,
            title: String(payload.title),
            description: payload.description ? String(payload.description) : null,
            dueAt: payload.dueAt ? new Date(payload.dueAt) : null,
            status: 'assigned',
          },
        })
        return NextResponse.json({ ok: true, data: created }, { status: 201 })
      }

      case 'dailyDose': {
        const data = {
          title: String(payload.title),
          promptText: String(payload.promptText),
          durationSec: Number(payload.durationSec) || 300,
          chakra: payload.chakra ? String(payload.chakra) : null,
          audioKey: payload.audioKey ? String(payload.audioKey) : `manual/${Date.now()}`,
          audioUrl: payload.audioUrl ? String(payload.audioUrl) : null,
          isActive: payload.isActive !== false,
          publishDate: payload.publishDate ? new Date(payload.publishDate) : new Date(),
        }
        const record = payload.id
          ? await prisma.dailyDose.update({ where: { id: Number(payload.id) }, data })
          : await prisma.dailyDose.create({ data })
        return NextResponse.json({ ok: true, data: record })
      }

      case 'cosmicNote': {
        const isPublished = Boolean(payload.isPublished)
        const data = {
          title: String(payload.title),
          body: String(payload.body),
          weekOf: payload.weekOf ? new Date(payload.weekOf) : new Date(),
          isPublished,
          publishedAt: isPublished ? new Date() : null,
          authorId: session.user.id,
        }
        const record = payload.id
          ? await prisma.cosmicNote.update({ where: { id: String(payload.id) }, data })
          : await prisma.cosmicNote.create({ data })
        return NextResponse.json({ ok: true, data: record })
      }

      case 'dailyDoseOverride': {
        if (payload.id) {
          const existing = await prisma.dailyDoseOverride.findUnique({
            where: { id: String(payload.id) },
            select: { userId: true },
          })
          if (!existing) {
            return NextResponse.json({ error: 'Override not found' }, { status: 404 })
          }
          if (!(await canCoachAccessClient(session, existing.userId))) {
            return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
          }
        } else if (!targetClientId) {
          return NextResponse.json({ error: 'Missing userId for override' }, { status: 400 })
        }
        const data = {
          userId: String(payload.userId),
          practiceType: String(payload.practiceType || 'daily_dose'),
          instructionText: String(payload.instructionText),
          startsAt: payload.startsAt ? new Date(payload.startsAt) : new Date(),
          durationDays: Number(payload.durationDays) || 7,
          source: payload.source ? String(payload.source) : `coach:${session.user.role}`,
        }
        const record = payload.id
          ? await prisma.dailyDoseOverride.update({ where: { id: String(payload.id) }, data })
          : await prisma.dailyDoseOverride.create({ data })
        return NextResponse.json({ ok: true, data: record })
      }

      case 'routineItem': {
        if (payload.id) {
          const existing = await prisma.sanctuaryRoutineItem.findUnique({
            where: { id: String(payload.id) },
            select: { userId: true },
          })
          if (!existing) {
            return NextResponse.json({ error: 'Routine item not found' }, { status: 404 })
          }
          if (existing.userId && !(await canCoachAccessClient(session, existing.userId))) {
            return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
          }
        }
        const data = {
          userId: payload.userId ? String(payload.userId) : null,
          updatedByCoachId: session.user.id,
          period: String(payload.period || 'morning'),
          title: String(payload.title),
          timeLabel: String(payload.timeLabel || '7:00 AM'),
          description: String(payload.description || ''),
          sortOrder: Number(payload.sortOrder) || 0,
          isActive: payload.isActive !== false,
        }
        const record = payload.id
          ? await prisma.sanctuaryRoutineItem.update({ where: { id: String(payload.id) }, data })
          : await prisma.sanctuaryRoutineItem.create({ data })
        return NextResponse.json({ ok: true, data: record })
      }

      case 'foodGuide': {
        if (payload.id) {
          const existing = await prisma.sanctuaryFoodGuide.findUnique({
            where: { id: String(payload.id) },
            select: { userId: true },
          })
          if (!existing) {
            return NextResponse.json({ error: 'Food guide not found' }, { status: 404 })
          }
          if (existing.userId && !(await canCoachAccessClient(session, existing.userId))) {
            return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
          }
        }
        const data = {
          userId: payload.userId ? String(payload.userId) : null,
          updatedByCoachId: session.user.id,
          dosha: String(payload.dosha || 'Universal'),
          title: String(payload.title),
          subtitle: payload.subtitle ? String(payload.subtitle) : null,
          favorItems: Array.isArray(payload.favorItems) ? payload.favorItems : [],
          avoidItems: Array.isArray(payload.avoidItems) ? payload.avoidItems : [],
          guidelines: Array.isArray(payload.guidelines) ? payload.guidelines : [],
          sortOrder: Number(payload.sortOrder) || 0,
          isActive: payload.isActive !== false,
        }
        const record = payload.id
          ? await prisma.sanctuaryFoodGuide.update({ where: { id: String(payload.id) }, data })
          : await prisma.sanctuaryFoodGuide.create({ data })
        return NextResponse.json({ ok: true, data: record })
      }

      case 'resource': {
        if (payload.id) {
          const existing = await prisma.sanctuaryResource.findUnique({
            where: { id: String(payload.id) },
            select: { userId: true },
          })
          if (!existing) {
            return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
          }
          if (existing.userId && !(await canCoachAccessClient(session, existing.userId))) {
            return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
          }
        }
        const data = {
          userId: payload.userId ? String(payload.userId) : null,
          updatedByCoachId: session.user.id,
          type: String(payload.type || 'article'),
          title: String(payload.title),
          category: String(payload.category || 'somatic'),
          description: String(payload.description || ''),
          durationLabel: String(payload.durationLabel || '5 min read'),
          chakraTag: payload.chakraTag ? String(payload.chakraTag) : null,
          mediaUrl: payload.mediaUrl ? String(payload.mediaUrl) : null,
          contentBody: payload.contentBody ? String(payload.contentBody) : null,
          isPublished: payload.isPublished !== false,
          sortOrder: Number(payload.sortOrder) || 0,
        }
        const record = payload.id
          ? await prisma.sanctuaryResource.update({ where: { id: String(payload.id) }, data })
          : await prisma.sanctuaryResource.create({ data })
        return NextResponse.json({ ok: true, data: record })
      }

      default:
        return NextResponse.json({ error: `Unknown entity: ${entity}` }, { status: 400 })
    }
  } catch (err: any) {
    console.error('[Practitioner Sanctuary API Error]:', err)
    return NextResponse.json({ error: err.message || 'Operation failed' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getApiPractitionerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!canPublishContent(session)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { entity, id } = (await req.json()) as { entity: string; id: string | number }
  if (!entity || !id) {
    return NextResponse.json({ error: 'Missing entity or id' }, { status: 400 })
  }

  try {
    switch (entity) {
      case 'homework': {
        const existing = await prisma.clientHomework.findUnique({
          where: { id: String(id) },
          select: { userId: true },
        })
        if (!existing) {
          return NextResponse.json({ error: 'Homework not found' }, { status: 404 })
        }
        if (!(await canCoachAccessClient(session, existing.userId))) {
          return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
        }
        await prisma.clientHomework.delete({ where: { id: String(id) } })
        break
      }
      case 'dailyDose':
        await prisma.dailyDose.delete({ where: { id: Number(id) } })
        break
      case 'cosmicNote':
        await prisma.cosmicNote.delete({ where: { id: String(id) } })
        break
      case 'dailyDoseOverride': {
        const existing = await prisma.dailyDoseOverride.findUnique({
          where: { id: String(id) },
          select: { userId: true },
        })
        if (!existing) {
          return NextResponse.json({ error: 'Override not found' }, { status: 404 })
        }
        if (!(await canCoachAccessClient(session, existing.userId))) {
          return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
        }
        await prisma.dailyDoseOverride.delete({ where: { id: String(id) } })
        break
      }
      case 'routineItem': {
        const existing = await prisma.sanctuaryRoutineItem.findUnique({
          where: { id: String(id) },
          select: { userId: true },
        })
        if (!existing) {
          return NextResponse.json({ error: 'Routine item not found' }, { status: 404 })
        }
        if (existing.userId && !(await canCoachAccessClient(session, existing.userId))) {
          return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
        }
        await prisma.sanctuaryRoutineItem.delete({ where: { id: String(id) } })
        break
      }
      case 'foodGuide': {
        const existing = await prisma.sanctuaryFoodGuide.findUnique({
          where: { id: String(id) },
          select: { userId: true },
        })
        if (!existing) {
          return NextResponse.json({ error: 'Food guide not found' }, { status: 404 })
        }
        if (existing.userId && !(await canCoachAccessClient(session, existing.userId))) {
          return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
        }
        await prisma.sanctuaryFoodGuide.delete({ where: { id: String(id) } })
        break
      }
      case 'resource': {
        const existing = await prisma.sanctuaryResource.findUnique({
          where: { id: String(id) },
          select: { userId: true },
        })
        if (!existing) {
          return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
        }
        if (existing.userId && !(await canCoachAccessClient(session, existing.userId))) {
          return NextResponse.json({ error: 'Forbidden: client not assigned to this coach' }, { status: 403 })
        }
        await prisma.sanctuaryResource.delete({ where: { id: String(id) } })
        break
      }
      default:
        return NextResponse.json({ error: `Unknown entity: ${entity}` }, { status: 400 })
    }
    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Delete failed' }, { status: 500 })
  }
}
