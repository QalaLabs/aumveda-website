import { notFound } from 'next/navigation'
import { BeginCtaBand, EditorialHero, EditorialPage, EditorialSection } from '@/components/marketing/EditorialShell'
import { AnswerBox, FaqList, JsonLd, Sections } from '@/components/content/ContentBlocks'
import { GUIDE_PAGES } from '@/lib/content/pages'
import { ORGANIZATION, absoluteUrl, breadcrumbSchema, faqSchema } from '@/lib/content/seo'

export const findGuidePage = (path: string) => GUIDE_PAGES.find((p) => p.path === path)

export function guideMetadata(path: string) {
  const page = findGuidePage(path)
  if (!page) return {}
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: page.path },
    openGraph: {
      title: `${page.metaTitle} | AUMVEDA`,
      description: page.metaDescription,
      url: page.path,
    },
  }
}

export default function GuidePageView({ path }: { path: string }) {
  const page = findGuidePage(path)
  if (!page) notFound()

  const trail: [string, string][] = [['Home', '/']]
  if (page.path.startsWith('/training/')) trail.push(['Learn With Us', '/training'])
  trail.push([page.title, page.path])

  return (
    <EditorialPage>
      <JsonLd
        graph={[
          {
            '@type': 'WebPage',
            name: page.h1,
            description: page.metaDescription,
            url: absoluteUrl(page.path),
            publisher: ORGANIZATION,
          },
          faqSchema(page.faqs),
          breadcrumbSchema(trail),
        ]}
      />
      <EditorialHero eyebrow={page.title} title={page.h1} lede={page.lede} />
      <EditorialSection>
        <div className="max-w-3xl space-y-8">
          <AnswerBox answer={page.answer} />
          <Sections sections={page.sections} />
          <FaqList faqs={page.faqs} />
        </div>
      </EditorialSection>
      <BeginCtaBand />
    </EditorialPage>
  )
}
