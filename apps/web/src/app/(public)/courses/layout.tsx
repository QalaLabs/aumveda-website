import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AUMVEDA Academy — Self-Paced Courses',
  description:
    'Explore self-paced courses from AUMVEDA combining breathwork, nervous-system regulation, Vedic astrology, and practical reflection.',
  alternates: { canonical: '/courses' },
  openGraph: {
    title: 'AUMVEDA Academy — Self-Paced Courses | AUMVEDA',
    description:
      'Self-paced courses combining breathwork, nervous-system regulation, and Vedic wisdom.',
    url: '/courses',
  },
}

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return children
}
