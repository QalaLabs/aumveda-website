import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms and conditions governing use of the AUMVEDA website, digital sanctuary, consultations, courses, retreats, and shop under Indian law.',
  alternates: { canonical: '/terms-of-service' },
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
            Effective Date: December 25, 2026 · Applies to{' '}
            <span className="font-medium text-[hsl(var(--av-night))]">aumveda.co</span>
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            1. Acceptance of Terms &amp; Eligibility
          </h2>
          <p>
            By accessing or using <strong>aumveda.co</strong>, creating an account, submitting an
            enquiry, booking a consultation or retreat, enrolling in a course, or purchasing products
            from our shop, you agree to be bound by these Terms of Service and our{' '}
            <Link href="/privacy-policy" className="underline underline-offset-4">
              Privacy Policy
            </Link>{' '}
            (issued in compliance with the Digital Personal Data Protection Act, 2023).
          </p>
          <p>
            You represent that you are at least <strong>18 years of age</strong> and legally
            competent to enter into a binding contract under the Indian Contract Act, 1872.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            2. Wellness &amp; Educational Disclaimer
          </h2>
          <p>
            AUMVEDA offers Neuro-Vedic wellness coaching, somatic practices, Vedic astrology
            consultations, digital courses, retreats, and curated crystals. Our services, AI-assisted
            reflections, and content are for educational, spiritual, and personal-growth purposes
            only and do not constitute medical, psychiatric, psychological, or legal advice. Always
            consult a qualified physician for medical conditions or emergencies.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            3. Accounts, Authentication &amp; Acceptable Use
          </h2>
          <p>
            You may sign in using Google OAuth, email one-time passcode (OTP), or an email and
            password. You are responsible for maintaining the confidentiality of your credentials and
            email account, and for all activity conducted under your AUMVEDA account.
          </p>
          <p>
            You agree not to submit false or third-party personal data without authorization, attempt
            to access another user&apos;s or client&apos;s records, bypass payment or security
            controls, or scrape/disrupt the platform.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            4. Data Protection &amp; Communications (DPDP Act 2023)
          </h2>
          <p>
            Personal data—including account details, wellness/Sanctuary inputs, telemetry, and
            partial form drafts—is processed strictly in accordance with our{' '}
            <Link href="/privacy-policy" className="underline underline-offset-4">
              Privacy Policy
            </Link>{' '}
            and India&apos;s Digital Personal Data Protection Act, 2023. You may manage or withdraw
            optional consents (tracking, health sync, AI personalization, marketing) in your
            Sanctuary settings or by contacting our Grievance Officer at{' '}
            <a
              href="mailto:support@aumveda.co"
              className="underline underline-offset-4 text-[hsl(var(--av-night))]"
            >
              support@aumveda.co
            </a>
            .
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            5. Pricing, Taxes, Payments &amp; Fulfillment
          </h2>
          <p>
            All prices are listed in Indian Rupees (INR) unless specified otherwise and are verified
            server-side against our catalog at checkout. Applicable GST (3% on physical crystals;
            18% on consultations, courses, and digital services) and shipping charges are calculated
            at checkout.
          </p>
          <p>
            Prepaid orders are processed via Easebuzz and confirmed only upon verified payment
            authorization. Pay on Delivery (COD) is available only for eligible physical crystal
            orders. Refunds and shipping timelines are governed by our{' '}
            <Link href="/refund-policy" className="underline underline-offset-4">
              Refund Policy
            </Link>{' '}
            and{' '}
            <Link href="/shipping-policy" className="underline underline-offset-4">
              Shipping Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            6. Intellectual Property
          </h2>
          <p>
            All course videos, audio rituals, written guides, diagnostic frameworks, and brand assets
            on aumveda.co are the intellectual property of AUMVEDA and may not be redistributed,
            resold, or reproduced without prior written consent.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            7. Limitation of Liability
          </h2>
          <p>
            To the maximum extent permitted by Indian law, AUMVEDA shall not be liable for any
            indirect, incidental, or consequential damages arising out of your use of the website,
            sanctuary tools, or wellness content. Our total liability for any paid order or service
            shall not exceed the amount paid by you for that specific order or service.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            8. Governing Law, Jurisdiction &amp; Grievance Redressal
          </h2>
          <p>
            These Terms are governed by the laws of India, and any disputes shall be subject to the
            exclusive jurisdiction of the competent courts in Delhi/Jaipur, India. For support or
            grievance redressal, contact{' '}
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
