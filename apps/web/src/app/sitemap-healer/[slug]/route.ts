import {
  getHealerBySlug,
  getServicesByHealer,
  HEALERS,
  SERVICE_CATEGORIES,
  type HealerSlug,
} from '@/lib/services-catalog'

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

export function generateStaticParams() {
  return HEALERS.map((h) => ({ slug: `${h.slug}.xml` }))
}

export async function GET(
  _req: Request,
  context: { params: { slug: string } },
) {
  const rawSlug = context.params.slug || ''
  const healerSlug = rawSlug.replace(/\.xml$/i, '') as HealerSlug
  const healer = getHealerBySlug(healerSlug)

  if (!healer) {
    return new Response('Healer sitemap not found', { status: 404 })
  }

  const now = new Date().toISOString()
  const services = getServicesByHealer(healer.slug)
  const categories = SERVICE_CATEGORIES.filter((c) => c.healerSlug === healer.slug)

  const paths = [
    { path: '/visionaries', priority: '0.8' },
    { path: '/services', priority: '0.8' },
    ...categories.map((c) => ({ path: `/services/${c.slug}`, priority: '0.85' })),
    ...services.map((s) => ({ path: `/services/${s.slug}`, priority: '0.85' })),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (entry) => `  <url>
    <loc>${esc(`${BASE_URL}${entry.path}`)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
