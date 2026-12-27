import type { Metadata, Viewport } from 'next'
import { Anek_Devanagari, Anek_Latin, Source_Serif_4 } from 'next/font/google'
import RetreatClient from './RetreatClient'
import './retreat.css'
import { JsonLd } from '@/components/content/ContentBlocks'
import { ORGANIZATION, absoluteUrl, breadcrumbSchema } from '@/lib/content/seo'

const anekDevanagari = Anek_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '700', '800'],
  variable: '--font-anek-devanagari',
  display: 'swap',
})

const anekLatin = Anek_Latin({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-anek-latin',
  display: 'swap',
})

const sourceSerif4 = Source_Serif_4({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-source-serif-4',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0C1B17',
}

export const metadata: Metadata = {
  title: 'ज़िंदगी अच्छी है: a four-day retreat in Mussoorie',
  description:
    'Zindagi Achhi Hai: an invite-only four day retreat in Mussoorie, 23 to 26 January 2027, by AUMVEDA and Mind DetoxX.',
  alternates: {
    canonical: '/retreat/mussoorie/26-jan',
  },
  openGraph: {
    type: 'website',
    url: '/retreat/mussoorie/26-jan',
    title: 'Zindagi Achhi Hai retreat, Mussoorie',
    description:
      'Zindagi Achhi Hai: an invite-only four day retreat in Mussoorie, 23 to 26 January 2027, by AUMVEDA and Mind DetoxX.',
    images: ['/retreat/mussoorie/assets/image-9c54479f18.jpg'],
  },
}

export default function RetreatPage() {
  return (
    <div className={`${anekDevanagari.variable} ${anekLatin.variable} ${sourceSerif4.variable}`}>
      <JsonLd
        graph={[
          {
            '@type': 'Event',
            name: 'Zindagi Achhi Hai: wellness retreat in Mussoorie',
            description:
              'A four-day guided self-discovery retreat with yoga, sound healing, music and a 21-day follow-up.',
            startDate: '2027-01-23',
            endDate: '2027-01-26',
            eventStatus: 'https://schema.org/EventScheduled',
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            location: {
              '@type': 'Place',
              name: 'Mussoorie',
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Mussoorie',
                addressRegion: 'Uttarakhand',
                addressCountry: 'IN',
              },
            },
            image: [absoluteUrl('/marketing/hero.jpg')],
            organizer: ORGANIZATION,
            url: absoluteUrl('/retreat/mussoorie/26-jan'),
          },
          breadcrumbSchema([
            ['Home', '/'],
            ['Retreats', '/retreats'],
            ['Mussoorie, January 2027', '/retreat/mussoorie/26-jan'],
          ]),
        ]}
      />
      <RetreatClient />
    </div>
  )
}
