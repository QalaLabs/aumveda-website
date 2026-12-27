"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Sparkles, ArrowRight, CheckCircle2, Calendar, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { trackMetaLead } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'

export interface CustomFieldConfig {
  name: string
  label: string
  type: 'select' | 'toggle' | 'number' | 'text' | 'textarea' | 'date' | 'time'
  options?: string[]
  defaultValue?: string
  placeholder?: string
  required?: boolean
  colSpan?: 1 | 2
}

interface LeadMagnetCTAProps {
  tool: string
  result: string
  title?: string
  subtitle?: string
  theme?: 'light' | 'dark' | 'amber'
  goals?: string[]
  defaultGoal?: string
  goalLabel?: string
  customFields?: CustomFieldConfig[]
  source?: string
  ctaText?: string
  successTitle?: string
  successSubtitle?: string
  primaryOffer?: { label: string; href: string }
  secondaryOffer?: { label: string; href: string }
}

const DEFAULT_GOALS = [
  'Nervous System & Burnout',
  'Deep Sleep & Recovery',
  'Vedic Alignment & Timing',
  'Emotional & Trauma Release',
]

export default function LeadMagnetCTA({
  tool,
  result,
  title,
  subtitle,
  theme = 'light',
  goals,
  defaultGoal,
  goalLabel = 'Selected Plan / Focus',
  customFields = [],
  source = 'lead_magnet_cta',
  ctaText = 'Get My Full Report',
  successTitle,
  successSubtitle,
  primaryOffer = { label: 'Book 1:1 Discovery Session', href: '/services' },
  secondaryOffer = { label: 'View Matched Crystals', href: '/shop' },
}: LeadMagnetCTAProps) {
  const goalOptions = useMemo(
    () => (goals && goals.length > 0 ? goals : DEFAULT_GOALS),
    [goals]
  )
  const resolvedDefaultGoal =
    defaultGoal && goalOptions.includes(defaultGoal) ? defaultGoal : goalOptions[0]

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState(resolvedDefaultGoal)
  const [goalManuallyChanged, setGoalManuallyChanged] = useState(false)
  const [customValues, setCustomValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const f of customFields) {
      initial[f.name] = f.defaultValue ?? (f.options?.[0] ?? '')
    }
    return initial
  })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!goalManuallyChanged) {
      setGoal(resolvedDefaultGoal)
    }
  }, [resolvedDefaultGoal, goalManuallyChanged])

  useEffect(() => {
    setCustomValues((prev) => {
      const next = { ...prev }
      for (const f of customFields) {
        if (next[f.name] === undefined) {
          next[f.name] = f.defaultValue ?? (f.options?.[0] ?? '')
        }
      }
      return next
    })
  }, [customFields])

  const metadataPayload = useMemo(() => {
    const entries = Object.entries(customValues).filter(([, v]) => v !== '')
    return entries.length > 0 ? Object.fromEntries(entries) : undefined
  }, [customValues])

  const { draftId, clearDraft } = useLeadDraft({
    enabled: !done,
    tool,
    source,
    data: { name, email, phone, goal, result, metadata: metadataPayload },
  })

  const isDark = theme === 'dark'
  const isAmber = theme === 'amber'

  const inputBase = cn(
    'w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors',
    isDark
      ? 'bg-white/10 border border-white/20 text-white placeholder-white/40 focus:border-gold/40'
      : isAmber
        ? 'bg-amber-900/40 border border-amber-600/40 text-amber-50 placeholder-amber-500 focus:border-amber-400'
        : 'bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-gold/40'
  )

  const selectBase = cn(
    'w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors',
    isDark
      ? 'bg-slate-900 border border-white/20 text-white focus:border-gold/40'
      : isAmber
        ? 'bg-amber-900/60 border border-amber-600/40 text-amber-50 focus:border-amber-400'
        : 'bg-white border border-slate-200 text-slate-900 focus:border-gold/40'
  )

  const labelBase = cn(
    'block text-[10px] font-bold uppercase tracking-wider mb-1',
    isDark ? 'text-white/60' : isAmber ? 'text-amber-200/80' : 'text-slate-500'
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const customSummary = customFields
        .map((f) => {
          const val = customValues[f.name]?.trim()
          return val ? `${f.label}: ${val}` : null
        })
        .filter(Boolean)
        .join(' | ')

      const meta = trackMetaLead({
        leadSource: source,
        tool,
        goal,
        result,
        contentName: result || tool,
        contentCategory: goal,
        customEventName: 'LeadMagnetSubmitted',
      })
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          goal,
          tool,
          result,
          source,
          ...(customSummary ? { message: customSummary } : {}),
          ...(metadataPayload ? { metadata: metadataPayload } : {}),
          draftId,
          eventId: meta.eventId,
          customEventId: meta.customEventId,
          fbp: meta.fbp,
          fbc: meta.fbc,
          eventSourceUrl: meta.eventSourceUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed')
      clearDraft()
      setDone(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className={cn(
        "p-8 rounded-[32px] text-center space-y-5",
        isDark ? "bg-white/10 border border-white/20" : isAmber ? "bg-amber-800/40 border border-amber-600/40" : "bg-gold/10 border border-gold/20"
      )}>
        <CheckCircle2 className={cn("w-10 h-10 mx-auto", isDark ? "text-sage" : isAmber ? "text-amber-300" : "text-night")} />
        <div className="space-y-1.5">
          <p className={cn("font-serif font-bold text-xl", isDark ? "text-white" : isAmber ? "text-amber-50" : "text-slate-900")}>
            {successTitle ?? 'Your personalised report is on its way!'}
          </p>
          <p className={cn("text-sm", isDark ? "text-white/70" : isAmber ? "text-amber-200/80" : "text-slate-600")}>
            {successSubtitle ?? (
              <>
                Sent to <strong>{email}</strong> for your focus on <strong>{goal}</strong>. While you wait, take the next step:
              </>
            )}
          </p>
        </div>

        {/* Bridge / Tripwire Next-Step Offers (Airborne + Ranfort pattern) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Button asChild className="h-11 rounded-xl bg-slate-900 hover:bg-black text-amber-400 font-bold text-xs">
            <Link href={primaryOffer.href}>
              <Calendar className="w-3.5 h-3.5 mr-1.5" /> {primaryOffer.label}
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-xl bg-white/90 text-slate-900 border-slate-200 font-bold text-xs">
            <Link href={secondaryOffer.href}>
              <ShoppingBag className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> {secondaryOffer.label}
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={cn(
      "p-8 rounded-[32px] space-y-5",
      isDark ? "bg-white/5 border border-white/10" : isAmber ? "bg-amber-800/40 border border-amber-600/40" : "bg-gold/10 border border-gold/20"
    )}>
      <div className="space-y-2">
        <div className={cn(
          "inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest",
          isDark ? "text-gold-soft" : isAmber ? "text-amber-300" : "text-night"
        )}>
          <Sparkles className="w-3 h-3" />
          {title ?? 'Get Your Full Report — Free'}
        </div>
        <p className={cn("text-sm leading-relaxed", isDark ? "text-white/70" : isAmber ? "text-amber-200/80" : "text-slate-600")}>
          {subtitle ?? 'Receive a detailed personalised analysis with guidance tailored to your result, delivered to your inbox.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
            className={inputBase}
          />
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email address"
            className={inputBase}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="WhatsApp (optional)"
            className={inputBase}
          />
          <div>
            <label className={labelBase}>{goalLabel}</label>
            <select
              value={goal}
              onChange={e => {
                setGoal(e.target.value)
                setGoalManuallyChanged(true)
              }}
              className={selectBase}
            >
              {goalOptions.map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        {customFields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {customFields.map((field) => {
              const val = customValues[field.name] ?? ''
              const setVal = (v: string) =>
                setCustomValues((prev) => ({ ...prev, [field.name]: v }))

              return (
                <div
                  key={field.name}
                  className={field.colSpan === 2 ? 'sm:col-span-2' : ''}
                >
                  <label className={labelBase}>
                    {field.label}
                    {field.required ? ' *' : ''}
                  </label>

                  {field.type === 'toggle' && field.options ? (
                    <div className="grid grid-cols-2 gap-2">
                      {field.options.map((opt) => {
                        const active = val === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setVal(opt)}
                            className={cn(
                              'px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-center',
                              active
                                ? isDark
                                  ? 'bg-gold/20 border-gold text-white'
                                  : 'bg-night border-night text-white'
                                : isDark
                                  ? 'bg-white/5 border-white/15 text-white/70 hover:bg-white/10'
                                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            )}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  ) : field.type === 'select' && field.options ? (
                    <select
                      required={field.required}
                      value={val}
                      onChange={e => setVal(e.target.value)}
                      className={selectBase}
                    >
                      {field.options.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      required={field.required}
                      rows={2}
                      value={val}
                      onChange={e => setVal(e.target.value)}
                      placeholder={field.placeholder}
                      className={inputBase}
                    />
                  ) : (
                    <input
                      type={field.type}
                      required={field.required}
                      min={field.type === 'number' ? 1 : undefined}
                      value={val}
                      onChange={e => setVal(e.target.value)}
                      placeholder={field.placeholder}
                      className={inputBase}
                    />
                  )}
                </div>
              )
            })}
          </div>
        )}

        {error && <p className="text-destructive text-xs">{error}</p>}
        <Button
          type="submit"
          disabled={loading}
          className={cn(
            "w-full h-12 rounded-xl font-bold text-sm",
            isDark ? "bg-night hover:bg-night text-white" : isAmber ? "bg-amber-500 hover:bg-amber-400 text-white" : "bg-night hover:bg-night text-white"
          )}
        >
          {loading ? 'Sending…' : <><ArrowRight className="w-4 h-4 mr-2" /> {ctaText}</>}
        </Button>
      </form>
      <p className={cn("text-[10px] text-center", isDark ? "text-white/30" : isAmber ? "text-amber-500/60" : "text-slate-400")}>
        No spam. Unsubscribe anytime.
      </p>
    </div>
  )
}
