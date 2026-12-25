import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { isAdminRole } from '@/lib/admin-auth'
import { prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getApiSession()
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const [pages, facts, media] = await Promise.all([
    prisma.sitePage.findMany({
      include: { sections: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { slug: 'asc' },
    }),
    prisma.siteFact.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } }),
  ])

  return NextResponse.json({ success: true, pages, facts, media })
}

export async function PUT(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { kind } = body as { kind: 'section' | 'fact' | 'media' | 'page' }

  if (kind === 'page') {
    const updated = await prisma.sitePage.upsert({
      where: { slug: body.slug },
      create: {
        slug: body.slug,
        title: body.title,
        seoTitle: body.seoTitle ?? null,
        seoDescription: body.seoDescription ?? null,
        ogImageUrl: body.ogImageUrl ?? null,
        updatedBy: session.user.id,
      },
      update: {
        title: body.title,
        seoTitle: body.seoTitle ?? null,
        seoDescription: body.seoDescription ?? null,
        ogImageUrl: body.ogImageUrl ?? null,
        updatedBy: session.user.id,
      },
    })
    return NextResponse.json({ success: true, item: updated })
  }

  if (kind === 'section') {
    const updated = await prisma.pageSection.upsert({
      where: { pageId_sectionKey: { pageId: body.pageId, sectionKey: body.sectionKey } },
      create: {
        pageId: body.pageId,
        sectionKey: body.sectionKey,
        heading: body.heading ?? null,
        subheading: body.subheading ?? null,
        bodyText: body.bodyText ?? null,
        ctaLabel: body.ctaLabel ?? null,
        ctaHref: body.ctaHref ?? null,
        imageUrl: body.imageUrl ?? null,
        videoUrl: body.videoUrl ?? null,
        sortOrder: Number(body.sortOrder ?? 0),
        isVisible: body.isVisible !== false,
      },
      update: {
        heading: body.heading ?? null,
        subheading: body.subheading ?? null,
        bodyText: body.bodyText ?? null,
        ctaLabel: body.ctaLabel ?? null,
        ctaHref: body.ctaHref ?? null,
        imageUrl: body.imageUrl ?? null,
        videoUrl: body.videoUrl ?? null,
        sortOrder: Number(body.sortOrder ?? 0),
        isVisible: body.isVisible !== false,
      },
    })
    return NextResponse.json({ success: true, item: updated })
  }

  if (kind === 'fact') {
    const updated = await prisma.siteFact.upsert({
      where: { factKey: body.factKey },
      create: {
        factKey: body.factKey,
        label: body.label,
        value: body.value,
        unit: body.unit ?? null,
        description: body.description ?? null,
        category: body.category ?? 'general',
        sortOrder: Number(body.sortOrder ?? 0),
        isActive: body.isActive !== false,
      },
      update: {
        label: body.label,
        value: body.value,
        unit: body.unit ?? null,
        description: body.description ?? null,
        category: body.category ?? 'general',
        sortOrder: Number(body.sortOrder ?? 0),
        isActive: body.isActive !== false,
      },
    })
    return NextResponse.json({ success: true, item: updated })
  }

  if (kind === 'media') {
    const updated = await prisma.mediaAsset.upsert({
      where: { key: body.key },
      create: {
        key: body.key,
        title: body.title,
        type: body.type || 'image',
        url: body.url,
        altText: body.altText ?? null,
        folder: body.folder || 'general',
        uploadedBy: session.user.id,
      },
      update: {
        title: body.title,
        type: body.type || 'image',
        url: body.url,
        altText: body.altText ?? null,
        folder: body.folder || 'general',
      },
    })
    return NextResponse.json({ success: true, item: updated })
  }

  return NextResponse.json({ error: 'Unsupported kind' }, { status: 400 })
}
