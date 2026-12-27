import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/thinking-traps')

export default function ThinkingTrapsPage() {
  return <GuidePageView path="/thinking-traps" />
}
