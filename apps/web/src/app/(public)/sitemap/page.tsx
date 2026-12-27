import type { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@aumveda/db'
import { BLOG_POSTS } from '@/lib/blog-posts'
import { DEMO_PRODUCTS } from '@/lib/product-service'
import { FALLBACK_COURSES } from '@/lib/lms-data'
import {
  BeginCtaBand,
  EditorialHero,
  EditorialPage,
  EditorialSection,
} from '@/components/marketing/EditorialShell'
import SitemapExplorer from '@/components/marketing/SitemapExplorer'

export const metadata: Metadata = {
  title: 'Sitemap & Client Sanctuary Guide',
  description:
    'Complete directory of Aumveda public pages, Mystic tools, Academy courses, and a feature-highlighted preview of the Client Sanctuary Portal.',
  alternates: { canonical: '/sitemap' },
}

export const dynamic = 'force-dynamic'

export default async function SitemapPage() {
  let isLoggedIn = false
  try {
    const session = await getServerSession(authOptions)
    isLoggedIn = Boolean(session?.user?.id)
  } catch {
    isLoggedIn = false
  }

  let productCount = DEMO_PRODUCTS.length
  let courseCount = FALLBACK_COURSES.length
  try {
    const [dbProducts, dbCourses] = await Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.course.count({ where: { isPublished: true } }),
    ])
    if (dbProducts > 0) productCount = dbProducts
    if (dbCourses > 0) courseCount = dbCourses
  } catch {
    // Fall back to static counts when DB is unavailable
  }

  return (
    <EditorialPage>
      <EditorialHero
        eyebrow="Navigation & Sanctuary Preview"
        title="The Complete Aumveda Map"
        lede="Explore every public experience, diagnostic tool, and a guided preview of what awaits inside the Client Sanctuary."
      />
      <EditorialSection>
        <SitemapExplorer
          initialLoggedIn={isLoggedIn}
          counts={{
            courses: courseCount,
            products: productCount,
            insights: BLOG_POSTS.length,
          }}
        />
      </EditorialSection>
      <BeginCtaBand />
    </EditorialPage>
  )
}
