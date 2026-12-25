import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Compass, ShoppingBag, Sparkles, Sun, UserCheck } from 'lucide-react'
import { prisma } from '@aumveda/db'
import { DEMO_PRODUCTS } from '@/lib/product-service'
import {
  getServicesByCategory,
  getServicesByHealer,
  HEALERS,
  SERVICE_CATEGORIES,
} from '@/lib/services-catalog'
import {
  BeginCtaBand,
  EditorialHero,
  EditorialPage,
  EditorialSection,
} from '@/components/marketing/EditorialShell'

export const metadata: Metadata = {
  title: 'Category Sitemap — Products, Services, Healers & Retreats | AUMVEDA',
  description:
    'Browse all Aumveda products by category, Neuro-Vedic service categories and individual services, per-healer XML sitemaps, and sacred retreats.',
  alternates: {
    canonical: '/sitemap/categories',
  },
}

export const dynamic = 'force-dynamic'

const RETREATS_CATALOG = [
  {
    title: 'Zindagi Achhi Hai — Mussoorie Wellness Retreat',
    meta: '4 Days · 23–26 January 2027 · Guided Self-Discovery, Yoga & Sound Healing',
    href: '/retreat/mussoorie/26-jan',
  },
  {
    title: 'C-Suite Sanctuary: Himalayan Peak',
    meta: 'Ananda, Himalayas · Executive Nervous System & Vedic Immersion',
    href: '/events',
  },
  {
    title: 'The Emotional Reset: Coastal Stillness',
    meta: 'Gokarna, India · Solfeggio Sound Therapy & Heart-Center CBT',
    href: '/events',
  },
  {
    title: 'Corporate Wellness & Sacred Calendar Circles',
    meta: 'Bespoke organizational immersions & full-moon gatherings',
    href: '/events',
  },
]

