import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import RetreatPageView, { retreatMetadata } from '@/components/content/RetreatPageView'
import { RETREAT_PAGES } from '@/lib/content/retreats'

interface Props {
  params: { slug: string }
}

const find = (slug: string) => RETREAT_PAGES.find((p) => p.slug === slug && p.slug !== 'hub')

export const dynamicParams = false

export function generateStaticParams() {
  return RETREAT_PAGES.filter((p) => p.slug !== 'hub').map((p) => ({ slug: p.slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const page = find(params.slug)
  return page ? retreatMetadata(page) : {}
}

export default function RetreatTypePage({ params }: Props) {
  const page = find(params.slug)
  if (!page) notFound()
  return <RetreatPageView page={page} />
}
