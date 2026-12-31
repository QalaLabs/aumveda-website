import type { Metadata } from 'next'
import { Fraunces, Source_Sans_3, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Suspense } from 'react'
import { MetaPixel } from '@/components/analytics/MetaPixel'
import { GoogleTags } from '@/components/analytics/GoogleTags'
import { JourneyTracker } from '@/components/analytics/JourneyTracker'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})
const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      'https://aumveda.co'
  ),
  title: {
    template: '%s | AUMVEDA',
    default: 'AUMVEDA — Your Daily Dose of Healing',
  },
  description:
    'Mother–daughter Neuro-Vedic healing. Ancient Indian wisdom meets nervous-system science — delivered as a daily dose of healing.',
  keywords: [
    'AUMVEDA',
    'daily dose of healing',
    'Neuro-Vedic',
    'somatic healing',
    'Vedic astrology',
    'mother daughter healers',
  ],
  authors: [{ name: 'Archana Jain' }, { name: 'Sejal Jain' }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-video-preview': -1,
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'AUMVEDA',
    url: '/',
    title: 'AUMVEDA — Your Daily Dose of Healing',
    description: 'Mother–Daughter Neuro-Vedic Healing. Guided by Archana & Sejal Jain.',
    images: [
      {
        url: '/marketing/founders-together.png',
        width: 1200,
        height: 630,
        alt: 'AUMVEDA — Archana Jain & Sejal Jain',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AUMVEDA',
    description: 'Your Daily Dose of Healing',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${sourceSans.variable} ${jetbrains.variable}`}>
      <head>
        <script
          async
          src="/metrics/gtm.js?id=GTM-WKCFZ6MT"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
`,
          }}
        />
      </head>
      <body className="antialiased font-body">
        <MetaPixel />
        <GoogleTags />
        <Suspense fallback={null}>
          <JourneyTracker />
        </Suspense>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
