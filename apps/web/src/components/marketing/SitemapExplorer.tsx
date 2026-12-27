'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Eye,
  HeartHandshake,
  KeyRound,
  LayoutDashboard,
  Lock,
  Package,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  Users,
  Utensils,
} from 'lucide-react'

interface PortalLinkItem {
  title: string
  path: string
  category: 'Daily Practice' | 'Growth & Care' | 'Apothecary & Account'
  iconName:
    | 'dashboard'
    | 'dose'
    | 'routine'
    | 'food'
    | 'courses'
    | 'journal'
    | 'appointments'
    | 'journey'
    | 'progress'
    | 'homework'
    | 'resources'
    | 'shop'
    | 'orders'
    | 'profile'
    | 'settings'
    | 'community'
  /** Concise description shown in Logged-In direct access view */
  memberSummary: string
  /** Attraction-focused headline shown to non-logged-in visitors */
  highlightTagline: string
  /** Feature highlights for non-logged-in visitors */
  featureHighlights: string[]
}

const CLIENT_PORTAL_LINKS: PortalLinkItem[] = [
  {
    title: 'Your Sanctuary',
    path: '/dashboard',
    category: 'Daily Practice',
    iconName: 'dashboard',
    memberSummary: 'Central hub for your daily dose, cosmic note, streak ring, and upcoming sessions.',
    highlightTagline: 'A quiet, personalized command centre calibrated to your nervous system.',
    featureHighlights: [
      'Live Progress Ring & daily healing streak tracker',
      'Weekly Cosmic Note & practitioner-calibrated prescriptions',
      'Crystal affinity widget & next 1-on-1 session countdown',
    ],
  },
  {
    title: 'Daily Dose',
    path: '/dashboard/dose',
    category: 'Daily Practice',
    iconName: 'dose',
    memberSummary: 'Open today’s guided 528 Hz audio & breathwork micro-intervention.',
    highlightTagline: 'Bite-sized Solfeggio sound & neuro-Vedic audio practices each morning.',
    featureHighlights: [
      '528 Hz & 174 Hz frequency-tuned audio sessions',
      'Somatic breathwork prompts under 10 minutes',
      'Adaptive dosing based on your current emotional state',
    ],
  },
  {
    title: 'Daily Routine & Check-in',
    path: '/dashboard/routine',
    category: 'Daily Practice',
    iconName: 'routine',
    memberSummary: 'Track your morning sankalpa, evening wind-down, and daily check-ins.',
    highlightTagline: 'Turn ancient Dinacharya rhythms into effortless, trackable daily rituals.',
    featureHighlights: [
      'Morning & evening ritual checklists with streak rewards',
      'One-tap mood & energy check-ins (/dashboard/check-in)',
      'Circadian alignment cues for Brahma Muhurta & rest',
    ],
  },
  {
    title: 'Dosha Food Guide',
    path: '/dashboard/food-guide',
    category: 'Daily Practice',
    iconName: 'food',
    memberSummary: 'View your personalized Vata/Pitta/Kapha nourishment and seasonal recipes.',
    highlightTagline: 'Ayurvedic nutrition mapped to your unique Prakriti and current Vikriti.',
    featureHighlights: [
      'Tailored favour-and-avoid ingredient matrix by Dosha',
      'Sattvic meal ideas & digestive Agni support',
      'Seasonal adjustments as weather & cycles shift',
    ],
  },
  {
    title: 'Academy Courses',
    path: '/dashboard/courses',
    category: 'Growth & Care',
    iconName: 'courses',
    memberSummary: 'Continue your enrolled LMS video modules, quizzes, and certificates.',
    highlightTagline: 'Self-paced Neuro-Vedic mastery with video lessons, workbooks, and quizzes.',
    featureHighlights: [
      'Resume-where-you-left-off video player & progress sync',
      'Downloadable reflection workbooks & guided audio',
      'Verifiable completion certificates on mastery',
    ],
  },
  {
    title: 'Sacred Journal',
    path: '/dashboard/journal',
    category: 'Growth & Care',
    iconName: 'journal',
    memberSummary: 'Write private reflections, track mood patterns, and review past entries.',
    highlightTagline: 'A private, encrypted space for subconscious inquiry and mood patterns.',
    featureHighlights: [
      'Guided CBT & Vedic reflection prompts after each practice',
      'Mood & emotional resonance tagging over time',
      'Private archive synced across your healing timeline',
    ],
  },
  {
    title: '1-on-1 Appointments',
    path: '/dashboard/appointments',
    category: 'Growth & Care',
    iconName: 'appointments',
    memberSummary: 'Manage upcoming consultations, Zoom links, and session rescheduling.',
    highlightTagline: 'Direct private sanctuary access with Archana & Sejal Jain.',
    featureHighlights: [
      'Instant Zoom sanctuary links & calendar (.ics) sync',
      'Package session balance & self-serve rescheduling',
      'Pre-session preparation notes & post-session takeaways',
    ],
  },
  {
    title: 'Healing Journey & Progress',
    path: '/dashboard/journey',
    category: 'Growth & Care',
    iconName: 'journey',
    memberSummary: 'Explore your multi-week transformation roadmap and milestone badges.',
    highlightTagline: 'See your inner transformation unfold across weeks, streaks, and milestones.',
    featureHighlights: [
      'Visual timeline of sessions, insights, and breakthroughs',
      'Milestone achievements & consistency insights (/dashboard/progress)',
      'Practitioner-curated homework (/dashboard/homework)',
    ],
  },
  {
    title: 'Resource Vault',
    path: '/dashboard/resources',
    category: 'Growth & Care',
    iconName: 'resources',
    memberSummary: 'Access mantra sheets, PDF guides, and practitioner-assigned materials.',
    highlightTagline: 'Curated mantras, yantra guides, and somatic PDFs in one quiet library.',
    featureHighlights: [
      'High-resolution mantra pronunciation & sankalpa cards',
      'Crystal care & Selenite cleansing rituals',
      'Practitioner-recommended reading & audio downloads',
    ],
  },
  {
    title: 'Sangha Community',
    path: '/community',
    category: 'Growth & Care',
    iconName: 'community',
    memberSummary: 'Connect with fellow seekers, live circles, and shared reflections.',
    highlightTagline: 'Walk alongside a conscious community without social media noise.',
    featureHighlights: [
      'Moderated healing circles & full-moon intention threads',
      'Shared reflections & gentle accountability',
      'Live event announcements & practitioner Q&As',
    ],
  },
  {
    title: 'Member Apothecary',
    path: '/dashboard/shop',
    category: 'Apothecary & Account',
    iconName: 'shop',
    memberSummary: 'Browse energized crystals and remedies matched to your chakra profile.',
    highlightTagline: 'Jaipur-energized crystals & Vastu tools matched to your chart.',
    featureHighlights: [
      'Chakra & planetary affinity recommendations',
      'Interactive 3D crystal inspection & activation rituals',
      'Seamless member checkout & order tracking (/dashboard/orders)',
    ],
  },
  {
    title: 'Orders & Deliveries',
    path: '/dashboard/orders',
    category: 'Apothecary & Account',
    iconName: 'orders',
    memberSummary: 'Track shipment status, energization certificates, and past purchases.',
    highlightTagline: 'Full transparency from Jaipur altar energization to your doorstep.',
    featureHighlights: [
      'Real-time order & dispatch tracking',
      'Digital activation ritual guides per item',
      'Invoice & package history in one place',
    ],
  },
  {
    title: 'Cosmic Profile & Settings',
    path: '/dashboard/profile',
    category: 'Apothecary & Account',
    iconName: 'profile',
    memberSummary: 'Update your birth chart details, preferences, and connected devices.',
    highlightTagline: 'Your Sun, Moon, Rising, and Dosha blueprint powering every recommendation.',
    featureHighlights: [
      'Astrological & Dosha profile calibration',
      'Notification & timezone preferences (/dashboard/settings)',
      'Connected wearables & device sync (/dashboard/settings/devices)',
    ],
  },
]

