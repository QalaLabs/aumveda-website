import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/daily-dose')

export default function DailyDosePage() {
  return <GuidePageView path="/daily-dose" />
}
