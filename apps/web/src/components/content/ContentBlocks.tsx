import type { ContentSection, Faq } from '@/lib/content/types'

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
    <div className="rounded-2xl border border-gold/40 bg-white/90 p-6">
      <p className="text-[11px] uppercase tracking-[0.24em] text-gold">Short answer</p>
      <p className="mt-3 text-base leading-relaxed text-night">{answer}</p>
    </div>
  )
}

export function Sections({ sections }: { sections: ContentSection[] }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.heading}>
          <h2 className="font-serif text-2xl text-night">{s.heading}</h2>
          <div
            className="mt-3 space-y-3 text-sm leading-relaxed text-mute [&_a]:text-gold [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5"
            dangerouslySetInnerHTML={{ __html: s.html }}
          />
        </section>
      ))}
    </>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <section>
      <h2 className="font-serif text-2xl text-night">Questions people ask</h2>
      <div className="mt-4 divide-y divide-stone border-y border-stone">
        {faqs.map((f) => (
          <div key={f.q} className="py-5">
            <h3 className="font-serif text-lg text-night">{f.q}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">{f.a}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
