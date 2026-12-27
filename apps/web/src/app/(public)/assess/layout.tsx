import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Find Your Starting Point — Guided Assessment',
  description:
    'Answer a few short questions to find which AUMVEDA session, programme, or daily practice fits what you are navigating right now.',
  alternates: { canonical: '/assess' },
  openGraph: {
    title: 'Find Your Starting Point | AUMVEDA',
    description:
      'Short guided check-in to match you with the right AUMVEDA session or practice.',
    url: '/assess',
  },
}

export default function AssessLayout({ children }: { children: React.ReactNode }) {
  return children
}
