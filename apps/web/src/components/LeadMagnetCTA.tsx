"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Sparkles, ArrowRight, CheckCircle2, Calendar, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { trackMetaLead } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'

interface LeadMagnetCTAProps {
  tool: string
  result: string
  title?: string
  subtitle?: string
  theme?: 'light' | 'dark' | 'amber'
}

const GOALS = [
  'Nervous System & Burnout',
  'Deep Sleep & Recovery',
  'Vedic Alignment & Timing',
  'Emotional & Trauma Release',
]

export default function LeadMagnetCTA({ tool, result, title, subtitle, theme = 'light' }: LeadMagnetCTAProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState(GOALS[0])
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const { draftId, clearDraft } = useLeadDraft({
    enabled: !done,
    tool,
    source: 'lead_magnet_cta',
    data: { name, email, phone, goal, result },
  })

  const isDark = theme === 'dark'
  const isAmber = theme === 'amber'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const meta = trackMetaLead({
        leadSource: 'lead_magnet_cta',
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
          source: 'lead_magnet_cta',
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
            Your personalised Neuro-Vedic report is on its way!
          </p>
          <p className={cn("text-sm", isDark ? "text-white/70" : isAmber ? "text-amber-200/80" : "text-slate-600")}>
            Sent to <strong>{email}</strong> for your focus on <strong>{goal}</strong>. While you wait, take the next step:
          </p>
        </div>

        {/* Bridge / Tripwire Next-Step Offers (Airborne + Ranfort pattern) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Button asChild className="h-11 rounded-xl bg-slate-900 hover:bg-black text-amber-400 font-bold text-xs">
            <Link href="/services">
              <Calendar className="w-3.5 h-3.5 mr-1.5" /> Book 1:1 Discovery Session
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-xl bg-white/90 text-slate-900 border-slate-200 font-bold text-xs">
            <Link href="/shop">
              <ShoppingBag className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> View Matched Crystals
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
        <input
          type="text"
          required
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Your name"
          className={cn(
            "w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors",
            isDark ? "bg-white/10 border border-white/20 text-white placeholder-white/40 focus:border-gold/40" : isAmber ? "bg-amber-900/40 border border-amber-600/40 text-amber-50 placeholder-amber-500 focus:border-amber-400" : "bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-gold/40"
          )}
        />
        <input
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email address"
          className={cn(
            "w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors",
            isDark ? "bg-white/10 border border-white/20 text-white placeholder-white/40 focus:border-gold/40" : isAmber ? "bg-amber-900/40 border border-amber-600/40 text-amber-50 placeholder-amber-500 focus:border-amber-400" : "bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-gold/40"
          )}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="WhatsApp (optional)"
            className={cn(
              "w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors",
              isDark ? "bg-white/10 border border-white/20 text-white placeholder-white/40 focus:border-gold/40" : isAmber ? "bg-amber-900/40 border border-amber-600/40 text-amber-50 placeholder-amber-500 focus:border-amber-400" : "bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-gold/40"
            )}
          />
          <select
            value={goal}
            onChange={e => setGoal(e.target.value)}
            className={cn(
              "w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors",
              isDark ? "bg-slate-900 border border-white/20 text-white focus:border-gold/40" : isAmber ? "bg-amber-900/60 border border-amber-600/40 text-amber-50 focus:border-amber-400" : "bg-white border border-slate-200 text-slate-900 focus:border-gold/40"
            )}
          >
            {GOALS.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        {error && <p className="text-destructive text-xs">{error}</p>}
        <Button
          type="submit"
          disabled={loading}
          className={cn(
            "w-full h-12 rounded-xl font-bold text-sm",
            isDark ? "bg-night hover:bg-night text-white" : isAmber ? "bg-amber-500 hover:bg-amber-400 text-white" : "bg-night hover:bg-night text-white"
          )}
        >
          {loading ? 'Sending…' : <><ArrowRight className="w-4 h-4 mr-2" /> Get My Full Report</>}
        </Button>
      </form>
      <p className={cn("text-[10px] text-center", isDark ? "text-white/30" : isAmber ? "text-amber-500/60" : "text-slate-400")}>
        No spam. Unsubscribe anytime.
      </p>
    </div>
  )
}
