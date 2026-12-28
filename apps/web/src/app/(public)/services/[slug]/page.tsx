import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles, UserCheck } from 'lucide-react'
import {
  BeginCtaBand,
  EditorialHero,
  EditorialPage,
  EditorialSection,
} from '@/components/marketing/EditorialShell'
import {
  getHealerBySlug,
  getServiceBySlug,
  getServiceCategoryBySlug,
  getServicesByCategory,
  SERVICE_CATEGORIES,
  SERVICES_ITEMS,
} from '@/lib/services-catalog'
import { AnswerBox, FaqList, JsonLd, Sections } from '@/components/content/ContentBlocks'
import ServiceInquiryForm from '@/components/services/ServiceInquiryForm'
import { ORGANIZATION, absoluteUrl, breadcrumbSchema, faqSchema } from '@/lib/content/seo'

interface Props {
  params: { slug: string }
}

export function generateStaticParams() {
  return [
    ...SERVICE_CATEGORIES.map((c) => ({ slug: c.slug })),
    ...SERVICES_ITEMS.map((s) => ({ slug: s.slug })),
  ]
}

export function generateMetadata({ params }: Props): Metadata {
  const category = getServiceCategoryBySlug(params.slug)
  if (category) {
    return {
      title: `${category.name} Services`,
      description: category.description,
      alternates: { canonical: `/services/${category.slug}` },
      openGraph: {
        title: `${category.name} | AUMVEDA`,
        description: category.description,
      },
    }
  }

  const service = getServiceBySlug(params.slug)
  if (service) {
    return {
      title: service.metaTitle,
      description: service.metaDescription,
      alternates: { canonical: `/services/${service.slug}` },
      openGraph: {
        title: `${service.metaTitle} | AUMVEDA`,
        description: service.metaDescription,
        url: `/services/${service.slug}`,
      },
    }
  }

  return {}
}

