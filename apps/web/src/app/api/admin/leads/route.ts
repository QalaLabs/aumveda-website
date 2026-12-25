import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { isAdminRole } from '@/lib/admin-auth'
import { prisma } from '@aumveda/db'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const querySchema = z.object({
  search: z.string().optional(),
  status: z.enum(['all', 'submitted', 'partial', 'converted']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getApiSession()
    if (!session?.user?.id || !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const query = querySchema.parse({
      search: searchParams.get('search') ?? undefined,
      status: searchParams.get('status') ?? undefined,
      page: searchParams.get('page') ?? undefined,
      limit: searchParams.get('limit') ?? undefined,
    })

    const where: Record<string, unknown> = {}
    if (query.status !== 'all') {
      where.status = query.status
    }
    if (query.search?.trim()) {
      const q = query.search.trim()
      where.OR = [
        { email: { contains: q } },
        { name: { contains: q } },
        { phone: { contains: q } },
        { whatsapp: { contains: q } },
      ]
    }

    const skip = (query.page - 1) * query.limit
    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      prisma.lead.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      leads: leads.map((lead) => ({
        id: lead.externalId || lead.id,
        leadType: lead.leadType,
        status: lead.status,
        name: lead.name,
        email: lead.email,
        phone: lead.phone || lead.whatsapp,
        tool: lead.tool,
        source: lead.source,
        goal: lead.goal,
        convertedUserId: lead.convertedUserId,
        createdAt: lead.createdAt,
      })),
      total,
      page: query.page,
      totalPages: Math.ceil(total / query.limit),
    })
  } catch (err: unknown) {
    console.error('[api/admin/leads] GET error:', err)
    return NextResponse.json({ error: 'Failed to load leads' }, { status: 500 })
  }
}
