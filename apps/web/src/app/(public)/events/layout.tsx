import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Events & Sacred Retreats',
  description:
    'Join Aumveda transformational retreats, full-moon circles, and corporate wellness immersions led by Archana and Sejal Jain.',
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: 'Events & Sacred Retreats | AUMVEDA',
    description:
      'Transformational retreats, sacred calendar circles, and executive wellness immersions.',
  },
}

export default function EventsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
