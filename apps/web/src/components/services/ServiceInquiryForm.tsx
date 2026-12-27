"use client"

import LeadMagnetCTA, { type CustomFieldConfig } from '@/components/LeadMagnetCTA'
import CompassHelperButton from '@/components/tools/CompassHelperButton'

interface ServiceInquiryFormProps {
  serviceSlug: string
  serviceTitle: string
  categorySlug: string
  healerName: string
  priceInr?: number
}

interface ServiceFormConfig {
  goals: string[]
  defaultGoal: string
  customFields: CustomFieldConfig[]
  showCompass?: boolean
  ctaText: string
}

function getServiceFormConfig(
  slug: string,
  title: string,
  categorySlug: string,
  priceInr?: number
): ServiceFormConfig {
  const basePlan = priceInr
    ? `${title} — ₹${priceInr.toLocaleString('en-IN')}`
    : `${title} — 1:1 Consultation`

  if (slug === 'vastu-shastra-consultation' || slug === 'feng-shui-consultation') {
    return {
      goals: [
        basePlan,
        `${title} — Commercial / Office Audit`,
        `${title} — New Property Pre-Purchase Check`,
      ],
      defaultGoal: basePlan,
      showCompass: true,
      ctaText: 'Request Space Audit',
      customFields: [
        {
          name: 'propertyType',
          label: 'Property Type',
          type: 'toggle',
          options: ['House / Apartment', 'Office / Commercial'],
          defaultValue: 'House / Apartment',
          required: true,
        },
        {
          name: 'primaryIssue',
          label: 'Primary Issue (if faced any)',
          type: 'select',
          options: [
            'None / Preventive Alignment',
            'Sleep & Restlessness',
            'Financial Stagnation',
            'Relationship Tension',
            'Health & Low Energy',
            'Career / Business Blockage',
          ],
          defaultValue: 'None / Preventive Alignment',
        },
        {
          name: 'floors',
          label: 'Number of Floors',
          type: 'number',
          placeholder: 'e.g. 1',
          defaultValue: '1',
          required: true,
        },
        {
          name: 'rooms',
          label: 'Number of Rooms',
          type: 'number',
          placeholder: 'e.g. 4',
          defaultValue: '4',
          required: true,
        },
      ],
    }
  }

  if (
    slug === 'vedic-astrology-deep-dive' ||
    slug === '1-on-1-vedic-astrology-karmic-blueprint' ||
    slug === 'the-dual-synergy-session'
  ) {
    return {
      goals: [
        basePlan,
        `${title} — Online Video Session`,
        `${title} — In-Person (Delhi)`,
      ],
      defaultGoal: basePlan,
      ctaText: `Request ${title}`,
      customFields: [
        {
          name: 'dob',
          label: 'Date of Birth',
          type: 'date',
          required: true,
        },
        {
          name: 'birthTime',
          label: 'Birth Time (approx. if unsure)',
          type: 'time',
        },
        {
          name: 'birthPlace',
          label: 'Place of Birth (City, Country)',
          type: 'text',
          placeholder: 'e.g. New Delhi, India',
          required: true,
        },
        {
          name: 'primaryQuestion',
          label: 'Primary Focus',
          type: 'select',
          options: [
            'Career & Business Timing',
            'Marriage & Relationships',
            'Health & Nervous System',
            'Dasha & Karmic Blueprint',
          ],
          defaultValue: 'Career & Business Timing',
        },
      ],
    }
  }

  if (slug === 'relationship-counselling' || slug === 'spiritual-couple-mediation') {
    return {
      goals: [
        basePlan,
        `${title} — Individual Session`,
        `${title} — Couple / Joint Session`,
      ],
      defaultGoal:
        slug === 'spiritual-couple-mediation'
          ? `${title} — Couple / Joint Session`
          : basePlan,
      ctaText: `Book ${title}`,
      customFields: [
        {
          name: 'sessionMode',
          label: 'Session Mode',
          type: 'toggle',
          options: ['Online Video', 'In-Person (Delhi)'],
          defaultValue: 'Online Video',
        },
        {
          name: 'relationshipStage',
          label: 'Relationship Context',
          type: 'select',
          options: [
            'Dating / Pre-Marriage',
            'Married / Long-Term Partner',
            'Family / Parent-Child',
            'Navigating Breakup / Transition',
          ],
          defaultValue: 'Married / Long-Term Partner',
        },
        {
          name: 'primaryChallenge',
          label: 'What brings you here? (briefly)',
          type: 'textarea',
          placeholder: 'e.g. recurring conflict, communication breakdown, trust…',
          colSpan: 2,
        },
      ],
    }
  }

  if (categorySlug === 'clinical-neuro-psychological') {
    return {
      goals: [
        basePlan,
        `${title} — Online Video Session`,
        `${title} — In-Person (Delhi)`,
      ],
      defaultGoal: basePlan,
      ctaText: `Request ${title}`,
      customFields: [
        {
          name: 'sessionMode',
          label: 'Preferred Mode',
          type: 'toggle',
          options: ['Online Video', 'In-Person (Delhi)'],
          defaultValue: 'Online Video',
        },
        {
          name: 'primaryFocus',
          label: 'Primary Focus',
          type: 'select',
          options: [
            'Stress, Burnout & Overwhelm',
            'Deep Sleep & Vagal Recovery',
            'Anxiety & Emotional Release',
            'Performance & Focus',
          ],
          defaultValue:
            slug.includes('burnout') || slug.includes('performance')
              ? 'Stress, Burnout & Overwhelm'
              : slug.includes('sound')
                ? 'Deep Sleep & Vagal Recovery'
                : 'Anxiety & Emotional Release',
        },
        {
          name: 'preferredTimeline',
          label: 'Preferred Timeline',
          type: 'select',
          options: ['This Week', 'Next 2 Weeks', 'Flexible'],
          defaultValue: 'This Week',
          colSpan: 2,
        },
      ],
    }
  }

  // Default for vedic-energetic card readings, PLR, life coaching, etc.
  return {
    goals: [
      basePlan,
      `${title} — Online Video Session`,
      `${title} — In-Person (Delhi)`,
    ],
    defaultGoal: basePlan,
    ctaText: `Request ${title}`,
    customFields: [
      {
        name: 'sessionMode',
        label: 'Preferred Mode',
        type: 'toggle',
        options: ['Online Video', 'In-Person (Delhi)'],
        defaultValue: 'Online Video',
      },
      {
        name: 'questionArea',
        label: 'Question / Focus Area',
        type: 'select',
        options: [
          'Career & Purpose',
          'Love & Relationships',
          'Life Transition & Clarity',
          'Spiritual & Emotional Healing',
        ],
        defaultValue: 'Life Transition & Clarity',
      },
      {
        name: 'contextNote',
        label: 'Brief Context (optional)',
        type: 'textarea',
        placeholder: 'Share any question or intention for your session…',
        colSpan: 2,
      },
    ],
  }
}

