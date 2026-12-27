import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/workshops')

export default function WorkshopsPage() {
  return <GuidePageView path="/workshops" />
}
