import Link from 'next/link'
import { ArrowRight, Calendar, Compass } from 'lucide-react'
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
      <EditorialHero
        eyebrow={page.slug === 'hub' ? 'Retreats' : `Retreats · ${page.title}`}
        title={page.h1}
        lede={page.lede}
      />
      <EditorialSection>
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-mute">
          {trail.map(([label, href], idx) => (
            <span key={href} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">/</span>}
              {idx === trail.length - 1 ? (
                <span className="font-medium text-night">{label}</span>
              ) : (
                <Link href={href} className="transition-colors hover:text-night">
                  {label}
                </Link>
              )}
            </span>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-10 lg:col-span-8">
            <AnswerBox answer={page.answer} />
            <Sections sections={page.sections} />
            <FaqList faqs={page.faqs} />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <div className="rounded-2xl border border-gold/35 bg-night p-6 text-parchment shadow-lg">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-gold-soft">
                <Calendar className="h-3 w-3" />
                <span>Next Open Retreat</span>
              </div>
              <h2 className="mt-4 font-serif text-xl text-parchment">
                Zindagi Achhi Hai — Mussoorie
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--av-parchment)/0.75)]">
                23 to 26 January 2027 · Three nights and four days of breathwork, sound healing, reflection, and quiet mountain time.
              </p>
              <Link
                href="/retreat/mussoorie/26-jan"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:bg-gold-soft"
              >
                <span>View Mussoorie Retreat</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <nav
              aria-label="Retreat formats"
              className="rounded-2xl border border-stone bg-white/85 p-6"
            >
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-gold">
                <Compass className="h-3.5 w-3.5" />
                <span>Retreat Formats</span>
              </div>
              <ul className="mt-4 space-y-1.5">
                {RETREAT_PAGES.map((p) => {
                  const isActive = p.slug === page.slug
                  return (
                    <li key={p.slug}>
                      <Link
                        href={retreatPath(p.slug)}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                          isActive
                            ? 'border border-gold/40 bg-parchment font-medium text-night'
                            : 'text-mute hover:bg-parchment/60 hover:text-night'
                        }`}
                      >
                        <span>{p.slug === 'hub' ? 'All Retreats Overview' : p.title}</span>
                        <ArrowRight
                          className={`h-3.5 w-3.5 ${
                            isActive ? 'text-gold' : 'text-mute/50'
                          }`}
                        />
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-5 border-t border-stone/70 pt-5">
                <Link
                  href="/contact?service=retreat"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-stone bg-parchment/60 px-5 py-2.5 text-xs font-medium text-night transition-colors hover:border-gold/60"
                >
                  Enquire for Your Group
                </Link>
              </div>
            </nav>
          </aside>
        </div>
      </EditorialSection>
      <BeginCtaBand />
    </EditorialPage>
  )
}
