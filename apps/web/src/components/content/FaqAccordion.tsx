'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Faq } from '@/lib/content/types'

export default function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="mt-5 space-y-3">
      {faqs.map((f, idx) => {
        const isOpen = openIndex === idx
        return (
          <div
            key={f.q}
            className={`rounded-2xl border transition-colors ${
              isOpen
                ? 'border-gold/50 bg-white/95 shadow-xs'
                : 'border-stone bg-white/75 hover:border-gold/35'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
            >
              <h3 className="font-serif text-lg text-night">{f.q}</h3>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-gold transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-stone/60 px-6 pb-5 pt-3">
                <p className="text-sm leading-relaxed text-mute">{f.a}</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
