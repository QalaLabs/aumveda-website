import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us — Book a Call or Enquire',
  description:
    'Contact Archana and Sejal Jain in Delhi and online. Call or WhatsApp +91 78273 68696 for counselling, astrology, retreats, or workshops.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Us | AUMVEDA',
    description:
      'Reach Archana and Sejal Jain in Delhi and online for sessions, retreats, and enquiries.',
    url: '/contact',
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
