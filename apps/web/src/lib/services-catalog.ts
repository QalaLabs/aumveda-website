import { SERVICE_PAGES } from '@/lib/content/services'
import type { ContentSection, Faq } from '@/lib/content/types'

export interface ServiceCategory {
  slug: string
  name: string
  subtitle: string
  description: string
  healerSlug: HealerSlug
  healerName: string
}

export type HealerSlug = 'sejal-jain' | 'archana-jain' | 'archana-and-sejal-jain'

export interface HealerProfile {
  slug: HealerSlug
  name: string
  role: string
  specialty: string
  sitemapPath: string
}

export interface ServiceItem {
  slug: string
  title: string
  shortDesc: string
  whatItIs: string
  whoItIsFor: string
  outcome: string
  categorySlug: string
  categoryName: string
  healerSlug: HealerSlug
  healerName: string
  duration?: string
  priceInr?: number
  tag?: string
  h1: string
  metaTitle: string
  metaDescription: string
  answer: string
  sections: ContentSection[]
  faqs: Faq[]
}

export const HEALERS: HealerProfile[] = [
  {
    slug: 'sejal-jain',
    name: 'Sejal Jain',
    role: 'Pattern Coach & Wellness Coach',
    specialty: 'Relationship Counselling, Performance Coaching, Sound Healing, CBT-based Coaching & Breathwork',
    sitemapPath: '/sitemap-healer/sejal-jain.xml',
  },
  {
    slug: 'archana-jain',
    name: 'Archana Jain',
    role: 'Vedic Astrologer & Vastu Consultant',
    specialty: 'Astrology, Vastu, Feng Shui, Tarot, Angel Cards & Life Coaching',
    sitemapPath: '/sitemap-healer/archana-jain.xml',
  },
  {
    slug: 'archana-and-sejal-jain',
    name: 'Archana & Sejal Jain',
    role: 'Mother–Daughter Dual Synergy Practitioners',
    specialty: 'Astrology and coaching in one session',
    sitemapPath: '/sitemap-healer/archana-and-sejal-jain.xml',
  },
]

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    slug: 'clinical-neuro-psychological',
    name: 'Mind, Breath & Relationships',
    subtitle: 'Coaching, counselling, sound and breath',
    description:
      'With Sejal Jain: relationship counselling, couple mediation, performance coaching, CBT-based reframing, hypnosis, sound healing and breathwork.',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
  },
  {
    slug: 'vedic-energetic',
    name: 'Astrology, Cards & Spaces',
    subtitle: 'Astrology, vastu, cards and reflection',
    description:
      'With Archana Jain: Vedic astrology, tarot, angel cards, crystal ball, past life regression, life coaching, vastu and feng shui.',
    healerSlug: 'archana-jain',
    healerName: 'Archana Jain',
  },
  {
    slug: 'consultations-synergy',
    name: '1:1 Consultations & Dual Synergy',
    subtitle: 'Co-facilitated mother–daughter master sanctuary sessions',
    description:
      'Bridging cosmic Vedic timing with modern nervous-system somatic anchoring in a single unified consultation.',
    healerSlug: 'archana-and-sejal-jain',
    healerName: 'Archana & Sejal Jain',
  },
]

export const SERVICES_ITEMS: ServiceItem[] = SERVICE_PAGES

export function getServiceCategoryBySlug(slug: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((c) => c.slug === slug)
}

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES_ITEMS.find((s) => s.slug === slug)
}

export function getServicesByCategory(categorySlug: string): ServiceItem[] {
  return SERVICES_ITEMS.filter((s) => s.categorySlug === categorySlug)
}

export function getHealerBySlug(slug: string): HealerProfile | undefined {
  return HEALERS.find((h) => h.slug === slug)
}

export function getServicesByHealer(healerSlug: HealerSlug): ServiceItem[] {
  return SERVICES_ITEMS.filter((s) => s.healerSlug === healerSlug)
}
