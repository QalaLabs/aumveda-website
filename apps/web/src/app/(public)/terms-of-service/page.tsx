import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms and conditions governing use of the AUMVEDA website, digital sanctuary, consultations, courses, and shop.',
}

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--av-parchment))] text-[hsl(var(--av-ink-text))] pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[hsl(var(--av-stone))] pb-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[hsl(var(--av-mute))]">
            Legal · AUMVEDA
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[hsl(var(--av-night))]">
            Terms of Service
          </h1>
          <p className="text-sm text-[hsl(var(--av-mute))]">
            Effective Date: December 2026 · Applies to{' '}
            <span className="font-medium text-[hsl(var(--av-night))]">aumveda.co</span>
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">1. Acceptance of Terms</h2>
          <p>
            By accessing or using <strong>aumveda.co</strong>, creating an account, booking a
            consultation, enrolling in a course, or purchasing products from our shop, you agree to be
            bound by these Terms of Service and our{' '}
            <Link href="/privacy-policy" className="underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">2. Wellness &amp; Educational Disclaimer</h2>
          <p>
            AUMVEDA offers Neuro-Vedic wellness coaching, somatic practices, Vedic astrology
            consultations, courses, and curated crystals. Our services and content are for educational,
            spiritual, and personal-growth purposes only and do not constitute medical, psychiatric, or
            legal advice. Always consult a qualified physician for medical conditions or emergencies.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">3. Accounts &amp; OTP Access</h2>
          <p>
            You are responsible for maintaining the confidentiality of your email account used for
            one-time passcode (OTP) login and for all activity conducted under your AUMVEDA account.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">4. Pricing, Taxes &amp; Payments</h2>
          <p>
            All prices are listed in Indian Rupees (INR) unless specified otherwise, with applicable GST
            calculated at checkout. Orders are confirmed only upon successful payment authorization or
            valid Cash-on-Delivery confirmation.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">5. Intellectual Property</h2>
          <p>
            All course videos, audio rituals, written guides, diagnostic frameworks, and brand assets on
            aumveda.co are the intellectual property of AUMVEDA and may not be redistributed, resold, or
            reproduced without prior written consent.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">6. Governing Law &amp; Contact</h2>
          <p>
            These terms are governed by the laws of India. For questions, reach us at{' '}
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
