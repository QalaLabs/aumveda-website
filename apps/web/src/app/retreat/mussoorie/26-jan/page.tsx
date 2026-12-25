import type { Metadata, Viewport } from 'next'
import { Laila, Mukta } from 'next/font/google'
import RetreatClient from './RetreatClient'
import './retreat.css'

const laila = Laila({
  subsets: ['latin', 'devanagari'],
  weight: ['500', '600', '700'],
  variable: '--font-laila',
  display: 'swap',
})

const mukta = Mukta({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mukta',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4b3b57',
}

export const metadata: Metadata = {
  title: 'Wellness Retreat in Mussoorie, 23–26 Jan 2027',
  description:
    'Join AUMVEDA’s 4-day wellness retreat in Mussoorie, 23–26 January 2027: guided self-discovery, yoga, sound healing, music and a 21-day follow-up. Enquire now.',
  alternates: {
    canonical: '/retreat/mussoorie/26-jan',
  },
  openGraph: {
    type: 'website',
    url: '/retreat/mussoorie/26-jan',
    title: 'Zindagi Achhi Hai: a 4-day retreat in Mussoorie, 23–26 January 2027',
    description:
      'Guided self-discovery, yoga, sound healing and live music with up to 30 people, by AUMVEDA.',
  },
  other: {
    'claude:search':
      'Landing page for a four-day wellness and self-discovery retreat in Mussoorie by AUMVEDA. Visitors read the day-by-day plan, price and questions, then send an enquiry form. Illustrated with dusk hills, an orange horizon line and a large Hindi title. Also called a retreat website, event page or sign-up page.',
  },
}

export default function RetreatPage() {
  return (
    <div className={`${laila.variable} ${mukta.variable}`}>
      <RetreatClient />
    </div>
  )
}
