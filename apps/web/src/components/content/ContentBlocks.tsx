import Link from 'next/link'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import type { ContentSection, Faq } from '@/lib/content/types'
import FaqAccordion from './FaqAccordion'

export function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function JsonLd({ graph }: { graph: object[] }) {
  const data = { '@context': 'https://schema.org', '@graph': graph }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export function AnswerBox({ answer }: { answer: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-white/95 p-6 shadow-xs md:p-8">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-gold">
        <Sparkles className="h-3.5 w-3.5" />
        <span>Short answer</span>
      </div>
      <p className="mt-3 font-serif text-lg leading-[1.65] text-night md:text-[19px]">
        {answer}
      </p>
    </div>
  )
}

interface LinkCardItem {
  href: string
  title: string
  description: string
}

/**
 * If an HTML block is a pure `<ul>` whose every `<li>` begins with `<a href="...">Title</a>`,
 * extract structured items so we can render tactile editorial cards instead of raw bullet links.
 */
function extractLinkCards(html: string): LinkCardItem[] | null {
  const trimmed = html.trim()
  if (!trimmed.startsWith('<ul>') || !trimmed.endsWith('</ul>')) return null

  const liMatches = [...trimmed.matchAll(/<li>([\s\S]*?)<\/li>/g)]
  if (liMatches.length < 2) return null

  const cards: LinkCardItem[] = []
  for (const match of liMatches) {
    const inner = match[1].trim()
    const anchorMatch = inner.match(/^<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>([\s\S]*)$/)
    if (!anchorMatch) return null
    const href = anchorMatch[1]
    const title = anchorMatch[2].replace(/<[^>]+>/g, '').trim()
    const rest = anchorMatch[3]
      .replace(/^[\s:–—,-]+/, '')
      .replace(/<[^>]+>/g, '')
      .trim()
    cards.push({ href, title, description: rest })
  }

  return cards
}

/**
 * If an HTML block is a pure `<ul>` of plain text / inline-link items, extract each `<li>` HTML
 * so we can render them with custom editorial markers instead of browser default bullets.
 */
function extractPlainList(html: string): string[] | null {
  const trimmed = html.trim()
  if (!trimmed.startsWith('<ul>') || !trimmed.endsWith('</ul>')) return null
  const liMatches = [...trimmed.matchAll(/<li>([\s\S]*?)<\/li>/g)]
  if (liMatches.length === 0) return null
  return liMatches.map((m) => m[1].trim())
}

export function Sections({ sections }: { sections: ContentSection[] }) {
  return (
    <div className="space-y-10">
      {sections.map((s) => {
        const id = slugifyHeading(s.heading)
        const linkCards = extractLinkCards(s.html)
        const plainList = linkCards ? null : extractPlainList(s.html)

        return (
          <section key={s.heading} id={id} className="scroll-mt-28">
            <h2 className="font-serif text-2xl tracking-tight text-night md:text-[28px]">
              {s.heading}
            </h2>

            {linkCards ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {linkCards.map((card) => (
                  <Link
                    key={card.href + card.title}
                    href={card.href}
                    className="group flex flex-col justify-between rounded-2xl border border-stone bg-white/85 p-5 transition-all duration-200 hover:border-gold/60 hover:bg-white hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-serif text-lg text-night transition-colors group-hover:text-gold">
                          {card.title}
                        </h3>
                        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-gold/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold" />
                      </div>
                      {card.description && (
                        <p className="mt-2 text-sm leading-relaxed text-mute">
                          {card.description}
                        </p>
                      )}
                    </div>
                    <span className="mt-4 inline-flex items-center text-[11px] uppercase tracking-[0.2em] text-gold">
                      Explore
                    </span>
                  </Link>
                ))}
              </div>
            ) : plainList ? (
              <ul className="mt-4 space-y-3 rounded-2xl border border-stone bg-white/80 p-6">
                {plainList.map((itemHtml, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-mute">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span
                      className="[&_a]:font-medium [&_a]:text-night [&_a]:underline [&_a]:decoration-gold/60 [&_a]:underline-offset-4 hover:[&_a]:text-gold"
                      dangerouslySetInnerHTML={{ __html: itemHtml }}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div
                className="mt-4 space-y-3 rounded-2xl border border-stone bg-white/80 p-6 text-sm leading-relaxed text-mute [&_a]:font-medium [&_a]:text-night [&_a]:underline [&_a]:decoration-gold/60 [&_a]:underline-offset-4 hover:[&_a]:text-gold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: s.html }}
              />
            )}
          </section>
        )
      })}
    </div>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null
  return (
    <section id="questions" className="scroll-mt-28">
      <h2 className="font-serif text-2xl tracking-tight text-night md:text-[28px]">
        Questions people ask
      </h2>
      <FaqAccordion faqs={faqs} />
    </section>
  )
}
