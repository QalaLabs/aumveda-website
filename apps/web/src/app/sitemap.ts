import { MetadataRoute } from 'next'
import { prisma } from '@aumveda/db'
import { BLOG_POSTS } from '@/lib/blog-posts'
import { DEMO_PRODUCTS } from '@/lib/product-service'
import { FALLBACK_COURSES } from '@/lib/lms-data'
import { SERVICE_CATEGORIES, SERVICES_ITEMS } from '@/lib/services-catalog'
import { GUIDE_PAGES } from '@/lib/content/pages'

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://aumveda.co'

const PUBLIC_ROUTES: {
  path: string
  changeFrequency: MetadataRoute.Sitemap['0']['changeFrequency']
  priority: number
}[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/archana', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/sejal', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/visionaries', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/services', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/programs', changeFrequency: 'monthly', priority: 0.8 },
  ...GUIDE_PAGES.map((p) => ({
    path: p.path,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  })),
  { path: '/retreats', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/retreats/open-group', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/retreats/family', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/retreats/corporate', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/retreats/partner', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/retreats/birthday-and-friends', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/retreats/weekend-reset', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/retreat/mussoorie/26-jan', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/events', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/courses', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/shop', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/insights', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/reels', changeFrequency: 'daily', priority: 0.7 },
  { path: '/assess', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/tools', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/tools/kundli-checker', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/tools/kundli', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/vastu-checker', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/tools/nervous-system-check', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/tools/chakra-crystal-finder', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/tools/sound-healing', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/tools/numerology', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/tools/tarot', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/tools/mbti', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/tools/answer-book', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/sitemap', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/sitemap/categories', changeFrequency: 'weekly', priority: 0.5 },
  { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms-of-service', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/refund-policy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/shipping-policy', changeFrequency: 'yearly', priority: 0.3 },
]

const PUBLIC_STEP_ROUTES = [
  {
    path: '/step-1',
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = [...PUBLIC_ROUTES, ...PUBLIC_STEP_ROUTES].map(
    (route) => ({
      url: `${BASE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }),
  )

  const insightEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${BASE_URL}/insights/${post.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.65,
  }))

  let productEntries: MetadataRoute.Sitemap = []
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    })
    productEntries = products.map((p) => ({
      url: `${BASE_URL}/shop/${p.slug}`,
      lastModified: p.updatedAt ?? now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }))
  } catch {
    productEntries = DEMO_PRODUCTS.map((p) => ({
      url: `${BASE_URL}/shop/${p.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }))
  }

  let courseEntries: MetadataRoute.Sitemap = []
  try {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    })
    courseEntries = courses.map((c) => ({
      url: `${BASE_URL}/courses/${c.slug}`,
      lastModified: c.updatedAt ?? now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }))
  } catch {
    courseEntries = FALLBACK_COURSES.map((c) => ({
      url: `${BASE_URL}/courses/${c.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }))
  }

  const serviceEntries: MetadataRoute.Sitemap = [
    ...SERVICE_CATEGORIES.map((c) => ({
      url: `${BASE_URL}/services/${c.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...SERVICES_ITEMS.map((s) => ({
      url: `${BASE_URL}/services/${s.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
  ]

  return [...staticEntries, ...serviceEntries, ...insightEntries, ...productEntries, ...courseEntries]
}
