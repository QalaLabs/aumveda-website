import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How AUMVEDA collects, uses, protects, and deletes your personal, wellness, and telemetry data in accordance with India’s Digital Personal Data Protection Act, 2023 (DPDP Act).',
  alternates: { canonical: '/privacy-policy' },
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--av-parchment))] text-[hsl(var(--av-ink-text))] pt-28 pb-20 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-3 border-b border-[hsl(var(--av-stone))] pb-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[hsl(var(--av-mute))]">
            Legal · AUMVEDA · DPDP Act 2023 Compliant
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[hsl(var(--av-night))]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[hsl(var(--av-mute))]">
            Effective Date: December 25, 2026 · Applies to{' '}
            <span className="font-medium text-[hsl(var(--av-night))]">aumveda.co</span>
          </p>
        </header>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            1. Data Fiduciary &amp; Scope
          </h2>
          <p>
            AUMVEDA (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) is a Neuro-Vedic healing
            practice, digital sanctuary, and curated wellness shop operated from Delhi and Jaipur,
            India. For the purposes of India&apos;s{' '}
            <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> and applicable
            rules, AUMVEDA acts as the <strong>Data Fiduciary</strong> for personal data processed
            through <strong>aumveda.co</strong>.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            2. Personal Data We Collect (Itemised Notice)
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Account &amp; Authentication Details:</strong> Name, email address, phone/WhatsApp
              number, shipping address, and authentication credentials (Google OAuth identifier,
              email OTP verification, or hashed password) when you register, sign in, book a session,
              or place an order.
            </li>
            <li>
              <strong>Enquiry &amp; Partial Form Drafts:</strong> When you begin filling out an
              enquiry, diagnostic, retreat, or contact form on our site, our client-side draft
              saver (<code>useLeadDraft</code>) may automatically save your entered contact details
              (such as name, email, phone number, goals, and message) before final submission so
              your progress is not lost if you navigate away or close the tab.
            </li>
            <li>
              <strong>Sanctuary, Wellness &amp; Consultation Data:</strong> Responses to our 8-step
              diagnostic portal, Vedic birth details (date, time, and place of birth), daily
              emotional/somatic check-ins, journal entries, AI-assisted somatic reflections,
              homework submissions, and practitioner session notes.
            </li>
            <li>
              <strong>Device, IP &amp; Technical Telemetry:</strong> IP address, browser user-agent,
              device type, operating system, browser name, a hashed device fingerprint for login
              security, first-party anonymous session cookies (<code>aumveda_anon_id</code>), and
              on-site navigation metrics (page views, scroll depth, dwell time, and click counts).
            </li>
            <li>
              <strong>Session Recording (With Consent):</strong> On public pages only—and strictly
              after you grant analytics consent—we use <strong>Microsoft Clarity</strong> to record
              anonymized interaction heatmaps and session replays to improve usability. Session
              recording is disabled on signed-in Sanctuary, Coach, Community, and Admin portals.
            </li>
            <li>
              <strong>Advertising Attribution &amp; Measurement:</strong> Where permitted, we process
              campaign parameters (UTM tags, <code>fbclid</code>, <code>gclid</code>,{' '}
              <code>ttclid</code>, <code>msclkid</code>) and first-party measurement cookies via our
              first-party Google Tag Gateway (<code>/metrics</code>), Meta Pixel / Conversions API,
              and Google Analytics 4.
            </li>
            <li>
              <strong>Payment &amp; Order Information:</strong> Orders are processed via PCI-DSS
              compliant Indian payment gateways (such as Easebuzz) or Pay on Delivery (COD). We
              store order references, GST breakdowns, and payment status, but never store your full
              card number, UPI PIN, or net-banking credentials.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            3. Lawful Basis, Consent &amp; Purpose of Processing
          </h2>
          <p>
            Under Sections 6 and 7 of the DPDP Act, we process your personal data only for specific,
            lawful purposes based on your <strong>free, specific, informed, and unambiguous consent</strong>{' '}
            or for permitted <strong>certain legitimate uses</strong> (such as fulfilling an order
            you placed, delivering a booked consultation, preventing fraud, or complying with Indian
            tax/legal obligations):
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Authenticating your account and securing your sessions against unauthorized access.</li>
            <li>
              Delivering personalized Sanctuary rituals, Vedic chart synthesis, AI reflections (when
              enabled), and 1:1 practitioner consultations.
            </li>
            <li>
              Processing orders, calculating GST, dispatching physical crystals, and sending order
              or appointment updates via email and WhatsApp (where opted in).
            </li>
            <li>
              Improving site performance, diagnosing errors, and measuring marketing attribution (with
              your analytics consent).
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            4. Managing &amp; Withdrawing Consent
          </h2>
          <p>
            You may grant, review, or withdraw your consent at any time with the same ease as giving
            it:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              In your Sanctuary <strong>Consent Settings</strong> (covering{' '}
              <code>tracking</code>, <code>health_sync</code>, <code>ai_personalization</code>, and{' '}
              <code>marketing</code>).
            </li>
            <li>
              By clearing or blocking analytics cookies in your browser or rejecting non-essential
              cookies in our consent banner.
            </li>
            <li>
              By emailing{' '}
              <a
                href="mailto:support@aumveda.co"
                className="underline underline-offset-4 text-[hsl(var(--av-night))]"
              >
                support@aumveda.co
              </a>
              .
            </li>
          </ul>
          <p>
            Withdrawing consent does not affect the lawfulness of processing carried out before
            withdrawal, though certain personalized or analytics-dependent features may become
            unavailable.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            5. Your Rights as a Data Principal (DPDP Act Sections 11–14)
          </h2>
          <p>As a Data Principal in India, you have the following rights:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Right to Access Information:</strong> Request a summary of the personal data we
              process about you, the processing activities, and the identities of Data Processors or
              third parties with whom your data has been shared.
            </li>
            <li>
              <strong>Right to Correction &amp; Erasure:</strong> Request correction of inaccurate or
              incomplete personal data, or permanent erasure of your personal data (including
              unsubmitted lead drafts) when no longer necessary or upon consent withdrawal, subject
              to statutory retention obligations.
            </li>
            <li>
              <strong>Right to Grievance Redressal:</strong> Register a complaint with our Grievance
              Officer regarding any personal data issue and receive a timely response. If your
              grievance remains unresolved, you have the right to approach the{' '}
              <strong>Data Protection Board of India</strong>.
            </li>
            <li>
              <strong>Right to Nominate:</strong> Nominate another individual to exercise your DPDP
              rights in the event of your death or incapacity by writing to our Grievance Officer.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            6. Data Sharing, Cross-Border Transfers &amp; Security
          </h2>
          <p>
            We never sell your personal or wellness data. Personal data is shared only with bound{' '}
            <strong>Data Processors</strong> necessary to operate AUMVEDA—such as cloud hosting and
            database providers, SMTP email delivery, WhatsApp notification automation, Easebuzz
            payment processing, courier partners, and (with consent) analytics providers (Google, Meta,
            Microsoft Clarity). Some processors may store or process data outside India in
            compliance with Section 16 of the DPDP Act. We implement HTTPS/TLS encryption in transit,
            strict role-based access control, and hashed password/OTP protections.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            7. Data Retention &amp; Children&apos;s Privacy
          </h2>
          <p>
            We retain personal data only as long as necessary to fulfill the stated purpose or as
            required by applicable Indian law (for example, GST invoices and order transaction logs
            must be retained for statutory tax periods). Unsubmitted partial lead drafts are cleared
            upon form submission or deleted on request.
          </p>
          <p>
            <strong>Children&apos;s Data (DPDP Act Section 9):</strong> Our services are intended for
            adults aged 18 years and older. We do not knowingly collect personal data from children
            under 18 without verifiable consent from a parent or lawful guardian.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="font-serif text-xl text-[hsl(var(--av-night))]">
            8. Grievance Officer &amp; Contact Details
          </h2>
          <p>
            To exercise any of your DPDP rights, request data export/deletion, or file a privacy
            grievance, please contact our Grievance Officer:
          </p>
          <div className="rounded-xl border border-[hsl(var(--av-stone))] p-4 bg-white/40 space-y-1">
            <p>
              <strong>Grievance Officer — AUMVEDA</strong>
            </p>
            <p>
              Email:{' '}
              <a
                href="mailto:support@aumveda.co"
                className="underline underline-offset-4 text-[hsl(var(--av-night))]"
              >
                support@aumveda.co
              </a>
            </p>
            <p>Location: Delhi &amp; Jaipur, India</p>
          </div>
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
