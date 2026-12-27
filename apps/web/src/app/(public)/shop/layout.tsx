import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Crystal Sanctuary Shop — Energized Crystals & Tools',
  description:
    'Browse hand-curated crystals, yantras, and healing bundles from AUMVEDA, cleansed and paired with simple daily practices.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Crystal Sanctuary Shop | AUMVEDA',
    description:
      'Hand-curated crystals, yantras, and healing bundles from AUMVEDA.',
    url: '/shop',
  },
}

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children
}
