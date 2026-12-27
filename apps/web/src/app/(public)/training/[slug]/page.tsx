import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'
import { GUIDE_PAGES } from '@/lib/content/pages'

interface Props {
  params: { slug: string }
}

export const dynamicParams = false

export function generateStaticParams() {
  return GUIDE_PAGES.filter((p) => p.path.startsWith('/training/')).map((p) => ({ slug: p.slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  return guideMetadata(`/training/${params.slug}`)
}

export default function TrainingSubjectPage({ params }: Props) {
  return <GuidePageView path={`/training/${params.slug}`} />
}
