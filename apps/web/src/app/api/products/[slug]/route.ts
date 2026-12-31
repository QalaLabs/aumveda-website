import { NextRequest, NextResponse } from 'next/server'
import { getProductBySlug } from '@/lib/product-service'

export const dynamic = 'force-dynamic'

const SERVICE_PACKAGE_FALLBACKS: Record<string, { title: string; priceCents: number; description: string; chakra: string }> = {
  'pkg-1': {
    title: '1:1 Somatic & Nervous System Session (Sejal Jain)',
    priceCents: 450000,
    description: '60-minute 1:1 clinical somatic & nervous system regulation session with Sejal Jain.',
    chakra: 'Solar Plexus (Manipura)',
  },
  'pkg-2': {
    title: '1:1 Vedic Astrology & Karmic Blueprint (Archana Jain)',
    priceCents: 450000,
    description: '60-minute 1:1 Vedic Jyotish & karmic architecture consultation with Archana Jain.',
    chakra: 'Third Eye (Ajna)',
  },
  'pkg-3': {
    title: 'The Dual Synergy Session (Archana & Sejal Jain)',
    priceCents: 850000,
    description: '90-minute co-facilitated Neuro-Vedic session with Archana & Sejal Jain.',
    chakra: 'Heart (Anahata)',
  },
  'pkg-4': {
    title: 'Executive Nervous System & Burnout Reset (Sejal Jain)',
    priceCents: 550000,
    description: '75-minute executive burnout and sympathetic hyperarousal reset with Sejal Jain.',
    chakra: 'Root (Muladhara)',
  },
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const pkg = SERVICE_PACKAGE_FALLBACKS[slug]
    if (pkg) {
      return NextResponse.json({
        success: true,
        product: {
          id: slug,
          slug,
          title: pkg.title,
          description: pkg.description,
          priceCents: pkg.priceCents,
          chakra: pkg.chakra,
          category: 'Consultations',
          isActive: true,
          stockCount: 99,
          imageUrl: '/images/sessions/candlelit-somatic-release.jpg',
        },
      })
    }

    const product = await getProductBySlug(slug)
    if (!product || !product.isActive) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true, product })
  } catch (err: unknown) {
    console.error('[api/products/slug] Error:', err)
    return NextResponse.json({ error: 'Failed to load product' }, { status: 500 })
  }
}
