'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Trash2, CheckCircle2, Sparkles, BookOpen, Sun, Utensils, Moon } from 'lucide-react'
import { showSuccess, showError } from '@/utils/toast'
import { trackPortalAction } from '@/lib/tracking/meta-pixel'

type Tab = 'homework' | 'dose_cosmic' | 'routine' | 'food' | 'resources'

interface ClientOption {
  id: string
  name: string
  email: string
}

export default function PractitionerSanctuaryPage() {
  const [tab, setTab] = useState<Tab>('homework')
  const [clients, setClients] = useState<ClientOption[]>([])
  const [data, setData] = useState<{
    homework: any[]
    dailyDoses: any[]
    cosmicNotes: any[]
    routineItems: any[]
    foodGuides: any[]
    resources: any[]
  }>({
    homework: [],
    dailyDoses: [],
    cosmicNotes: [],
    routineItems: [],
    foodGuides: [],
    resources: [],
  })
  const [loading, setLoading] = useState(true)

  // Homework form
  const [hwUserId, setHwUserId] = useState('')
  const [hwTitle, setHwTitle] = useState('')
  const [hwDesc, setHwDesc] = useState('')
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})

  // Daily Dose form
  const [doseTitle, setDoseTitle] = useState('')
  const [dosePrompt, setDosePrompt] = useState('')
  const [doseDuration, setDoseDuration] = useState(300)
  const [doseChakra, setDoseChakra] = useState('heart')

  // Cosmic Note form
  const [cosmicTitle, setCosmicTitle] = useState('')
  const [cosmicBody, setCosmicBody] = useState('')

  // Routine form
  const [rtUserId, setRtUserId] = useState('')
  const [rtPeriod, setRtPeriod] = useState('morning')
  const [rtTitle, setRtTitle] = useState('')
  const [rtTime, setRtTime] = useState('6:30 AM')
  const [rtDesc, setRtDesc] = useState('')

  // Food Guide form
  const [fgUserId, setFgUserId] = useState('')
  const [fgDosha, setFgDosha] = useState('Vata')
  const [fgTitle, setFgTitle] = useState('')
  const [fgSubtitle, setFgSubtitle] = useState('')
  const [fgFavor, setFgFavor] = useState('')
  const [fgAvoid, setFgAvoid] = useState('')
  const [fgGuidelines, setFgGuidelines] = useState('')

  // Resource form
  const [resUserId, setResUserId] = useState('')
  const [resType, setResType] = useState('article')
  const [resTitle, setResTitle] = useState('')
  const [resCategory, setResCategory] = useState('somatic')
  const [resDuration, setResDuration] = useState('5 min read')
  const [resDesc, setResDesc] = useState('')
  const [resMediaUrl, setResMediaUrl] = useState('')
  const [resBody, setResBody] = useState('')

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [cRes, sRes] = await Promise.all([
        fetch('/api/practitioner/clients').then((r) => r.json()),
        fetch('/api/practitioner/sanctuary').then((r) => r.json()),
      ])
      setClients(cRes.data ?? [])
      if (sRes.data) setData(sRes.data)
    } catch {
      showError('Failed to load Sanctuary Studio data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  async function saveEntity(entity: string, payload: Record<string, unknown>, successMsg: string) {
    try {
      const res = await fetch('/api/practitioner/sanctuary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity, payload }),
      })
      const json = await res.json()
      if (!res.ok || !json.ok) {
        showError(json.error || 'Could not save.')
        return false
      }
      showSuccess(successMsg)
      trackPortalAction({
        workspace: 'coach_portal',
        action: `sanctuary_${entity}_saved`,
        category: 'sanctuary_studio',
        label: entity,
        customEventName: 'CoachSanctuaryUpdated',
        upgradeClarity: true,
      })
      await loadAll()
      return true
    } catch {
      showError('Network error while saving.')
      return false
    }
  }

  async function deleteEntity(entity: string, id: string | number) {
    try {
      const res = await fetch('/api/practitioner/sanctuary', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity, id }),
      })
      if (!res.ok) {
        showError('Could not delete item.')
        return
      }
      showSuccess('Deleted.')
      await loadAll()
    } catch {
      showError('Network error while deleting.')
    }
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'homework', label: 'Practice & Homework', icon: CheckCircle2 },
    { id: 'dose_cosmic', label: 'Daily Dose & Cosmic Note', icon: Moon },
    { id: 'routine', label: 'Dinacharya Routine', icon: Sun },
    { id: 'food', label: 'Food Guide (Ahara)', icon: Utensils },
    { id: 'resources', label: 'Resources & Audio', icon: BookOpen },
  ]

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <div className="flex items-center gap-2 text-[#C9A84C] text-xs uppercase tracking-widest font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5" /> Client Sanctuary CMS
        </div>
        <h1 className="text-2xl font-serif text-white font-bold">Sanctuary Studio</h1>
        <p className="text-white/40 text-sm mt-1">
          Control all Client Sanctuary content, rituals, food guides, cosmic notes, and assigned practices from the database.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              tab === id
                ? 'bg-[#C9A84C] text-[#1A0F3C]'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-40 rounded-2xl bg-white/5 animate-pulse" />
      ) : (
        <>
          {/* TAB 1: HOMEWORK & PRACTICE */}
          {tab === 'homework' && (
            <div className="space-y-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!hwUserId || !hwTitle) return
                  const ok = await saveEntity(
                    'homework',
                    { userId: hwUserId, title: hwTitle, description: hwDesc },
                    'Practice offered to client.'
                  )
                  if (ok) {
                    setHwTitle('')
                    setHwDesc('')
                  }
                }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-4"
              >
                <h2 className="text-white font-semibold">Offer Practice / Homework to Client</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select
                    value={hwUserId}
                    onChange={(e) => setHwUserId(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-3 text-white text-sm"
                  >
                    <option value="">Select client...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.email}
                      </option>
                    ))}
                  </select>
                  <input
                    value={hwTitle}
                    onChange={(e) => setHwTitle(e.target.value)}
                    placeholder="Practice title..."
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm"
                  />
                </div>
                <textarea
                  value={hwDesc}
                  onChange={(e) => setHwDesc(e.target.value)}
                  rows={2}
                  placeholder="Guidance / instructions for the client..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm"
                />
                <button
                  type="submit"
                  disabled={!hwUserId || !hwTitle}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A84C] text-[#1A0F3C] font-semibold text-sm disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" /> Assign Practice
                </button>
              </form>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-widest text-white/40 font-semibold">
                  Assigned & Submitted Practices ({data.homework.length})
                </h3>
                {data.homework.map((hw) => (
                  <div key={hw.id} className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-[#C9A84C]/20 text-[#C9A84C] font-semibold">
                          {hw.status}
                        </span>
                        <h4 className="text-white font-semibold mt-1">{hw.title}</h4>
                        <p className="text-white/40 text-xs">
                          Client: {hw.user?.name || hw.user?.email || hw.userId}
                        </p>
                        {hw.description && <p className="text-white/60 text-sm mt-1">{hw.description}</p>}
                      </div>
                      <button
                        onClick={() => deleteEntity('homework', hw.id)}
                        className="text-white/30 hover:text-red-400 p-1"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {hw.submissionText && (
                      <div className="bg-black/30 rounded-xl p-3 text-xs text-white/80 space-y-1">
                        <span className="text-[#C9A84C] font-semibold block">Client Reflection:</span>
                        <p>{hw.submissionText}</p>
                      </div>
                    )}
                    {hw.status !== 'reviewed' && (
                      <div className="flex gap-2">
                        <input
                          value={reviewNotes[hw.id] ?? ''}
                          onChange={(e) => setReviewNotes((p) => ({ ...p, [hw.id]: e.target.value }))}
                          placeholder="Write healer feedback..."
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs"
                        />
                        <button
                          onClick={() =>
                            saveEntity(
                              'homework',
                              { id: hw.id, action: 'review', reviewNote: reviewNotes[hw.id] || 'Received with warmth.' },
                              'Marked as reviewed.'
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30"
                        >
                          Mark Reviewed
                        </button>
                      </div>
                    )}
                    {hw.reviewNote && (
                      <p className="text-xs text-emerald-300/80">Healer Note: {hw.reviewNote}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: DAILY DOSE & COSMIC NOTE */}
          {tab === 'dose_cosmic' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    if (!doseTitle || !dosePrompt) return
                    const ok = await saveEntity(
                      'dailyDose',
                      { title: doseTitle, promptText: dosePrompt, durationSec: doseDuration, chakra: doseChakra, isActive: true },
                      'Daily Dose published.'
                    )
                    if (ok) {
                      setDoseTitle('')
                      setDosePrompt('')
                    }
                  }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-4"
                >
                  <h2 className="text-white font-semibold">Publish Global Daily Dose</h2>
                  <input
                    value={doseTitle}
                    onChange={(e) => setDoseTitle(e.target.value)}
                    placeholder="Ritual title..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                  <textarea
                    value={dosePrompt}
                    onChange={(e) => setDosePrompt(e.target.value)}
                    rows={3}
                    placeholder="Somatic / breathwork prompt..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      value={doseDuration}
                      onChange={(e) => setDoseDuration(Number(e.target.value))}
                      placeholder="Duration (sec)"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                    />
                    <input
                      value={doseChakra}
                      onChange={(e) => setDoseChakra(e.target.value)}
                      placeholder="Chakra (e.g. heart)"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                    />
                  </div>
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#C9A84C] text-[#1A0F3C] font-semibold text-sm">
                    Publish Daily Dose
                  </button>
                </form>

                <div className="space-y-2">
                  {data.dailyDoses.map((d) => (
                    <div key={d.id} className="bg-white/5 rounded-xl p-4 border border-white/10 flex justify-between items-start gap-3">
                      <div>
                        <p className="text-white font-medium text-sm">{d.title}</p>
                        <p className="text-white/40 text-xs mt-1">{d.promptText?.slice(0, 120)}</p>
                      </div>
                      <button onClick={() => deleteEntity('dailyDose', d.id)} className="text-white/30 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    if (!cosmicTitle || !cosmicBody) return
                    const ok = await saveEntity(
                      'cosmicNote',
                      { title: cosmicTitle, body: cosmicBody, isPublished: true },
                      'Cosmic Note published.'
                    )
                    if (ok) {
                      setCosmicTitle('')
                      setCosmicBody('')
                    }
                  }}
                  className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-4"
                >
                  <h2 className="text-white font-semibold">Publish Weekly Cosmic Note</h2>
                  <input
                    value={cosmicTitle}
                    onChange={(e) => setCosmicTitle(e.target.value)}
                    placeholder="Cosmic Weather title..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                  <textarea
                    value={cosmicBody}
                    onChange={(e) => setCosmicBody(e.target.value)}
                    rows={4}
                    placeholder="Weekly guidance for all Sanctuary clients..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#C9A84C] text-[#1A0F3C] font-semibold text-sm">
                    Publish Cosmic Note
                  </button>
                </form>

                <div className="space-y-2">
                  {data.cosmicNotes.map((n) => (
                    <div key={n.id} className="bg-white/5 rounded-xl p-4 border border-white/10 flex justify-between items-start gap-3">
                      <div>
                        <p className="text-white font-medium text-sm">{n.title}</p>
                        <p className="text-white/40 text-xs mt-1">{n.body?.slice(0, 120)}</p>
                      </div>
                      <button onClick={() => deleteEntity('cosmicNote', n.id)} className="text-white/30 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DINACHARYA ROUTINE */}
          {tab === 'routine' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!rtTitle) return
                  const ok = await saveEntity(
                    'routineItem',
                    { userId: rtUserId || null, period: rtPeriod, title: rtTitle, timeLabel: rtTime, description: rtDesc },
                    'Routine ritual saved.'
                  )
                  if (ok) {
                    setRtTitle('')
                    setRtDesc('')
                  }
                }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-4"
              >
                <h2 className="text-white font-semibold">Add Dinacharya Routine Item</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select
                    value={rtUserId}
                    onChange={(e) => setRtUserId(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  >
                    <option value="">All Clients (Global Default)</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        Client: {c.name || c.email}
                      </option>
                    ))}
                  </select>
                  <select
                    value={rtPeriod}
                    onChange={(e) => setRtPeriod(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  >
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                  <input
                    value={rtTime}
                    onChange={(e) => setRtTime(e.target.value)}
                    placeholder="e.g. 6:30 AM"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <input
                  value={rtTitle}
                  onChange={(e) => setRtTitle(e.target.value)}
                  placeholder="Ritual title..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                />
                <input
                  value={rtDesc}
                  onChange={(e) => setRtDesc(e.target.value)}
                  placeholder="Short description..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#C9A84C] text-[#1A0F3C] font-semibold text-sm">
                  Add Routine Item
                </button>
              </form>

              <div className="space-y-2">
                {data.routineItems.map((item) => (
                  <div key={item.id} className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#C9A84C] font-semibold">
                        {item.period} · {item.timeLabel} · {item.userId ? `Client ${item.userId.slice(0, 8)}` : 'Global'}
                      </span>
                      <p className="text-white font-medium text-sm">{item.title}</p>
                      <p className="text-white/40 text-xs">{item.description}</p>
                    </div>
                    <button onClick={() => deleteEntity('routineItem', item.id)} className="text-white/30 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: FOOD GUIDE */}
          {tab === 'food' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!fgTitle) return
                  const ok = await saveEntity(
                    'foodGuide',
                    {
                      userId: fgUserId || null,
                      dosha: fgDosha,
                      title: fgTitle,
                      subtitle: fgSubtitle,
                      favorItems: fgFavor.split(',').map((s) => s.trim()).filter(Boolean),
                      avoidItems: fgAvoid.split(',').map((s) => s.trim()).filter(Boolean),
                      guidelines: fgGuidelines.split('\n').map((s) => s.trim()).filter(Boolean),
                    },
                    'Food guide saved.'
                  )
                  if (ok) {
                    setFgTitle('')
                    setFgSubtitle('')
                    setFgFavor('')
                    setFgAvoid('')
                    setFgGuidelines('')
                  }
                }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-4"
              >
                <h2 className="text-white font-semibold">Add / Customize Ayurvedic Food Guide</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select
                    value={fgUserId}
                    onChange={(e) => setFgUserId(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  >
                    <option value="">All Clients (Global)</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        Client: {c.name || c.email}
                      </option>
                    ))}
                  </select>
                  <select
                    value={fgDosha}
                    onChange={(e) => setFgDosha(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  >
                    <option value="Vata">Vata</option>
                    <option value="Pitta">Pitta</option>
                    <option value="Kapha">Kapha</option>
                    <option value="Universal">Universal</option>
                  </select>
                  <input
                    value={fgTitle}
                    onChange={(e) => setFgTitle(e.target.value)}
                    placeholder="Section title..."
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <input
                  value={fgSubtitle}
                  onChange={(e) => setFgSubtitle(e.target.value)}
                  placeholder="Subtitle / overview..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    value={fgFavor}
                    onChange={(e) => setFgFavor(e.target.value)}
                    placeholder="Favor foods (comma-separated)"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                  <input
                    value={fgAvoid}
                    onChange={(e) => setFgAvoid(e.target.value)}
                    placeholder="Reduce foods (comma-separated)"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <textarea
                  value={fgGuidelines}
                  onChange={(e) => setFgGuidelines(e.target.value)}
                  rows={2}
                  placeholder="Universal guidelines (one per line, optional)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#C9A84C] text-[#1A0F3C] font-semibold text-sm">
                  Save Food Guide
                </button>
              </form>

              <div className="space-y-2">
                {data.foodGuides.map((g) => (
                  <div key={g.id} className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#C9A84C] font-semibold">
                        {g.dosha} · {g.userId ? `Client ${g.userId.slice(0, 8)}` : 'Global'}
                      </span>
                      <p className="text-white font-medium text-sm">{g.title}</p>
                    </div>
                    <button onClick={() => deleteEntity('foodGuide', g.id)} className="text-white/30 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: RESOURCES & AUDIO */}
          {tab === 'resources' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!resTitle) return
                  const ok = await saveEntity(
                    'resource',
                    {
                      userId: resUserId || null,
                      type: resType,
                      title: resTitle,
                      category: resCategory,
                      durationLabel: resDuration,
                      description: resDesc,
                      mediaUrl: resMediaUrl || null,
                      contentBody: resBody || null,
                      isPublished: true,
                    },
                    'Resource published.'
                  )
                  if (ok) {
                    setResTitle('')
                    setResDesc('')
                    setResMediaUrl('')
                    setResBody('')
                  }
                }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-4"
              >
                <h2 className="text-white font-semibold">Publish Sanctuary Resource / Audio Ritual</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select
                    value={resUserId}
                    onChange={(e) => setResUserId(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  >
                    <option value="">All Clients (Global)</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        Client: {c.name || c.email}
                      </option>
                    ))}
                  </select>
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value)}
                    className="bg-[#1A0F3C] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  >
                    <option value="article">Article / Blueprint</option>
                    <option value="audio">Audio Ritual</option>
                  </select>
                  <input
                    value={resDuration}
                    onChange={(e) => setResDuration(e.target.value)}
                    placeholder="e.g. 8 min read / 12 mins"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Resource title..."
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                  <input
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value)}
                    placeholder="Category (somatic, breathwork, energy)"
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                </div>
                <input
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                  placeholder="Short summary..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                />
                {resType === 'audio' ? (
                  <input
                    value={resMediaUrl}
                    onChange={(e) => setResMediaUrl(e.target.value)}
                    placeholder="Audio MP3/M4A URL (optional)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                ) : (
                  <textarea
                    value={resBody}
                    onChange={(e) => setResBody(e.target.value)}
                    rows={3}
                    placeholder="Full article text (optional)"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm"
                  />
                )}
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#C9A84C] text-[#1A0F3C] font-semibold text-sm">
                  Publish Resource
                </button>
              </form>

              <div className="space-y-2">
                {data.resources.map((r) => (
                  <div key={r.id} className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#C9A84C] font-semibold">
                        {r.type} · {r.category} · {r.durationLabel}
                      </span>
                      <p className="text-white font-medium text-sm">{r.title}</p>
                      <p className="text-white/40 text-xs">{r.description}</p>
                    </div>
                    <button onClick={() => deleteEntity('resource', r.id)} className="text-white/30 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
