import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'The Visionaries — Archana & Sejal Jain',
  description:
    'Meet AUMVEDA co-founders Archana Jain (Vedic astrology and Vastu) and Sejal Jain (counselling, breathwork, sound healing, and coaching) in Delhi.',
  alternates: { canonical: '/visionaries' },
  openGraph: {
    title: 'The Visionaries — Archana & Sejal Jain | AUMVEDA',
    description:
      'Meet Archana Jain and Sejal Jain, the mother–daughter founders of AUMVEDA in Delhi.',
    url: '/visionaries',
  },
}

export default function VisionariesLayout({ children }: { children: React.ReactNode }) {
  return children
}
