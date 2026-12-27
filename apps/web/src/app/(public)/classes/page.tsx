import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/classes')

export default function ClassesPage() {
  return <GuidePageView path="/classes" />
}
