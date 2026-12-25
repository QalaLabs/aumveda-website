import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const [page, facts] = await Promise.all([
    prisma.sitePage.findUnique({
      where: { slug, isPublished: true },
      include: {
        sections: {
          where: { isVisible: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),
    prisma.siteFact.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ])

  if (!page) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true, page, facts })
}
