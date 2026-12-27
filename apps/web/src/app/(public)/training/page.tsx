import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/training')

export default function TrainingPage() {
  return <GuidePageView path="/training" />
}
