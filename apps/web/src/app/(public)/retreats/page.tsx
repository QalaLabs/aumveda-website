import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import RetreatPageView, { retreatMetadata } from '@/components/content/RetreatPageView'
import { RETREAT_PAGES } from '@/lib/content/retreats'

const hub = RETREAT_PAGES.find((p) => p.slug === 'hub')

export const metadata: Metadata = hub ? retreatMetadata(hub) : {}

export default function RetreatsPage() {
  if (!hub) notFound()
  return <RetreatPageView page={hub} />
}
