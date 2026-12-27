import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/safety')

export default function SafetyPage() {
  return <GuidePageView path="/safety" />
}