const PORTAL_STEPS = Array.from({ length: 8 }, (_, i) => ({
  step: i + 1,
  path: `/step-${i + 1}`,
  label:
    [
      'Breath & Arrival',
      'Intention Mapping',
      'Nervous System Signal',
      'Cosmic Coordinates',
      'Card Draw',
      'Elemental Resonance',
      'Synthesis Reveal',
      'Your Sanctuary Path',
    ][i] || `Step ${i + 1}`,
}))

const PUBLIC_SECTIONS: {
  heading: string
  links: { label: string; path: string; note?: string }[]
}[] = [
  {
    heading: 'Core Sanctuary & Offerings',
    links: [
      { label: 'Home', path: '/', note: 'Aumveda landing experience' },
      { label: 'About Us', path: '/about', note: 'Philosophy & Neuro-Vedic synthesis' },
      { label: 'Visionaries', path: '/visionaries', note: 'Meet Archana & Sejal Jain' },
      { label: 'Services', path: '/services', note: '1-on-1 consultations & modalities' },
      { label: 'Programmes', path: '/programs', note: 'Structured transformation tracks' },
      { label: 'Unwind & Rewind', path: '/unwind-rewind', note: 'Session, daily practice and retreat' },
      { label: 'Classes', path: '/classes', note: 'Morning and evening classes' },
      { label: 'Workshops', path: '/workshops', note: 'Two to three hour topics' },
      { label: 'Thinking Traps', path: '/thinking-traps', note: 'Free self-reflection workbook' },
      { label: 'Learn With Us', path: '/training', note: 'Tarot, sound healing and breathwork' },
      { label: 'Daily Dose', path: '/daily-dose', note: 'One small practice a day' },
      { label: 'Safety and Limits', path: '/safety', note: 'Read before booking' },
      { label: 'Sacred Retreat', path: '/retreats', note: 'Immersive in-person sanctuary' },
      { label: 'Events & Circles', path: '/events', note: 'Live gatherings & workshops' },
      { label: 'Assessment', path: '/assess', note: 'Guided readiness & Dosha check' },
      { label: 'Contact', path: '/contact', note: 'Reach our concierge team' },
    ],
  },
  {
    heading: 'Academy, Apothecary & Insights',
    links: [
      { label: 'Academy Courses', path: '/courses', note: 'Self-paced video & somatic LMS' },
      { label: 'Sacred Apothecary (Shop)', path: '/shop', note: 'Energized crystals & Vastu tools' },
      { label: 'Insights & Research', path: '/insights', note: 'Neuroscience & Vedic articles' },
      { label: 'Reels', path: '/reels', note: 'Short-form wisdom & practices' },
      { label: 'Submit a Reel', path: '/reels/submit', note: 'Share community wisdom' },
    ],
  },
  {
    heading: 'Free Mystic & Diagnostic Tools',
    links: [
      { label: 'All Tools', path: '/tools', note: 'Interactive self-discovery suite' },
      { label: 'Kundli Checker & Gun Milan', path: '/tools/kundli-checker', note: 'Dosha, Sade Sati & 36-point match' },
      { label: 'Kundli Birth Chart', path: '/tools/kundli', note: 'Jyotish planetary positions & Dasha' },
      { label: 'Home & Office Vastu Checker', path: '/tools/vastu-checker', note: 'Directional harmony & remedies' },
      { label: 'Nervous System State Check', path: '/tools/nervous-system-check', note: 'Polyvagal & burnout assessment' },
      { label: 'Chakra & Crystal Finder', path: '/tools/chakra-crystal-finder', note: 'Energy center & crystal match' },
      { label: 'Solfeggio Frequency Lab', path: '/tools/sound-healing', note: '174–963 Hz binaural sound player' },
      { label: 'Vedic Numerology', path: '/tools/numerology', note: 'Life path & destiny numbers' },
      { label: 'Tarot Reflection', path: '/tools/tarot', note: 'Archetypal card pull' },
      { label: 'MBTI Personality', path: '/tools/mbti', note: 'Cognitive style mapping' },
      { label: 'Answer Book', path: '/tools/answer-book', note: 'Intuitive oracle guidance' },
    ],
  },
  {
    heading: 'Account & Legal',
    links: [
      { label: 'Client Sign In', path: '/auth/login', note: 'Enter your Sanctuary' },
      { label: 'Create Account', path: '/auth/register', note: 'Begin your profile' },
      { label: 'Magic Link Sign In', path: '/auth/magic-link', note: 'Passwordless access' },
      { label: 'Privacy Policy', path: '/privacy-policy', note: 'Data & confidentiality' },
      { label: 'Terms of Service', path: '/terms-of-service', note: 'Usage & care terms' },
      { label: 'Category Sitemap', path: '/sitemap/categories', note: 'Products, services & retreats by category' },
      { label: 'XML Sitemap (Website)', path: '/sitemap.xml', note: 'Machine-readable website index' },
      { label: 'XML Sitemap (Categories)', path: '/sitemap-categories.xml', note: 'Products, services & retreats XML' },
      { label: 'XML Sitemap (Media)', path: '/sitemap-media.xml', note: 'Images & videos XML' },
    ],
  },
]