export default async function CategorySitemapPage() {
  let products: { slug: string; title: string; category: string; priceInr: number }[] = []

  try {
    const dbProducts = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, title: true, category: true, priceCents: true },
      orderBy: [{ category: 'asc' }, { title: 'asc' }],
    })
    products = dbProducts.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category || 'Crystals',
      priceInr: Math.round((p.priceCents || 0) / 100),
    }))
  } catch {
    products = DEMO_PRODUCTS.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      priceInr: p.priceInr,
    }))
  }

  const productsByCategory = products.reduce<Record<string, typeof products>>((acc, item) => {
    const key = item.category || 'Crystals'
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {})

  const sortedCategories = Object.keys(productsByCategory).sort()

  return (
    <EditorialPage>
      <EditorialHero
        eyebrow="Category-Wise Sitemap"
        title="Products, Services, Healers & Retreats"
        lede="Every product category, service category, individual service page, per-healer sitemap, and sacred retreat in one structured map."
      />

      <EditorialSection>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-6">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/sitemap"
              className="inline-flex items-center gap-2 rounded-full border border-stone bg-white/80 px-4 py-2 text-xs font-medium text-night hover:border-gold/60 transition-colors"
            >
              Website Sitemap
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full bg-night px-4 py-2 text-xs font-medium text-parchment">
              Category Sitemap
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-mute">
            <Link href="/sitemap.xml" className="hover:text-night underline-offset-4 hover:underline">
              sitemap.xml
            </Link>
            <Link
              href="/sitemap-categories.xml"
              className="hover:text-night underline-offset-4 hover:underline"
            >
              sitemap-categories.xml
            </Link>
            <Link
              href="/sitemap-media.xml"
              className="hover:text-night underline-offset-4 hover:underline"
            >
              sitemap-media.xml
            </Link>
          </div>
        </div>

        <div className="space-y-16">
          {/* 1. Products by Category */}
          <section>
            <div className="flex items-center gap-2.5 mb-6">
              <ShoppingBag className="h-5 w-5 text-gold" />
              <h2 className="av-title text-night">Apothecary Products by Category</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {sortedCategories.map((category) => (
                <div
                  key={category}
                  className="rounded-2xl border border-stone bg-white/80 p-6"
                >
                  <div className="flex items-center justify-between border-b border-stone/70 pb-3">
                    <h3 className="font-serif text-lg text-night">{category}</h3>
                    <Link
                      href={`/shop?category=${encodeURIComponent(category)}`}
                      className="text-xs font-medium text-gold hover:underline"
                    >
                      View all ({productsByCategory[category].length})
                    </Link>
                  </div>
                  <ul className="mt-4 divide-y divide-stone/50">
                    {productsByCategory[category].map((p) => (
                      <li key={p.slug} className="py-2.5 first:pt-0 last:pb-0">
                        <Link
                          href={`/shop/${p.slug}`}
                          className="group flex items-center justify-between gap-4"
                        >
                          <span className="text-sm font-medium text-night group-hover:text-gold transition-colors">
                            {p.title}
                          </span>
                          <span className="inline-flex items-center gap-2 shrink-0 text-xs text-mute">
                            {p.priceInr > 0 && `₹${p.priceInr.toLocaleString('en-IN')}`}
                            <ArrowRight className="h-3.5 w-3.5 group-hover:text-gold transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Services by Category (with dedicated category & service URLs) */}
          <section className="border-t border-stone pt-12">
            <div className="flex items-center gap-2.5 mb-6">
              <Sparkles className="h-5 w-5 text-gold" />
              <h2 className="av-title text-night">Services by Category</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {SERVICE_CATEGORIES.map((cat) => {
                const items = getServicesByCategory(cat.slug)
                return (
                  <div
                    key={cat.slug}
                    className="rounded-2xl border border-stone bg-white/80 p-6"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-gold">
                      {cat.healerName}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2 border-b border-stone/70 pb-3">
                      <Link
                        href={`/services/${cat.slug}`}
                        className="font-serif text-lg text-night hover:text-gold transition-colors"
                      >
                        {cat.name}
                      </Link>
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {items.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={`/services/${item.slug}`}
                            className="group flex items-center justify-between gap-2 text-sm text-night hover:text-gold transition-colors"
                          >
                            <span>{item.title}</span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-mute group-hover:text-gold" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </section>

          {/* 3. Healer-Attached Service Sitemaps */}
          <section className="border-t border-stone pt-12">
            <div className="flex items-center gap-2.5 mb-6">
              <UserCheck className="h-5 w-5 text-gold" />
              <h2 className="av-title text-night">Healer Service Sitemaps</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {HEALERS.map((healer) => {
                const healerServices = getServicesByHealer(healer.slug)
                return (
                  <div
                    key={healer.slug}
                    className="flex flex-col justify-between rounded-2xl border border-stone bg-white/85 p-6"
                  >
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-gold">
                        {healer.role}
                      </p>
                      <h3 className="mt-1 font-serif text-lg text-night">{healer.name}</h3>
                      <p className="mt-1 text-xs text-mute">{healer.specialty}</p>
                      <ul className="mt-4 space-y-2 border-t border-stone/60 pt-4">
                        {healerServices.map((svc) => (
                          <li key={svc.slug}>
                            <Link
                              href={`/services/${svc.slug}`}
                              className="group flex items-center justify-between gap-2 text-xs font-medium text-night hover:text-gold transition-colors"
                            >
                              <span>{svc.title}</span>
                              <ArrowRight className="h-3 w-3 shrink-0 text-mute group-hover:text-gold" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 border-t border-stone/60 pt-3">
                      <Link
                        href={healer.sitemapPath}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:underline"
                      >
                        XML Sitemap: {healer.sitemapPath}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* 4. Retreats & Immersions */}
          <section className="border-t border-stone pt-12">
            <div className="flex items-center gap-2.5 mb-6">
              <Sun className="h-5 w-5 text-gold" />
              <h2 className="av-title text-night">Sacred Retreats & Immersions</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {RETREATS_CATALOG.map((retreat) => (
                <Link
                  key={retreat.title}
                  href={retreat.href}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-stone bg-white/80 p-6 transition-all hover:border-gold/60 hover:shadow-sm"
                >
                  <div>
                    <h3 className="font-serif text-lg text-night group-hover:text-gold transition-colors">
                      {retreat.title}
                    </h3>
                    <p className="mt-1 text-xs text-mute">{retreat.meta}</p>
                  </div>
                  <Compass className="h-4 w-4 shrink-0 text-mute group-hover:text-gold" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </EditorialSection>

      <BeginCtaBand />
    </EditorialPage>
  )
}
