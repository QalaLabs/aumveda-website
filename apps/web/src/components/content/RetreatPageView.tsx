import Link from 'next/link'
import { BeginCtaBand, EditorialHero, EditorialPage, EditorialSection } from '@/components/marketing/EditorialShell'
import { AnswerBox, FaqList, JsonLd, Sections } from '@/components/content/ContentBlocks'
import { RETREAT_PAGES, retreatPath, type RetreatPageContent } from '@/lib/content/retreats'
import { ORGANIZATION, absoluteUrl, breadcrumbSchema, faqSchema } from '@/lib/content/seo'

export function retreatMetadata(page: RetreatPageContent) {
  const url = retreatPath(page.slug)
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: url },
    openGraph: { title: `${page.metaTitle} | AUMVEDA`, description: page.metaDescription, url },
  }
}

export default function RetreatPageView({ page }: { page: RetreatPageContent }) {
  const path = retreatPath(page.slug)
  const trail: [string, string][] = [['Home', '/'], ['Retreats', '/retreats']]
  if (page.slug !== 'hub') trail.push([page.title, path])

  return (
    <EditorialPage>
      <JsonLd
        graph={[
          {
            '@type': 'Service',
            name: page.title,
            description: page.metaDescription,
            url: absoluteUrl(path),
            provider: ORGANIZATION,
            areaServed: 'IN',
          },
          faqSchema(page.faqs),
          breadcrumbSchema(trail),
        ]}
      />
      <EditorialHero eyebrow="Retreats" title={page.h1} lede={page.lede} />
      <EditorialSection>
        <div className="max-w-3xl space-y-8">
          <AnswerBox answer={page.answer} />
          <Sections sections={page.sections} />
          <FaqList faqs={page.faqs} />
          <nav aria-label="Retreats" className="flex flex-wrap gap-4 text-sm font-medium">
            <Link href="/retreat/mussoorie/26-jan" className="text-gold underline">
              Mussoorie, 23–26 January 2027
            </Link>
            {RETREAT_PAGES.filter((p) => p.slug !== page.slug).map((p) => (
              <Link key={p.slug} href={retreatPath(p.slug)} className="text-gold underline">
                {p.title}
              </Link>
            ))}
            <Link href="/contact?service=retreat" className="text-gold underline">
              Enquire
            </Link>
          </nav>
        </div>
      </EditorialSection>
      <BeginCtaBand />
    </EditorialPage>
  )
}