export default function ServiceOrCategoryPage({ params }: Props) {
  const category = getServiceCategoryBySlug(params.slug)

  if (category) {
    const items = getServicesByCategory(category.slug)
    const healer = getHealerBySlug(category.healerSlug)

    return (
      <EditorialPage>
        <JsonLd
          graph={[
            {
              '@type': 'CollectionPage',
              name: `${category.name} Services`,
              description: category.description,
              url: absoluteUrl(`/services/${category.slug}`),
              publisher: ORGANIZATION,
            },
            breadcrumbSchema([
              ['Home', '/'],
              ['Services', '/services'],
              [category.name, `/services/${category.slug}`],
            ]),
          ]}
        />
        <EditorialHero
          eyebrow={`Service Category · ${category.healerName}`}
          title={category.name}
          lede={category.description}
        />

        <EditorialSection>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-mute">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 font-medium text-mute transition-colors hover:text-night"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Services
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-night">{category.name}</span>
              <span className="rounded-full border border-stone bg-white/80 px-2.5 py-0.5 text-[11px] text-mute">
                {items.length} {items.length === 1 ? 'session' : 'sessions'}
              </span>
            </div>
            {healer && (
              <Link
                href={healer.sitemapPath}
                className="text-xs font-medium text-gold hover:underline"
              >
                {healer.name} Service Sitemap (XML)
              </Link>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {items.map((item) => (
              <Link
                key={item.slug}
                href={`/services/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-stone bg-white/85 p-6 transition-all duration-200 hover:border-gold/60 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-gold">
                      {item.shortDesc}
                    </span>
                    <div className="flex items-center gap-2.5">
                      {item.duration && (
                        <span className="inline-flex items-center gap-1 text-xs text-mute">
                          <Clock className="h-3 w-3 text-gold" />
                          {item.duration}
                        </span>
                      )}
                      {item.priceInr && (
                        <span className="font-mono text-xs font-medium text-night tabular-nums">
                          ₹{item.priceInr.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>
                  <h2 className="mt-3 font-serif text-xl text-night transition-colors group-hover:text-gold">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{item.whatItIs}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-stone/60 pt-4 text-xs">
                  <span className="text-mute">With {item.healerName}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-night transition-colors group-hover:text-gold">
                    Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-12 border-t border-stone pt-8">
            <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
              Other Service Categories
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {SERVICE_CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
                <Link
                  key={c.slug}
                  href={`/services/${c.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-white/80 px-4 py-2 text-xs font-medium text-night transition-colors hover:border-gold/60 hover:bg-white"
                >
                  <span>{c.name}</span>
                  <ArrowRight className="h-3 w-3 text-gold" />
                </Link>
              ))}
            </div>
          </div>
        </EditorialSection>

        <BeginCtaBand />
      </EditorialPage>
    )
  }

  const service = getServiceBySlug(params.slug)
  if (!service) notFound()

  const related = getServicesByCategory(service.categorySlug).filter(
    (s) => s.slug !== service.slug,
  )
  const healer = getHealerBySlug(service.healerSlug)

  return (
    <EditorialPage>
      <EditorialHero
        eyebrow={`${service.categoryName} · ${service.healerName}`}
        title={service.h1}
        lede={service.whatItIs}
      />
      <JsonLd
        graph={[
          {
            '@type': 'Service',
            name: service.title,
            description: service.metaDescription,
            url: absoluteUrl(`/services/${service.slug}`),
            provider: ORGANIZATION,
            areaServed: 'IN',
            ...(service.priceInr
              ? { offers: { '@type': 'Offer', price: service.priceInr, priceCurrency: 'INR' } }
              : {}),
          },
          faqSchema(service.faqs),
          breadcrumbSchema([
            ['Home', '/'],
            ['Services', '/services'],
            [service.categoryName, `/services/${service.categorySlug}`],
            [service.title, `/services/${service.slug}`],
          ]),
        ]}
      />

      <EditorialSection>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-mute">
            <Link href="/services" className="hover:text-night">
              Services
            </Link>
            <span>/</span>
            <Link href={`/services/${service.categorySlug}`} className="hover:text-night">
              {service.categoryName}
            </Link>
          </div>
          {healer && (
            <Link
              href={healer.sitemapPath}
              className="text-xs font-medium text-gold hover:underline"
            >
              {healer.name} Service Sitemap (XML)
            </Link>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <AnswerBox answer={service.answer} />
            <div className="rounded-2xl border border-stone bg-white/85 p-6">
              <h2 className="font-serif text-lg text-night">Who It Is For</h2>
              <p className="mt-2 text-sm leading-relaxed text-mute">{service.whoItIsFor}</p>
            </div>
            <div className="rounded-2xl border border-stone bg-white/85 p-6">
              <h2 className="font-serif text-lg text-night">What You Can Expect</h2>
              <p className="mt-2 flex items-start gap-2.5 text-sm leading-relaxed text-mute">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{service.outcome}</span>
              </p>
            </div>
            <Sections sections={service.sections} />
            <FaqList faqs={service.faqs} />
            <ServiceInquiryForm
              serviceSlug={service.slug}
              serviceTitle={service.title}
              categorySlug={service.categorySlug}
              healerName={service.healerName}
              priceInr={service.priceInr}
            />
          </div>

          <aside className="rounded-2xl border border-stone bg-white/90 p-6 self-start space-y-5">
            <div className="flex items-center gap-3 border-b border-stone/70 pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold/10 text-gold">
                <UserCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-gold">With</p>
                <p className="font-serif text-base text-night">{service.healerName}</p>
              </div>
            </div>

            {service.duration && (
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 text-mute">
                  <Clock className="h-4 w-4 text-gold" /> Duration
                </span>
                <span className="font-medium text-night">{service.duration}</span>
              </div>
            )}

            {!service.priceInr && (
              <p className="text-sm text-mute">
                <Link href="/contact" className="text-gold underline">
                  Ask for the current fee
                </Link>
              </p>
            )}

            {service.priceInr && (
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 text-mute">
                  <Sparkles className="h-4 w-4 text-gold" /> Investment
                </span>
                <span className="font-serif text-lg text-night">
                  ₹{service.priceInr.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              <Link
                href={service.priceInr ? '/services' : '/contact'}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-night px-5 py-3 text-xs font-medium text-parchment hover:bg-night/90 transition-colors"
              >
                Book with {service.healerName}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/step-1"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-stone px-5 py-2.5 text-xs font-medium text-night hover:border-gold/60 transition-colors"
              >
                Begin 8-Step Portal
              </Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <div className="mt-14 border-t border-stone pt-10">
            <h2 className="font-serif text-xl text-night">
              More in {service.categoryName}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/services/${rel.slug}`}
                  className="group rounded-xl border border-stone bg-white/75 p-4 hover:border-gold/60 transition-colors"
                >
                  <p className="text-[11px] uppercase tracking-wider text-gold">{rel.shortDesc}</p>
                  <p className="mt-1 font-serif text-base text-night group-hover:text-gold transition-colors">
                    {rel.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </EditorialSection>

      <BeginCtaBand />
    </EditorialPage>
  )
}
