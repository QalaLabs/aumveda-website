import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Free Vedic & Wellness Tools',
  description:
    'Free interactive tools from AUMVEDA: Kundli checker, Vastu checker, nervous-system check, chakra crystal finder, sound healing, tarot, and numerology.',
  alternates: { canonical: '/tools' },
  openGraph: {
    title: 'Free Vedic & Wellness Tools | AUMVEDA',
    description:
      'Interactive Kundli, Vastu, nervous-system, sound healing, tarot, and numerology tools.',
    url: '/tools',
  },
}

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return children
}
