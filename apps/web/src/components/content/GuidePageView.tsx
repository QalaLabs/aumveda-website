import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, BookOpen, Compass } from 'lucide-react'
import { BeginCtaBand, EditorialHero, EditorialPage, EditorialSection } from '@/components/marketing/EditorialShell'
import { AnswerBox, FaqList, JsonLd, Sections, slugifyHeading } from '@/components/content/ContentBlocks'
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

  const isTraining = page.path.startsWith('/training')
  const trainingPages = isTraining
    ? GUIDE_PAGES.filter((p) => p.path.startsWith('/training'))
    : []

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
            {page.sections.length > 0 && (
              <nav
                aria-label="On this page"
                className="rounded-2xl border border-stone bg-white/85 p-6"
              >
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-gold">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>On This Page</span>
                </div>
                <ul className="mt-4 space-y-1.5">
                  {page.sections.map((s) => (
                    <li key={s.heading}>
                      <a
                        href={`#${slugifyHeading(s.heading)}`}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-mute transition-colors hover:bg-parchment/70 hover:text-night"
                      >
                        <span className="line-clamp-1">{s.heading}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-mute/50" />
                      </a>
                    </li>
                  ))}
                  {page.faqs.length > 0 && (
                    <li>
                      <a
                        href="#questions"
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-mute transition-colors hover:bg-parchment/70 hover:text-night"
                      >
                        <span>Questions people ask</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-mute/50" />
                      </a>
                    </li>
                  )}
                </ul>
              </nav>
            )}

            {isTraining ? (
              <div className="rounded-2xl border border-gold/35 bg-night p-6 text-parchment shadow-lg">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-gold-soft">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Training Tracks</span>
                </div>
                <ul className="mt-4 space-y-1.5">
                  {trainingPages.map((tp) => {
                    const active = tp.path === page.path
                    return (
                      <li key={tp.path}>
                        <Link
                          href={tp.path}
                          className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                            active
                              ? 'border border-gold/40 bg-white/10 font-medium text-gold-soft'
                              : 'text-[hsl(var(--av-parchment)/0.75)] hover:bg-white/5 hover:text-parchment'
                          }`}
                        >
                          <span>{tp.title}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                <Link
                  href="/contact?service=training"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:bg-gold-soft"
                >
                  <span>Join Interest List</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-gold/35 bg-night p-6 text-parchment shadow-lg">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-gold-soft">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Continue Exploring</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--av-parchment)/0.75)]">
                  Begin with the 8-step portal to map your nervous system and pattern, or explore 1:1 sessions and retreats.
                </p>
                <div className="mt-5 space-y-2.5">
                  <Link
                    href="/step-1"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ink transition-colors hover:bg-gold-soft"
                  >
                    <span>Begin Your Journey</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[hsl(var(--av-parchment)/0.2)] px-5 py-2.5 text-xs font-medium text-parchment transition-colors hover:border-gold/60"
                  >
                    <span>Explore 1:1 Services</span>
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      </EditorialSection>
      <BeginCtaBand />
    </EditorialPage>
  )
}
