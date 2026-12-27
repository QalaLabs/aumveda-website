import type { Metadata } from 'next'
import GuidePageView, { guideMetadata } from '@/components/content/GuidePageView'

export const metadata: Metadata = guideMetadata('/unwind-rewind')

export default function UnwindRewindPage() {
  return <GuidePageView path="/unwind-rewind" />
}
