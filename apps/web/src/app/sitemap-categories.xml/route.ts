import { prisma } from '@aumveda/db'
import { DEMO_PRODUCTS } from '@/lib/product-service'
import { FALLBACK_COURSES } from '@/lib/lms-data'
import { SERVICE_CATEGORIES, SERVICES_ITEMS } from '@/lib/services-catalog'
import { GUIDE_PAGES } from '@/lib/content/pages'
import { RETREAT_PAGES, retreatPath } from '@/lib/content/retreats'

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://aumveda.co'

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toAbsoluteUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export const dynamic = 'force-dynamic'

export async function GET() {
  const now = new Date().toISOString()
  const entries: string[] = []

  const addUrl = (
    path: string,
    priority: string,
    changefreq: string,
    imageUrl?: string | null,
    imageTitle?: string,
  ) => {
    const loc = esc(`${BASE_URL}${path}`)
    const imgBlock = imageUrl
      ? `\n    <image:image>\n      <image:loc>${esc(toAbsoluteUrl(imageUrl))}</image:loc>${
          imageTitle ? `\n      <image:title>${esc(imageTitle)}</image:title>` : ''
        }\n    </image:image>`
      : ''
    entries.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imgBlock}
  </url>`)
  }

  // Category: Services & Consultations (by category + individual service)
  addUrl('/services', '0.9', 'monthly', '/marketing/meditation.jpg', 'AUMVEDA Services & Consultations')
  for (const cat of SERVICE_CATEGORIES) {
    addUrl(`/services/${cat.slug}`, '0.85', 'monthly')
  }
  for (const svc of SERVICES_ITEMS) {
    addUrl(`/services/${svc.slug}`, '0.8', 'monthly')
  }
  addUrl('/programs', '0.8', 'monthly', '/marketing/ritual.jpg', 'AUMVEDA Transformation Programmes')
  addUrl('/assess', '0.7', 'monthly')
  addUrl('/step-1', '0.7', 'monthly')
  addUrl('/contact', '0.8', 'monthly')

  // Category: Retreats & Events
  addUrl('/retreat/mussoorie/26-jan', '0.9', 'weekly', '/marketing/hero.jpg', 'Zindagi Achhi Hai — Mussoorie Wellness Retreat')
  addUrl('/events', '0.8', 'weekly')
  for (const page of GUIDE_PAGES) {
    addUrl(page.path, '0.7', 'monthly')
  }
  for (const page of RETREAT_PAGES) {
    addUrl(retreatPath(page.slug), '0.85', 'monthly')
  }

  // Category: Academy Courses
  addUrl('/courses', '0.8', 'weekly')
  try {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
      select: { slug: true, title: true, thumbnailUrl: true },
    })
    for (const c of courses) {
      addUrl(`/courses/${c.slug}`, '0.75', 'weekly', c.thumbnailUrl, c.title)
    }
  } catch {
    for (const c of FALLBACK_COURSES) {
      addUrl(`/courses/${c.slug}`, '0.75', 'weekly', c.thumbnailUrl, c.title)
    }
  }

  // Category: Shop & Products (grouped by category)
  addUrl('/shop', '0.9', 'weekly')
  let products: { slug: string; title: string; category: string; imageUrl?: string | null }[] = []
  try {
    const dbProducts = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, title: true, category: true, images: true },
      orderBy: [{ category: 'asc' }, { title: 'asc' }],
    })
    products = dbProducts.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category || 'Crystals',
      imageUrl: Array.isArray(p.images) && p.images[0] ? String(p.images[0]) : null,
    }))
  } catch {
    products = DEMO_PRODUCTS.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      imageUrl: p.imageUrl,
    }))
  }

  const categories = Array.from(new Set(products.map((p) => p.category))).sort()
  for (const cat of categories) {
    addUrl(`/shop?category=${encodeURIComponent(cat)}`, '0.8', 'weekly')
  }
  for (const p of products) {
    addUrl(`/shop/${p.slug}`, '0.8', 'weekly', p.imageUrl, p.title)
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
