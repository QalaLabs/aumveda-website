import { PrismaClient } from '@prisma/client'
import { SERVICE_PAGES } from '../../../apps/web/src/lib/content/services'
import { RETREAT_PAGES, retreatPath } from '../../../apps/web/src/lib/content/retreats'
import { PRACTICE_ARTICLES } from '../../../apps/web/src/lib/content/articles'
import { GUIDE_PAGES } from '../../../apps/web/src/lib/content/pages'

const prisma = new PrismaClient()

const PAGES = [
  {
    slug: 'home',
    title: 'Home — AUMVEDA',
    seoTitle: 'AUMVEDA — Your Daily Dose of Healing',
    seoDescription:
      'Mother–daughter Neuro-Vedic healing. Ancient Indian wisdom meets nervous-system science.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Ancient Indian Wisdom Meets Nervous-System Science',
        subheading: 'Your Daily Dose of Healing — guided by Archana & Sejal Jain.',
        bodyText:
          'AUMVEDA bridges classical Vedic Astrology (Jyotish) and Polyvagal Somatic Experiencing into a measurable daily practice.',
        ctaLabel: 'Begin Your Diagnostic Portal',
        ctaHref: '/step-1',
        sortOrder: 1,
      },
      {
        sectionKey: 'methodology',
        heading: 'The Neuro-Vedic Method',
        subheading: 'Three pillars: Vedic Chart Diagnosis, Somatic Regulation, Daily Micro-Rituals.',
        bodyText:
          'Every client receives an individualized daily practice tuned to their nervous system state, planetary transits, and chakra balance.',
        ctaLabel: 'Explore Programs',
        ctaHref: '/programs',
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'about',
    title: 'About AUMVEDA',
    seoTitle: 'About AUMVEDA — Our Philosophy & Lineage',
    seoDescription: 'Discover how Archana & Sejal Jain unite Jyotish and Somatic Therapy.',
    sections: [
      {
        sectionKey: 'story',
        heading: 'A Mother–Daughter Healing Sanctuary',
        subheading: 'Two generations of classical Vedic wisdom and modern clinical somatics.',
        bodyText:
          'Founded by Archana Jain and Sejal Jain, AUMVEDA translates timeless Indian spiritual sciences into grounded, measurable nervous-system regulation.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'visionaries',
    title: 'The Visionaries — Archana & Sejal Jain',
    seoTitle: 'Meet Archana & Sejal Jain | AUMVEDA',
    seoDescription: 'Vedic Astrologer Archana Jain and Somatic Practitioner Sejal Jain.',
    sections: [
      {
        sectionKey: 'archana',
        heading: 'Archana Jain',
        subheading: 'Vedic Astrologer & Cosmic Vastu Master (18+ Years)',
        bodyText:
          'Specializing in classical Jyotish, Vastu Shastra, planetary remediation, and crystal gemology.',
        sortOrder: 1,
      },
      {
        sectionKey: 'sejal',
        heading: 'Sejal Jain',
        subheading: 'Somatic Experiencing & Polyvagal Practitioner (12+ Years)',
        bodyText:
          'Specializing in trauma-informed somatic regulation, inner child healing, and nervous-system recalibration.',
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'services',
    title: '1-on-1 Healing Services',
    seoTitle: 'Book 1-on-1 Sessions | AUMVEDA',
    seoDescription: 'Vedic Astrology, Somatic Therapy, Dual Synergy, and Vastu Consultations.',
    sections: [
      {
        sectionKey: 'intro',
        heading: 'Personalized 1-on-1 Consultations',
        subheading: 'Work directly with Archana Jain, Sejal Jain, or both in a Dual Synergy session.',
        bodyText:
          'Every session includes a pre-session diagnostic brief and personalized post-session daily practices.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'retreat',
    title: 'Mussoorie Himalayan Retreat',
    seoTitle: 'AUMVEDA Mussoorie Retreat (23–26 Jan 2027)',
    seoDescription: 'Zindagi Achhi Hai — 4-day Himalayan wellness retreat in Mussoorie, 23 to 26 January 2027.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Zindagi Achhi Hai — Mussoorie Retreat',
        subheading: 'Mussoorie, Uttarakhand — 23 to 26 January 2027.',
        bodyText:
          'A four-day, three-night guided wellness retreat combining breathwork, sound healing, reflection, and gentle movement.',
        ctaLabel: 'Enquire for Retreat',
        ctaHref: '/retreat/mussoorie/26-jan',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'shop',
    title: 'Crystal Sanctuary Shop',
    seoTitle: 'Crystal Sanctuary | AUMVEDA',
    seoDescription: 'Energized crystals, yantras, and healing tools curated by Archana & Sejal Jain.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'The Crystal Sanctuary',
        subheading: 'Vedic-energized crystals and sacred tools aligned to your chakra and planetary chart.',
        bodyText: 'Every crystal is cleansed, energized, and paired with an activation ritual.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'courses',
    title: 'AUMVEDA Academy Courses',
    seoTitle: 'Courses | AUMVEDA Academy',
    seoDescription: 'Self-paced Neuro-Vedic and Somatic healing courses.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'AUMVEDA Academy',
        subheading: 'Structured video journeys combining Jyotish, breathwork, and somatic regulation.',
        bodyText: 'Learn at your own pace with guided reflections, workbooks, and completion certificates.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'programs',
    title: 'Transformation Programs',
    seoTitle: 'Programs | AUMVEDA',
    seoDescription: 'Multi-week guided healing programs and mentorship intensives.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Guided Transformation Programs',
        subheading: 'Deep-dive cohorts and 1-on-1 intensives for lasting nervous-system change.',
        bodyText: 'Structured 4-week to 12-week pathways with live circles and practitioner support.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'events',
    title: 'Live Circles & Events',
    seoTitle: 'Events & Live Circles | AUMVEDA',
    seoDescription: 'Join live community healing circles and workshops.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Live Healing Circles & Events',
        subheading: 'Gather live with Archana & Sejal Jain for New Moon, Full Moon, and somatic resets.',
        bodyText: 'Reserve your spot and access replays from your Sanctuary dashboard.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'insights',
    title: 'Cosmic Insights & Journal',
    seoTitle: 'Insights | AUMVEDA',
    seoDescription: 'Weekly cosmic notes, Jyotish transits, and somatic research.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Cosmic Insights & Research',
        subheading: 'Weekly planetary notes and nervous-system reflections.',
        bodyText: 'Explore articles, transit guides, and practical integration exercises.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'tools',
    title: 'Free Diagnostic & Divination Tools',
    seoTitle: 'Healing Tools | AUMVEDA',
    seoDescription: 'Kundli, Numerology, Tarot, Answer Book, and MBTI pattern tools.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Interactive Vedic & Somatic Tools',
        subheading: 'Explore your birth chart, numerology, tarot reflection, and nervous-system patterns.',
        bodyText: 'Free interactive tools designed to illuminate your current state and next step.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'contact',
    title: 'Contact AUMVEDA',
    seoTitle: 'Contact Us',
    seoDescription: 'Reach Archana and Sejal Jain in Delhi and online for consultations, retreats, and enquiries.',
    sections: [
      {
        sectionKey: 'hero',
        heading: 'Connect With Our Sanctuary',
        subheading: 'Delhi, and online — call or WhatsApp +91 78273 68696.',
        bodyText: 'Call or message +91 78273 68696 on WhatsApp, or submit an enquiry form and our team will respond.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy | AUMVEDA',
    seoDescription: 'How AUMVEDA collects, protects, and uses your data.',
    sections: [
      {
        sectionKey: 'legal',
        heading: 'Privacy Policy',
        subheading: 'Your privacy and somatic/astrological confidentiality are sacred to us.',
        bodyText: 'AUMVEDA collects only the data required to personalize your healing journey and fulfill orders.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'terms-of-service',
    title: 'Terms of Service',
    seoTitle: 'Terms of Service | AUMVEDA',
    seoDescription: 'Terms and conditions for using AUMVEDA.',
    sections: [
      {
        sectionKey: 'legal',
        heading: 'Terms of Service',
        subheading: 'Guidelines for using AUMVEDA courses, consultations, and sanctuary products.',
        bodyText: 'By accessing AUMVEDA, you agree to these terms of service.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'refund-policy',
    title: 'Refund & Cancellation Policy',
    seoTitle: 'Refund Policy | AUMVEDA',
    seoDescription: 'Cancellation and refund policy for sessions, courses, and crystal orders.',
    sections: [
      {
        sectionKey: 'legal',
        heading: 'Refund & Cancellation Policy',
        subheading: 'Clear policies for 1-on-1 bookings, digital courses, and physical crystal orders.',
        bodyText: 'Consultations may be rescheduled up to 24 hours prior to the scheduled time.',
        sortOrder: 1,
      },
    ],
  },
  {
    slug: 'shipping-policy',
    title: 'Shipping Policy',
    seoTitle: 'Shipping Policy | AUMVEDA',
    seoDescription: 'Shipping timelines and packaging for Crystal Sanctuary orders.',
    sections: [
      {
        sectionKey: 'legal',
        heading: 'Shipping Policy',
        subheading: 'Energized crystals ship across India and internationally with protective packaging.',
        bodyText: 'Orders are dispatched within 2–4 business days after energizing rituals.',
        sortOrder: 1,
      },
    ],
  },
]

const FACTS = [
  {
    factKey: 'archana_experience_years',
    label: 'Archana Jain Experience',
    value: '18+',
    unit: 'Years',
    description: 'Classical Vedic Astrology (Jyotish) & Vastu Shastra practice',
    category: 'practitioners',
    sortOrder: 1,
  },
  {
    factKey: 'sejal_experience_years',
    label: 'Sejal Jain Experience',
    value: '12+',
    unit: 'Years',
    description: 'Somatic Experiencing & Polyvagal Nervous System Regulation',
    category: 'practitioners',
    sortOrder: 2,
  },
  {
    factKey: 'combined_reviews_count',
    label: 'Verified Client Reviews',
    value: '240+',
    unit: 'Reviews',
    description: '4.9–5.0 average rating across 1-on-1 consultations',
    category: 'trust',
    sortOrder: 3,
  },
  {
    factKey: 'portal_steps_count',
    label: 'Diagnostic Portal Steps',
    value: '8',
    unit: 'Steps',
    description: 'Breath, Chakra, Archetype, Tarot, Astrology, and Nervous-System Assessment',
    category: 'product',
    sortOrder: 4,
  },
]

async function main() {
  for (const p of PAGES) {
    const page = await prisma.sitePage.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        title: p.title,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        isPublished: true,
      },
      update: {
        title: p.title,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
      },
    })

    for (const sec of p.sections) {
      await prisma.pageSection.upsert({
        where: { pageId_sectionKey: { pageId: page.id, sectionKey: sec.sectionKey } },
        create: { pageId: page.id, ...sec },
        update: {
          heading: sec.heading,
          subheading: sec.subheading,
          bodyText: sec.bodyText,
          ctaLabel: sec.ctaLabel ?? null,
          ctaHref: sec.ctaHref ?? null,
          sortOrder: sec.sortOrder,
        },
      })
    }
  }

  for (const fact of FACTS) {
    await prisma.siteFact.upsert({
      where: { factKey: fact.factKey },
      create: fact,
      update: {
        label: fact.label,
        value: fact.value,
        unit: fact.unit,
        description: fact.description,
        category: fact.category,
        sortOrder: fact.sortOrder,
      },
    })
  }

  console.log('Seeded core CMS pages, sections, and site facts.')

  // Helper to upsert a content page and its sections into SitePage / PageSection
  async function upsertCmsContentPage(input: {
    slug: string
    title: string
    seoTitle: string
    seoDescription: string
    sections: Array<{
      sectionKey: string
      heading: string
      subheading?: string | null
      bodyText: string
      sortOrder: number
    }>
  }) {
    const page = await prisma.sitePage.upsert({
      where: { slug: input.slug },
      create: {
        slug: input.slug,
        title: input.title,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
        isPublished: true,
      },
      update: {
        title: input.title,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
      },
    })

    for (const sec of input.sections) {
      await prisma.pageSection.upsert({
        where: { pageId_sectionKey: { pageId: page.id, sectionKey: sec.sectionKey } },
        create: { pageId: page.id, ...sec },
        update: {
          heading: sec.heading,
          subheading: sec.subheading ?? null,
          bodyText: sec.bodyText,
          sortOrder: sec.sortOrder,
        },
      })
    }
  }

  // Sync all Service pages
  for (const svc of SERVICE_PAGES) {
    const sections = [
      {
        sectionKey: 'hero',
        heading: svc.h1,
        subheading: svc.shortDesc,
        bodyText: svc.answer ?? svc.whatItIs,
        sortOrder: 1,
      },
      ...(svc.sections ?? []).map((s, idx) => ({
        sectionKey: `section_${idx + 1}`,
        heading: s.heading,
        bodyText: s.html,
        sortOrder: idx + 2,
      })),
      ...(svc.faqs && svc.faqs.length > 0
        ? [
            {
              sectionKey: 'faqs',
              heading: 'Questions people ask',
              bodyText: JSON.stringify(svc.faqs),
              sortOrder: (svc.sections?.length ?? 0) + 2,
            },
          ]
        : []),
    ]
    await upsertCmsContentPage({
      slug: `services/${svc.slug}`,
      title: svc.title,
      seoTitle: svc.metaTitle,
      seoDescription: svc.metaDescription,
      sections,
    })
  }

  // Sync all Retreat pages
  for (const r of RETREAT_PAGES) {
    const slug = retreatPath(r.slug).replace(/^\//, '')
    const sections = [
      {
        sectionKey: 'hero',
        heading: r.h1,
        subheading: r.lede,
        bodyText: r.answer,
        sortOrder: 1,
      },
      ...r.sections.map((s, idx) => ({
        sectionKey: `section_${idx + 1}`,
        heading: s.heading,
        bodyText: s.html,
        sortOrder: idx + 2,
      })),
      {
        sectionKey: 'faqs',
        heading: 'Questions people ask',
        bodyText: JSON.stringify(r.faqs),
        sortOrder: r.sections.length + 2,
      },
    ]
    await upsertCmsContentPage({
      slug,
      title: r.title,
      seoTitle: r.metaTitle,
      seoDescription: r.metaDescription,
      sections,
    })
  }

  // Sync all Guide / Training / Daily Dose / Safety / Workshop / Workbook pages
  for (const g of GUIDE_PAGES) {
    const slug = g.path.replace(/^\//, '')
    const sections = [
      {
        sectionKey: 'hero',
        heading: g.h1,
        subheading: g.lede,
        bodyText: g.answer,
        sortOrder: 1,
      },
      ...g.sections.map((s, idx) => ({
        sectionKey: `section_${idx + 1}`,
        heading: s.heading,
        bodyText: s.html,
        sortOrder: idx + 2,
      })),
      {
        sectionKey: 'faqs',
        heading: 'Questions people ask',
        bodyText: JSON.stringify(g.faqs),
        sortOrder: g.sections.length + 2,
      },
    ]
    await upsertCmsContentPage({
      slug,
      title: g.title,
      seoTitle: g.metaTitle,
      seoDescription: g.metaDescription,
      sections,
    })
  }

  // Sync all Insights articles
  for (const post of PRACTICE_ARTICLES) {
    const sections = [
      {
        sectionKey: 'hero',
        heading: post.title,
        subheading: post.excerpt,
        bodyText: post.answer ?? post.excerpt,
        sortOrder: 1,
      },
      {
        sectionKey: 'body',
        heading: post.title,
        bodyText: post.body,
        sortOrder: 2,
      },
      ...(post.faqs && post.faqs.length > 0
        ? [
            {
              sectionKey: 'faqs',
              heading: 'Questions people ask',
              bodyText: JSON.stringify(post.faqs),
              sortOrder: 3,
            },
          ]
        : []),
    ]
    await upsertCmsContentPage({
      slug: `insights/${post.slug}`,
      title: post.title,
      seoTitle: post.metaTitle ?? post.title,
      seoDescription: post.metaDescription ?? post.excerpt,
      sections,
    })
  }

  console.log(
    `Synced ${SERVICE_PAGES.length} services, ${RETREAT_PAGES.length} retreats, ${GUIDE_PAGES.length} guide pages, and ${PRACTICE_ARTICLES.length} insights articles into CMS.`,
  )

  // Seed Practitioners & Service Offerings so every service & page is in DB
  const archana = await prisma.practitionerProfile.upsert({
    where: { slug: 'archana-jain' },
    create: {
      slug: 'archana-jain',
      name: 'Archana Jain',
      title: 'Vedic Astrologer & Cosmic Vastu Master',
      bio: '18+ years in classical Vedic Astrology (Jyotish) and Vastu Shastra.',
      specialties: ['Vedic Astrology', 'Vastu Shastra', 'Planetary Remediation', 'Gemology'],
      languages: ['English', 'Hindi', 'Gujarati'],
      experienceYears: 18,
      hourlyRateINR: 4500.0,
      rating: 5.0,
      reviewCount: 142,
      isActive: true,
    },
    update: {},
  })

  const sejal = await prisma.practitionerProfile.upsert({
    where: { slug: 'sejal-jain' },
    create: {
      slug: 'sejal-jain',
      name: 'Sejal Jain',
      title: 'Somatic Experiencing & Trauma Release Practitioner',
      bio: '12+ years in Polyvagal Nervous System Regulation and Somatic Experiencing.',
      specialties: ['Somatic Experiencing', 'Polyvagal Regulation', 'Inner Child Healing'],
      languages: ['English', 'Hindi'],
      experienceYears: 12,
      hourlyRateINR: 4500.0,
      rating: 4.9,
      reviewCount: 98,
      isActive: true,
    },
    update: {},
  })

  const services = [
    {
      slug: 'astrology-archana',
      practitionerId: archana.id,
      name: 'Vedic Jyotish & Planetary Alignment',
      headline: 'Deep natal chart, dasha, and transit reading with Archana Jain',
      description: 'Comprehensive 60-minute Vedic birth-chart consultation with personalized remedies.',
      serviceType: 'ASTROLOGY_ARCHANA' as const,
      durationMinutes: 60,
      priceINR: 4500.0,
    },
    {
      slug: 'somatic-sejal',
      practitionerId: sejal.id,
      name: 'Somatic Nervous-System Regulation',
      headline: '1-on-1 Polyvagal & trauma-informed somatic session with Sejal Jain',
      description: '60-minute guided somatic regulation session with custom daily practices.',
      serviceType: 'SOMATIC_SEJAL' as const,
      durationMinutes: 60,
      priceINR: 4500.0,
    },
    {
      slug: 'dual-synergy',
      practitionerId: sejal.id,
      name: 'Dual Synergy Intensive (Archana + Sejal)',
      headline: 'Combined Vedic Astrology & Somatic Experiencing breakthrough session',
      description: '90-minute joint consultation uniting Jyotish diagnosis and somatic integration.',
      serviceType: 'DUAL_SYNERGY' as const,
      durationMinutes: 90,
      priceINR: 6500.0,
    },
    {
      slug: 'vastu-consultation',
      practitionerId: archana.id,
      name: 'Cosmic Vastu & Space Alignment',
      headline: 'Energetic and directional alignment for your home or workspace',
      description: 'Detailed Vastu floor-plan analysis and non-structural remedies.',
      serviceType: 'VASTU_CONSULTATION' as const,
      durationMinutes: 60,
      priceINR: 5100.0,
    },
  ]

  for (const svc of services) {
    await prisma.serviceOffering.upsert({
      where: { slug: svc.slug },
      create: svc,
      update: {
        name: svc.name,
        headline: svc.headline,
        description: svc.description,
        durationMinutes: svc.durationMinutes,
        priceINR: svc.priceINR,
      },
    })
  }
  console.log('Seeded practitioners and service offerings.')
}

main()
  .catch((err) => {
    console.error('CMS seed error:', err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
