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
}

export const HEALERS: HealerProfile[] = [
  {
    slug: 'sejal-jain',
    name: 'Sejal Jain',
    role: 'Clinical & Psychological Wellness Practitioner',
    specialty: 'CBT, Hypnosis, Sound Therapy & Somatic Nervous System Regulation',
    sitemapPath: '/sitemap-healer/sejal-jain.xml',
  },
  {
    slug: 'archana-jain',
    name: 'Archana Jain',
    role: 'Vedic Astrologer & Cosmic Guide',
    specialty: 'Jyotish Astrology, Tarot, Vastu Shastra & Crystallomancy',
    sitemapPath: '/sitemap-healer/archana-jain.xml',
  },
  {
    slug: 'archana-and-sejal-jain',
    name: 'Archana & Sejal Jain',
    role: 'Mother–Daughter Dual Synergy Practitioners',
    specialty: 'Integrated Cosmic Timing + Somatic Nervous System Anchoring',
    sitemapPath: '/sitemap-healer/archana-and-sejal-jain.xml',
  },
]

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    slug: 'clinical-neuro-psychological',
    name: 'Clinical & Neuro-Psychological',
    subtitle: 'Evidence-informed subconscious & nervous system modalities',
    description:
      'Led by Sejal Jain — structured Cognitive Behavioral Therapy, Hypnosis, Solfeggio Sound Therapy, Somatic Breathwork, and 1:1 clinical sessions.',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
  },
  {
    slug: 'vedic-energetic',
    name: 'Vedic & Energetic Sciences',
    subtitle: 'Ancient Jyotish, Vastu, Tarot & Vibrational alignment',
    description:
      'Led by Archana Jain — Vedic Astrology Deep-Dives, Intuitive Tarot, Vastu Shastra spatial alignment, Crystallomancy, and Karmic Blueprint sessions.',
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

export const SERVICES_ITEMS: ServiceItem[] = [
  // Clinical & Neuro-Psychological (Sejal Jain)
  {
    slug: 'cbt-reframing-system',
    title: 'CBT (Reframing System)',
    shortDesc: 'Cognitive Behavioral Re-architecture',
    whatItIs:
      'A structured approach to identifying and restructuring the mental frameworks that dictate your emotional reality.',
    whoItIsFor:
      'Individuals trapped in negative thought loops, chronic anxiety, or self-limiting belief systems.',
    outcome:
      'Cognitive clarity, emotional resilience, and a systematic shift in behavioral patterns.',
    categorySlug: 'clinical-neuro-psychological',
    categoryName: 'Clinical & Neuro-Psychological',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
  },
  {
    slug: 'hypnosis-subconscious-rewiring',
    title: 'Hypnosis & Subconscious Rewiring',
    shortDesc: 'Subconscious Rewiring',
    whatItIs:
      'Deep-state trance work designed to bypass the critical conscious mind and plant seeds of transformation directly into the subconscious.',
    whoItIsFor:
      "Those struggling with deep-seated habits, phobias, or trauma that conscious effort hasn't resolved.",
    outcome:
      'Rapid subconscious alignment and the dissolution of long-standing internal blockages.',
    categorySlug: 'clinical-neuro-psychological',
    categoryName: 'Clinical & Neuro-Psychological',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
  },
  {
    slug: 'sound-therapy-solfeggio',
    title: 'Sound Therapy & Solfeggio',
    shortDesc: 'Frequency Regulation',
    whatItIs:
      'The use of Solfeggio frequencies and binaural beats to entrain the brain into states of deep healing and coherence.',
    whoItIsFor:
      'High-stress professionals and individuals seeking a non-verbal path to nervous system regulation.',
    outcome: 'Profound nervous system harmony and a measurable reduction in cortisol levels.',
    categorySlug: 'clinical-neuro-psychological',
    categoryName: 'Clinical & Neuro-Psychological',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
  },
  {
    slug: 'somatic-breathwork-trauma-release',
    title: 'Somatic Breathwork & Trauma Release',
    shortDesc: 'Nervous System Reset',
    whatItIs:
      'Active meditation through controlled breathing patterns to release stored somatic tension and oxygenate the cellular body.',
    whoItIsFor:
      'High-pressure professionals experiencing executive burnout, silent hyperarousal, or somatic dissociation.',
    outcome:
      'Immediate physiological calm, vagal re-regulation, and a renewed sense of grounded clarity.',
    categorySlug: 'clinical-neuro-psychological',
    categoryName: 'Clinical & Neuro-Psychological',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
  },
  {
    slug: '1-on-1-somatic-nervous-system-session',
    title: '1:1 Somatic & Nervous System Session',
    shortDesc: 'Clinical Focus · 60 Minutes',
    whatItIs:
      'Polyvagal regulation, trauma release, breathwork prescription, and custom somatic audio memo.',
    whoItIsFor:
      'Clients seeking dedicated 1-on-1 nervous system calibration and somatic integration.',
    outcome: 'Personalized vagal tone protocol and a custom somatic audio practice.',
    categorySlug: 'clinical-neuro-psychological',
    categoryName: 'Clinical & Neuro-Psychological',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
    duration: '60 Minutes',
    priceInr: 4500,
    tag: 'Clinical Focus',
  },
  {
    slug: 'executive-nervous-system-burnout-reset',
    title: 'Executive Nervous System & Burnout Reset',
    shortDesc: 'Executive Track · 75 Minutes',
    whatItIs:
      'Targeted somatic protocol for high-pressure executives and leaders navigating silent hyperarousal, sympathetic overload, and career dissociation.',
    whoItIsFor:
      'Founders, executives, and high-impact leaders recovering from chronic sympathetic overload.',
    outcome: 'Restored executive clarity, sustainable energy, and nervous-system resilience.',
    categorySlug: 'clinical-neuro-psychological',
    categoryName: 'Clinical & Neuro-Psychological',
    healerSlug: 'sejal-jain',
    healerName: 'Sejal Jain',
    duration: '75 Minutes',
    priceInr: 5500,
    tag: 'Executive Track',
  },

  // Vedic & Energetic Sciences (Archana Jain)
  {
    slug: 'vedic-astrology-deep-dive',
    title: 'Vedic Astrology Deep-Dive',
    shortDesc: 'Vedic + Western Synthesis',
    whatItIs:
      "A comprehensive mapping of your soul's blueprint using both ancient Jyotish and modern Western astrological techniques.",
    whoItIsFor:
      'Seekers looking for life purpose, timing for major decisions, and understanding karmic patterns.',
    outcome: 'A clear cosmic roadmap and a profound sense of alignment with universal timing.',
    categorySlug: 'vedic-energetic',
    categoryName: 'Vedic & Energetic Sciences',
    healerSlug: 'archana-jain',
    healerName: 'Archana Jain',
  },
  {
    slug: 'tarot-intuitive-guidance',
    title: 'Tarot & Intuitive Guidance',
    shortDesc: 'Intuitive Guidance',
    whatItIs:
      'Archetypal divination to tap into the collective unconscious and provide immediate answers to pressing life questions.',
    whoItIsFor:
      'Individuals at a crossroads needing immediate clarity or a fresh perspective on a specific situation.',
    outcome: 'Actionable intuitive direction and the peace that comes from spiritual confirmation.',
    categorySlug: 'vedic-energetic',
    categoryName: 'Vedic & Energetic Sciences',
    healerSlug: 'archana-jain',
    healerName: 'Archana Jain',
  },
  {
    slug: 'vastu-shastra-consultation',
    title: 'Vastu Shastra Consultation',
    shortDesc: 'Residential + Commercial',
    whatItIs:
      'The ancient science of architecture and spatial geometry to align your physical environment with natural laws.',
    whoItIsFor:
      'Homeowners and business owners seeking to remove energetic obstacles to prosperity and peace.',
    outcome:
      'A harmonized living or working environment that actively supports your growth and success.',
    categorySlug: 'vedic-energetic',
    categoryName: 'Vedic & Energetic Sciences',
    healerSlug: 'archana-jain',
    healerName: 'Archana Jain',
  },
  {
    slug: 'crystallomancy-energetic-alignment',
    title: 'Crystallomancy & Energetic Alignment',
    shortDesc: 'Vibrational Alignment',
    whatItIs:
      'The strategic use of mineral vibrations to amplify intentions and clear stagnant energy from the bio-field.',
    whoItIsFor:
      "Those seeking energetic protection, amplified manifestation, or a deeper connection to Earth's frequencies.",
    outcome: 'An amplified energetic state and a cleared, protected personal sanctuary.',
    categorySlug: 'vedic-energetic',
    categoryName: 'Vedic & Energetic Sciences',
    healerSlug: 'archana-jain',
    healerName: 'Archana Jain',
  },
  {
    slug: '1-on-1-vedic-astrology-karmic-blueprint',
    title: '1:1 Vedic Astrology & Karmic Blueprint',
    shortDesc: 'Sacred Lineage · 60 Minutes',
    whatItIs:
      'Complete natal chart synthesis, Mahadasha timing, gemstone remedies, and Vastu directional alignment.',
    whoItIsFor:
      'Seekers ready for a personal 1-on-1 Jyotish reading and tailored energetic remedies.',
    outcome: 'Full natal & dasha clarity with customized gemstone and Vastu prescriptions.',
    categorySlug: 'vedic-energetic',
    categoryName: 'Vedic & Energetic Sciences',
    healerSlug: 'archana-jain',
    healerName: 'Archana Jain',
    duration: '60 Minutes',
    priceInr: 4500,
    tag: 'Sacred Lineage',
  },

  // 1:1 Consultations & Dual Synergy (Archana & Sejal Jain)
  {
    slug: 'the-dual-synergy-session',
    title: 'The Dual Synergy Session',
    shortDesc: 'Master Sanctuary · 90 Minutes',
    whatItIs:
      'Mother-daughter co-facilitated session bridging cosmic astrology timing with nervous system somatic anchoring.',
    whoItIsFor:
      'Individuals seeking simultaneous Jyotish insight and clinical nervous-system integration.',
    outcome:
      'Unified cosmic + somatic blueprint with personalized daily practices from both practitioners.',
    categorySlug: 'consultations-synergy',
    categoryName: '1:1 Consultations & Dual Synergy',
    healerSlug: 'archana-and-sejal-jain',
    healerName: 'Archana & Sejal Jain',
    duration: '90 Minutes',
    priceInr: 8500,
    tag: 'Master Sanctuary',
  },
]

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
