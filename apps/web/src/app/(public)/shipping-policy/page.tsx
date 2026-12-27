import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy',
  description:
    'AUMVEDA shipping timelines, consecration dispatch, delivery charges, and digital access delivery.',
  alternates: { canonical: '/shipping-policy' },
}

export default function ShippingPolicyPage() {
  return (
    <main className="min-h-screen bg-[hsl(var(--av-parchment))] text-[hsl(var(--av-ink-text))] pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[hsl(var(--av-stone))] pb-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[hsl(var(--av-mute))]">
            Legal · AUMVEDA
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[hsl(var(--av-night))]">
            Shipping &amp; Delivery Policy
          </h1>
          <p className="text-sm text-[hsl(var(--av-mute))]">
            Effective Date: December 2026 · Applies to{' '}
            <span className="font-medium text-[hsl(var(--av-night))]">aumveda.co</span>
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">1. Processing &amp; Consecration Time</h2>
          <p>
            Physical crystals and ritual tools are cleansed, energized at our Jaipur altar, and
            dispatched within <strong>2–3 business days</strong> of order confirmation.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">2. Delivery Timelines (India)</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Metro Cities:</strong> 3–5 business days after dispatch.
            </li>
            <li>
              <strong>Rest of India:</strong> 5–8 business days after dispatch.
            </li>
            <li>
              <strong>Shipping Charges:</strong> Free shipping on physical orders of ₹1,499 and above;
              a flat ₹99 shipping fee applies below ₹1,499.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">3. Digital Products &amp; Consultations</h2>
          <p>
            Digital courses, healing protocols, and booking confirmations are delivered immediately upon
            confirmation to your registered email address and inside your AUMVEDA Sanctuary dashboard.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">4. Order Tracking &amp; Support</h2>
          <p>
            Once dispatched, tracking details are sent via email/WhatsApp (if opted in). For shipping
            queries, email{' '}
            <a
              href="mailto:support@aumveda.co"
              className="underline underline-offset-4 text-[hsl(var(--av-night))]"
            >
              support@aumveda.co
            </a>
            .
          </p>
        </section>

        <footer className="pt-6 border-t border-[hsl(var(--av-stone))] flex flex-wrap gap-6 text-xs uppercase tracking-[0.2em] text-[hsl(var(--av-mute))]">
          <Link href="/privacy-policy" className="hover:text-[hsl(var(--av-night))]">
            Privacy Policy
          </Link>
          <Link href="/terms-of-service" className="hover:text-[hsl(var(--av-night))]">
            Terms of Service
          </Link>
          <Link href="/refund-policy" className="hover:text-[hsl(var(--av-night))]">
            Refund Policy
          </Link>
          <Link href="/contact" className="hover:text-[hsl(var(--av-night))]">
            Contact Us
          </Link>
        </footer>
      </div>
    </main>
  )
}
