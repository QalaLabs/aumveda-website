import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description:
    'AUMVEDA cancellation, rescheduling, and refund policy for consultations, courses, retreats, and crystal orders.',
  alternates: { canonical: '/refund-policy' },
}

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-[hsl(var(--av-parchment))] text-[hsl(var(--av-ink-text))] pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[hsl(var(--av-stone))] pb-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[hsl(var(--av-mute))]">
            Legal · AUMVEDA
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[hsl(var(--av-night))]">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-sm text-[hsl(var(--av-mute))]">
            Effective Date: December 2026 · Applies to{' '}
            <span className="font-medium text-[hsl(var(--av-night))]">aumveda.co</span>
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">1. 1:1 Consultations &amp; Sessions</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Rescheduling:</strong> Sessions may be rescheduled free of charge up to 24 hours
              before the scheduled start time via your dashboard or by emailing support.
            </li>
            <li>
              <strong>Cancellations:</strong> Cancellations made at least 24 hours prior to the session
              are eligible for a full refund or full credit toward a future booking. No-shows or
              cancellations within 24 hours are non-refundable.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">2. Digital Courses &amp; Programs</h2>
          <p>
            Due to immediate access to digital video lessons, audio rituals, and downloadable protocols,
            course and digital program purchases are generally non-refundable once accessed. If you
            experience a technical issue or duplicate charge, contact us within 7 days for resolution.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">3. Physical Crystals &amp; Consecrated Items</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Because our crystals are energized and consecrated per order, returns are accepted only if
              an item arrives damaged, defective, or incorrect.
            </li>
            <li>
              Please share an unboxing photo or video within 48 hours of delivery at{' '}
              <a
                href="mailto:support@aumveda.co"
                className="underline underline-offset-4 text-[hsl(var(--av-night))]"
              >
                support@aumveda.co
              </a>{' '}
              for a free replacement or full refund.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">4. Refund Processing Time</h2>
          <p>
            Approved refunds are initiated within 3–5 business days and credited back to your original
            payment method within 5–7 business days depending on your bank or UPI provider.
          </p>
        </section>

        <footer className="pt-6 border-t border-[hsl(var(--av-stone))] flex flex-wrap gap-6 text-xs uppercase tracking-[0.2em] text-[hsl(var(--av-mute))]">
          <Link href="/privacy-policy" className="hover:text-[hsl(var(--av-night))]">
            Privacy Policy
          </Link>
          <Link href="/terms-of-service" className="hover:text-[hsl(var(--av-night))]">
            Terms of Service
          </Link>
          <Link href="/shipping-policy" className="hover:text-[hsl(var(--av-night))]">
            Shipping Policy
          </Link>
          <Link href="/contact" className="hover:text-[hsl(var(--av-night))]">
            Contact Us
          </Link>
        </footer>
      </div>
    </main>
  )
}
