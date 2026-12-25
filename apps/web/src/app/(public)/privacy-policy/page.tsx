import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How AUMVEDA collects, uses, protects, and deletes your personal, wellness, and birth-chart data.',
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--av-parchment))] text-[hsl(var(--av-ink-text))] pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[hsl(var(--av-stone))] pb-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[hsl(var(--av-mute))]">
            Legal · AUMVEDA
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[hsl(var(--av-night))]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[hsl(var(--av-mute))]">
            Effective Date: December 2026 · Applies to{' '}
            <span className="font-medium text-[hsl(var(--av-night))]">aumveda.co</span>
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">1. Who We Are</h2>
          <p>
            AUMVEDA (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) is a Neuro-Vedic healing practice,
            digital sanctuary, and curated wellness shop operated from Delhi and Jaipur, India. We are
            committed to safeguarding your personal information, wellness reflections, and payment details.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">2. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Account &amp; Contact Details:</strong> Name, email address, phone number, and
              shipping address when you sign in via OTP, book a session, or place an order.
            </li>
            <li>
              <strong>Assessment &amp; Consultation Data:</strong> Responses to our 8-step diagnostic
              portal, birth date/time/place (for Vedic chart synthesis), journal entries, and daily
              check-ins stored securely in your sanctuary.
            </li>
            <li>
              <strong>Payment Information:</strong> Payments are processed via PCI-DSS compliant Indian
              payment gateways (such as Easebuzz). We do not store your full card, UPI PIN, or net-banking
              credentials on our servers.
            </li>
            <li>
              <strong>Analytics &amp; Advertising Pixels:</strong> With browser/cookie telemetry, we use
              tools such as Meta Pixel / Conversions API and Google Analytics / Google Ads tags to measure
              campaign performance, prevent fraud, and improve our offerings.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">3. How We Use Your Data</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>To authenticate your account via email OTP and deliver your personalized sanctuary.</li>
            <li>To prepare consultation briefs, Vedic charts, and daily healing protocols.</li>
            <li>To process orders, dispatch consecrated crystals, and send transactional updates.</li>
            <li>To measure ad attribution and improve our website experience.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">4. Data Sharing &amp; Security</h2>
          <p>
            We never sell your personal or wellness data. Information is shared only with essential
            infrastructure providers (hosting, database, email/SMTP, payment gateway, and shipping
            partners) under strict confidentiality and encryption-in-transit (HTTPS/TLS).
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">5. Your Rights &amp; Data Deletion</h2>
          <p>
            You may export or permanently delete your account data at any time from your Sanctuary
            settings, or by emailing{' '}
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
          <Link href="/terms-of-service" className="hover:text-[hsl(var(--av-night))]">
            Terms of Service
          </Link>
          <Link href="/refund-policy" className="hover:text-[hsl(var(--av-night))]">
            Refund Policy
          </Link>
          <Link href="/shipping-policy" className="hover:text-[hsl(var(--av-night))]">
            Shipping Policy
          </Link>
          <Link href="/contact" className="hover:text-[hsl(var(--av-night))]">
            Contact Us
          </Link>
        </footer>
      </div>
    </div>
  )
}
