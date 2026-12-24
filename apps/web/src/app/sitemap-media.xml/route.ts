import { prisma } from '@aumveda/db'
import { BLOG_POSTS } from '@/lib/blog-posts'
import { DEMO_PRODUCTS } from '@/lib/product-service'
import { FALLBACK_COURSES } from '@/lib/lms-data'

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
  const urls: string[] = []

  // 1. Homepage: Marketing images + Story films
  const homeImages = [
    { loc: '/logo.png', title: 'AUMVEDA Logo' },
    { loc: '/marketing/hero.jpg', title: 'AUMVEDA Sanctuary Hero' },
    { loc: '/marketing/founders.jpg', title: 'Archana and Sejal Jain — Aumveda Founders' },
    { loc: '/marketing/meditation.jpg', title: 'Neuro-Vedic Meditation Practice' },
    { loc: '/marketing/ritual.jpg', title: 'Sacred Vedic Ritual' },
    { loc: '/marketing/herbs.jpg', title: 'Ayurvedic Herbs and Remedies' },
    { loc: '/story/beat5-ritual.jpg', title: 'Evening Ritual Sanctuary' },
  ]
  const storyVideos = [
    {
      loc: '/story/master-film.mp4',
      thumb: '/marketing/hero.jpg',
      title: 'AUMVEDA — Your Daily Dose of Healing',
      desc: 'Mother-daughter Neuro-Vedic healing journey combining Vedic wisdom and nervous-system science.',
    },
    {
      loc: '/story/beat0-arrival.mp4',
      thumb: '/marketing/hero.jpg',
      title: 'Arrival at the Sanctuary',
      desc: 'Opening chapter of the Aumveda visual story.',
    },
    {
      loc: '/story/beat1-threshold.mp4',
      thumb: '/marketing/founders.jpg',
      title: 'The Threshold',
      desc: 'Crossing into quiet stillness and nervous-system safety.',
    },
    {
      loc: '/story/beat2-hall.mp4',
      thumb: '/marketing/meditation.jpg',
      title: 'The Hall of Practice',
      desc: 'Where ancient Vedic ritual meets modern cognitive science.',
    },
    {
      loc: '/story/beat2b-pillars.mp4',
      thumb: '/marketing/meditation.jpg',
      title: 'Pillars of Alignment',
      desc: 'Foundational Neuro-Vedic pillars.',
    },
    {
      loc: '/story/beat3-lab.mp4',
      thumb: '/marketing/herbs.jpg',
      title: 'The Formulation Lab',
      desc: 'Evidence-informed botanical and vibrational preparation.',
    },
    {
      loc: '/story/beat4-product.mp4',
      thumb: '/marketing/ritual.jpg',
      title: 'Jaipur Energized Remedies',
      desc: 'Crystals and tools energized on the Jaipur Vedic altar.',
    },
    {
      loc: '/story/beat4b-copper.mp4',
      thumb: '/marketing/ritual.jpg',
      title: 'Sacred Copper & Ritual Craft',
      desc: 'Artisan craftsmanship for daily practice.',
    },
    {
      loc: '/story/beat6-sunrise.mp4',
      thumb: '/story/beat5-ritual.jpg',
      title: 'Brahma Muhurta Sunrise',
      desc: 'Morning sankalpa and renewal.',
    },
  ]

  urls.push(`  <url>
    <loc>${esc(BASE_URL)}/</loc>
${homeImages
  .map(
    (img) => `    <image:image>
      <image:loc>${esc(toAbsoluteUrl(img.loc))}</image:loc>
      <image:title>${esc(img.title)}</image:title>
    </image:image>`,
  )
  .join('\n')}
${storyVideos
  .map(
    (vid) => `    <video:video>
      <video:thumbnail_loc>${esc(toAbsoluteUrl(vid.thumb))}</video:thumbnail_loc>
      <video:title>${esc(vid.title)}</video:title>
      <video:description>${esc(vid.desc)}</video:description>
      <video:content_loc>${esc(toAbsoluteUrl(vid.loc))}</video:content_loc>
    </video:video>`,
  )
  .join('\n')}
  </url>`)

  // 2. Insights articles + images
  for (const post of BLOG_POSTS) {
    urls.push(`  <url>
    <loc>${esc(`${BASE_URL}/insights/${post.slug}`)}</loc>
    <image:image>
      <image:loc>${esc(toAbsoluteUrl(post.image))}</image:loc>
      <image:title>${esc(post.title)}</image:title>
    </image:image>
  </url>`)
  }

  // 3. Shop products + images
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, title: true, images: true },
    })
    for (const p of products) {
      const imgs = Array.isArray(p.images) ? p.images : []
      if (imgs.length === 0) continue
      urls.push(`  <url>
    <loc>${esc(`${BASE_URL}/shop/${p.slug}`)}</loc>
${imgs
  .map(
    (img) => `    <image:image>
      <image:loc>${esc(toAbsoluteUrl(String(img)))}</image:loc>
      <image:title>${esc(p.title)}</image:title>
    </image:image>`,
  )
  .join('\n')}
  </url>`)
    }
  } catch {
    for (const p of DEMO_PRODUCTS) {
      if (!p.imageUrl) continue
      urls.push(`  <url>
    <loc>${esc(`${BASE_URL}/shop/${p.slug}`)}</loc>
    <image:image>
      <image:loc>${esc(toAbsoluteUrl(p.imageUrl))}</image:loc>
      <image:title>${esc(p.title)}</image:title>
    </image:image>
  </url>`)
    }
  }

  // 4. Academy courses + thumbnails + trailer videos
  try {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
      select: { slug: true, title: true, description: true, thumbnailUrl: true, trailerYoutubeId: true },
    })
    for (const c of courses) {
      if (!c.thumbnailUrl && !c.trailerYoutubeId) continue
      urls.push(`  <url>
    <loc>${esc(`${BASE_URL}/courses/${c.slug}`)}</loc>
${
  c.thumbnailUrl
    ? `    <image:image>
      <image:loc>${esc(toAbsoluteUrl(c.thumbnailUrl))}</image:loc>
      <image:title>${esc(c.title)}</image:title>
    </image:image>`
    : ''
}
${
  c.trailerYoutubeId
    ? `    <video:video>
      <video:thumbnail_loc>${esc(
        c.thumbnailUrl
          ? toAbsoluteUrl(c.thumbnailUrl)
          : `https://img.youtube.com/vi/${c.trailerYoutubeId}/hqdefault.jpg`,
      )}</video:thumbnail_loc>
      <video:title>${esc(c.title)}</video:title>
      <video:description>${esc((c.description || c.title).slice(0, 200))}</video:description>
      <video:player_loc>https://www.youtube.com/embed/${esc(c.trailerYoutubeId)}</video:player_loc>
    </video:video>`
    : ''
}
  </url>`)
    }
  } catch {
    for (const c of FALLBACK_COURSES) {
      urls.push(`  <url>
    <loc>${esc(`${BASE_URL}/courses/${c.slug}`)}</loc>
${
  c.thumbnailUrl
    ? `    <image:image>
      <image:loc>${esc(toAbsoluteUrl(c.thumbnailUrl))}</image:loc>
      <image:title>${esc(c.title)}</image:title>
    </image:image>`
    : ''
}
${
  c.trailerYoutubeId
    ? `    <video:video>
      <video:thumbnail_loc>${esc(
        c.thumbnailUrl
          ? toAbsoluteUrl(c.thumbnailUrl)
          : `https://img.youtube.com/vi/${c.trailerYoutubeId}/hqdefault.jpg`,
      )}</video:thumbnail_loc>
      <video:title>${esc(c.title)}</video:title>
      <video:description>${esc(c.description.slice(0, 200))}</video:description>
      <video:player_loc>https://www.youtube.com/embed/${esc(c.trailerYoutubeId)}</video:player_loc>
    </video:video>`
    : ''
}
  </url>`)
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls.join('\n')}
</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