export default function ServiceInquiryForm({
  serviceSlug,
  serviceTitle,
  categorySlug,
  healerName,
  priceInr,
}: ServiceInquiryFormProps) {
  const config = getServiceFormConfig(serviceSlug, serviceTitle, categorySlug, priceInr)

  return (
    <div className="space-y-4">
      {config.showCompass && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-3.5">
          <p className="text-xs text-emerald-900 font-medium">
            Need to check your entrance or room directions before booking?
          </p>
          <CompassHelperButton label="Open Phone Compass" className="shrink-0" />
        </div>
      )}

      <LeadMagnetCTA
        tool={`Service: ${serviceTitle}`}
        result={serviceSlug}
        source="service_inquiry"
        title={`Book or Enquire — ${serviceTitle}`}
        subtitle={`Pre-selected for ${serviceTitle} with ${healerName}. Share your details below and our team will confirm your slot.`}
        theme="light"
        goalLabel="Selected Service Plan"
        goals={config.goals}
        defaultGoal={config.defaultGoal}
        customFields={config.customFields}
        ctaText={config.ctaText}
        successTitle={`Your ${serviceTitle} enquiry is received!`}
        successSubtitle={`Thank you! ${healerName}'s team will reach out shortly with available slots.`}
        primaryOffer={{ label: 'View All Sessions & Slots', href: '/services' }}
        secondaryOffer={{ label: 'Explore Free Self-Tools', href: '/tools' }}
      />
    </div>
  )
}