function PortalIcon({ name, className }: { name: PortalLinkItem['iconName']; className?: string }) {
  const props = { className: className || 'h-4 w-4' }
  switch (name) {
    case 'dashboard':
      return <LayoutDashboard {...props} />
    case 'dose':
      return <Radio {...props} />
    case 'routine':
      return <Sun {...props} />
    case 'food':
      return <Utensils {...props} />
    case 'courses':
      return <BookOpen {...props} />
    case 'journal':
      return <Sparkles {...props} />
    case 'appointments':
      return <Calendar {...props} />
    case 'journey':
      return <Compass {...props} />
    case 'progress':
      return <Activity {...props} />
    case 'homework':
      return <CheckCircle2 {...props} />
    case 'resources':
      return <ShieldCheck {...props} />
    case 'shop':
      return <ShoppingBag {...props} />
    case 'orders':
      return <Package {...props} />
    case 'profile':
      return <User {...props} />
    case 'settings':
      return <KeyRound {...props} />
    case 'community':
      return <Users {...props} />
  }
}

export default function SitemapExplorer({
  initialLoggedIn,
  counts,
}: {
  initialLoggedIn: boolean
  counts: { courses: number; products: number; insights: number }
}) {
  const [viewMode, setViewMode] = useState<'logged-in' | 'guest'>(
    initialLoggedIn ? 'logged-in' : 'guest',
  )
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const categories = ['All', 'Daily Practice', 'Growth & Care', 'Apothecary & Account']
  const filteredPortalLinks =
    activeCategory === 'All'
      ? CLIENT_PORTAL_LINKS
      : CLIENT_PORTAL_LINKS.filter((item) => item.category === activeCategory)

  return (
    <div className="space-y-16">
      {/* Client Portal Section with Two Views */}
      <div>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-stone pb-8">
          <div className="max-w-2xl">
            <p className="av-eyebrow-ink mb-3 text-gold">Client Sanctuary Portal</p>
            <h2 className="av-title text-night">
              {viewMode === 'logged-in'
                ? 'Direct Sanctuary Access'
                : 'Inside the Client Sanctuary'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              {viewMode === 'logged-in'
                ? 'You are viewing direct member links. Select any destination below to jump straight into your Sanctuary.'
                : 'Preview every feature unlocked inside the Aumveda Client Portal — or switch views to see how members navigate directly.'}
            </p>
          </div>

          {/* Two-View Switcher */}
          <div
            role="tablist"
            aria-label="Client portal view mode"
            className="inline-flex rounded-full border border-stone bg-white/70 p-1 self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'guest'}
              onClick={() => setViewMode('guest')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                viewMode === 'guest'
                  ? 'bg-night text-parchment shadow-sm'
                  : 'text-mute hover:text-night'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Feature Highlight View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'logged-in'}
              onClick={() => setViewMode('logged-in')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                viewMode === 'logged-in'
                  ? 'bg-night text-parchment shadow-sm'
                  : 'text-mute hover:text-night'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Logged-In View
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors border ${
                activeCategory === cat
                  ? 'border-gold bg-gold/10 text-night'
                  : 'border-stone bg-transparent text-mute hover:border-night/30 hover:text-night'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Portal Links Grid */}
        {viewMode === 'logged-in' ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPortalLinks.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className="group flex flex-col justify-between rounded-2xl border border-stone bg-white/80 p-5 transition-all hover:border-gold/60 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold/10 text-gold">
                      <PortalIcon name={item.iconName} />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200/70">
                      Direct Access
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-lg text-night group-hover:text-gold transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-mute">{item.memberSummary}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-stone/60 pt-3 text-xs">
                  <code className="text-[11px] text-mute">{item.path}</code>
                  <span className="inline-flex items-center gap-1 font-medium text-night group-hover:text-gold">
                    Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPortalLinks.map((item) => {
              const loginHref = `/auth/login?callbackUrl=${encodeURIComponent(item.path)}`
              return (
                <div
                  key={item.path}
                  className="flex flex-col justify-between rounded-2xl border border-stone bg-white/90 p-6 shadow-sm transition-all hover:border-gold/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-night text-gold-soft">
                        <PortalIcon name={item.iconName} />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-stone bg-parchment px-2.5 py-0.5 text-[11px] font-medium text-mute">
                        <Lock className="h-3 w-3 text-gold" />
                        Member Sanctuary
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-xl text-night">{item.title}</h3>
                    <p className="mt-1.5 text-sm font-medium leading-snug text-night/85">
                      {item.highlightTagline}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {item.featureHighlights.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-mute">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-stone/60 pt-4">
                    <Link
                      href={loginHref}
                      className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2 text-xs font-medium text-parchment transition-colors hover:bg-night/90"
                    >
                      Sign In to Unlock
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/step-1"
                      className="text-xs font-medium text-gold hover:underline"
                    >
                      Or Begin Portal
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* 8-Step Discovery Portal */}
      <div className="border-t border-stone pt-12">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="av-eyebrow-ink mb-2 text-gold">8-Step Discovery Portal</p>
            <h2 className="av-title text-night">Guided Intake Journey</h2>
          </div>
          <p className="text-xs text-mute">Open to all visitors — no login required to begin.</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {PORTAL_STEPS.map((s) => (
            <Link
              key={s.path}
              href={s.path}
              className="group flex items-center justify-between rounded-xl border border-stone bg-white/70 px-4 py-3 transition-colors hover:border-gold/60"
            >
              <div>
                <span className="text-[11px] uppercase tracking-wider text-gold">
                  Step {s.step}
                </span>
                <p className="text-sm font-medium text-night group-hover:text-gold transition-colors">
                  {s.label}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-mute group-hover:text-gold transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </div>

      {/* Public Site Directory */}
      <div className="border-t border-stone pt-12">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="av-eyebrow-ink mb-2 text-gold">Public Directory</p>
            <h2 className="av-title text-night">All Website Pages</h2>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-mute">
            <span>{counts.courses} Academy Courses</span>
            <span>·</span>
            <span>{counts.products} Apothecary Items</span>
            <span>·</span>
            <span>{counts.insights} Insights Articles</span>
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {PUBLIC_SECTIONS.map((section) => (
            <div
              key={section.heading}
              className="rounded-2xl border border-stone bg-white/70 p-6"
            >
              <h3 className="font-serif text-lg text-night border-b border-stone/70 pb-3">
                {section.heading}
              </h3>
              <ul className="mt-4 divide-y divide-stone/50">
                {section.links.map((link) => (
                  <li key={link.path} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={link.path}
                      className="group flex items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-sm font-medium text-night group-hover:text-gold transition-colors">
                          {link.label}
                        </span>
                        {link.note && (
                          <p className="text-xs text-mute">{link.note}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <code className="hidden sm:inline text-[11px] text-mute">
                          {link.path}
                        </code>
                        <ArrowRight className="h-3.5 w-3.5 text-mute group-hover:text-gold transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
