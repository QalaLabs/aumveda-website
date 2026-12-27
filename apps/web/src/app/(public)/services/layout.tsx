import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Counselling, Coaching, Healing & Vastu in Delhi',
  description:
    'Relationship counselling, coaching, sound healing, breathwork, astrology, tarot and vastu with Sejal and Archana Jain in Delhi and online.',
  alternates: { canonical: '/services' },
}

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children
}
