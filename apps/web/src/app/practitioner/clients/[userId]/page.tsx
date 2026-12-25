'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { ArrowLeft, BookOpen, CheckCircle2, Heart, Sparkles, Sun, FileText, Sliders, Activity } from 'lucide-react'

type Tab = 'checkins' | 'journals' | 'homework' | 'completions' | 'portal' | 'events'

export default function PractitionerClientDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = use(params)
  const [tab, setTab] = useState<Tab>('checkins')
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/practitioner/clients/${userId}`)
      .then((r) => r.json())
      .then((res) => {
        if (!res.ok) setError(res.error || 'Could not load client entries')
        else setData(res.data)
      })
      .catch(() => setError('Failed to load client entries'))
      .finally(() => setLoading(false))
  }, [userId])

  if (loading) {
    return <div className="max-w-5xl h-48 rounded-2xl bg-white/5 animate-pulse" />
  }

  if (error || !data) {
    return (
      <div className="max-w-5xl space-y-4">
        <Link href="/practitioner" className="inline-flex items-center gap-2 text-xs text-white/50 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Clients
        </Link>
        <p className="text-red-400 text-sm">{error || 'Client not found'}</p>
      </div>
    )
  }

  const {
    user,
    profile,
    portalData,
    checkIns = [],
    journals = [],
    homework = [],
    doseCompletions = [],
    routineCompletions = [],
    lessonReflections = [],
    bookings = [],
    eventLog = [],
    sessions = [],
    devices = [],
  } = data

  const tabs: { id: Tab; label: string; count: number; icon: any }[] = [
    { id: 'checkins', label: 'Daily Check-Ins', count: checkIns.length, icon: Heart },
    { id: 'journals', label: 'Journals', count: journals.length, icon: BookOpen },
    { id: 'homework', label: 'Practice Submissions', count: homework.length, icon: CheckCircle2 },
    {
      id: 'completions',
      label: 'Rituals & Reflections',
      count: doseCompletions.length + routineCompletions.length + lessonReflections.length,
      icon: Sun,
    },
    { id: 'portal', label: 'Portal & Bookings', count: bookings.length, icon: Sparkles },
    { id: 'events', label: 'Event Log & Attribution', count: eventLog.length, icon: Activity },
  ]

  return (
    <div className="max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/practitioner" className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> All Clients
          </Link>
          <h1 className="text-2xl font-serif text-white font-bold">{user.name || 'Unnamed Client'}</h1>
          <p className="text-white/40 text-xs mt-1">
            {user.email} · Streak: {profile?.streakDays ?? 0}d · Progress: {profile?.progress ?? 0}%
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/practitioner/notes?userId=${user.id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10"
          >
            <FileText className="w-3.5 h-3.5 text-[#C9A84C]" /> Add Session Note
          </Link>
          <Link
            href="/practitioner/overrides"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C9A84C] text-[#1A0F3C] text-xs font-semibold"
          >
            <Sliders className="w-3.5 h-3.5" /> Set Dose Override
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {tabs.map(({ id, label, count, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === id
                ? 'bg-[#C9A84C] text-[#1A0F3C]'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
            <span className="opacity-70">({count})</span>
          </button>
        ))}
      </div>

      {/* DAILY CHECK-INS */}
      {tab === 'checkins' && (
        <div className="space-y-4">
          {checkIns.length === 0 ? (
            <p className="text-white/30 text-sm py-10 text-center">No daily check-ins recorded by this client yet.</p>
          ) : (
            checkIns.map((ci: any) => (
              <div key={ci.id} className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#C9A84C] font-semibold">
                    {new Date(ci.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-white/40">
                    {ci.completedAt ? 'Completed' : 'Draft'} · Affirmations: {ci.affirmationsDone ? 'Yes' : 'No'} · Routines: {ci.routinesDone ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-white/80">
                  {ci.consciousThoughts && (
                    <div className="bg-black/20 rounded-xl p-3">
                      <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Conscious Thoughts</span>
                      {ci.consciousThoughts}
                    </div>
                  )}
                  {ci.gratitude && (
                    <div className="bg-black/20 rounded-xl p-3">
                      <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Gratitude</span>
                      {ci.gratitude}
                    </div>
                  )}
                  {ci.habitNote && (
                    <div className="bg-black/20 rounded-xl p-3">
                      <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Habit Note</span>
                      {ci.habitNote}
                    </div>
                  )}
                  {ci.beliefNote && (
                    <div className="bg-black/20 rounded-xl p-3">
                      <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Belief Note</span>
                      {ci.beliefNote}
                    </div>
                  )}
                  {ci.journalNote && (
                    <div className="bg-black/20 rounded-xl p-3 md:col-span-2">
                      <span className="text-white/40 block mb-1 uppercase tracking-wider text-[10px]">Reflection</span>
                      {ci.journalNote}
                    </div>
                  )}
                </div>
                {Array.isArray(ci.emotions) && ci.emotions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {ci.emotions.map((em: string) => (
                      <span key={em} className="px-2.5 py-0.5 rounded-full bg-[#C9A84C]/15 text-[#C9A84C] text-[10px]">
                        {em}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* JOURNALS */}
      {tab === 'journals' && (
        <div className="space-y-4">
          {journals.length === 0 ? (
            <p className="text-white/30 text-sm py-10 text-center">No journal entries created by this client yet.</p>
          ) : (
            journals.map((j: any) => (
              <div key={j.id} className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <h3 className="text-white font-semibold text-base">{j.title || 'Untitled Entry'}</h3>
                  <span className="text-white/40">
                    {new Date(j.createdAt).toLocaleDateString('en-IN')} {j.mood ? `· Mood ${j.mood}/5` : ''}
                  </span>
                </div>
                <p className="text-white/75 text-sm leading-relaxed whitespace-pre-line">{j.body}</p>
                {j.aiReflection && (
                  <div className="mt-3 p-3 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-xs text-[#E8D5A3]">
                    <span className="font-semibold block mb-1">AI Somatic Reflection</span>
                    {j.aiReflection}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* HOMEWORK */}
      {tab === 'homework' && (
        <div className="space-y-4">
          {homework.length === 0 ? (
            <p className="text-white/30 text-sm py-10 text-center">No practice submissions yet.</p>
          ) : (
            homework.map((hw: any) => (
              <div key={hw.id} className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-semibold">{hw.title}</h3>
                  <span className="text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded bg-[#C9A84C]/20 text-[#C9A84C]">
                    {hw.status}
                  </span>
                </div>
                {hw.description && <p className="text-white/50 text-xs">{hw.description}</p>}
                {hw.submissionText && (
                  <div className="bg-black/30 rounded-xl p-3 text-xs text-white/85">
                    <span className="text-[#C9A84C] font-semibold block mb-1">Client Submission:</span>
                    {hw.submissionText}
                  </div>
                )}
                {hw.submissionUrl && (
                  <a href={hw.submissionUrl} target="_blank" rel="noreferrer" className="text-xs text-[#C9A84C] underline">
                    {hw.submissionUrl}
                  </a>
                )}
                {hw.reviewNote && <p className="text-xs text-emerald-300">Healer Note: {hw.reviewNote}</p>}
              </div>
            ))
          )}
        </div>
      )}

      {/* RITUALS & REFLECTIONS */}
      {tab === 'completions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">
              Daily Dose Completions ({doseCompletions.length})
            </h3>
            {doseCompletions.map((dc: any) => (
              <div key={dc.id} className="text-xs border-b border-white/5 pb-2">
                <p className="text-white font-medium">{dc.dose?.title || `Dose #${dc.doseId}`}</p>
                <p className="text-white/40">{new Date(dc.completedAt).toLocaleString()}</p>
              </div>
            ))}
            {doseCompletions.length === 0 && <p className="text-white/30 text-xs">None yet.</p>}
          </div>

          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">
              Dinacharya Completions ({routineCompletions.length})
            </h3>
            {routineCompletions.map((rc: any) => (
              <div key={rc.id} className="text-xs border-b border-white/5 pb-2">
                <p className="text-white font-medium">{rc.routineItem?.title || 'Ritual'}</p>
                <p className="text-white/40">
                  {rc.dateKey} · {rc.routineItem?.period}
                </p>
              </div>
            ))}
            {routineCompletions.length === 0 && <p className="text-white/30 text-xs">None yet.</p>}
          </div>

          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">
              Course Lesson Reflections ({lessonReflections.length})
            </h3>
            {lessonReflections.map((lr: any) => (
              <div key={lr.id} className="text-xs border-b border-white/5 pb-2 space-y-1">
                <p className="text-white font-medium">{lr.lesson?.title || 'Lesson'}</p>
                <p className="text-white/70">{lr.reflectionText}</p>
                <p className="text-white/40">{new Date(lr.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
            {lessonReflections.length === 0 && <p className="text-white/30 text-xs">None yet.</p>}
          </div>
        </div>
      )}

      {/* PORTAL & BOOKINGS */}
      {tab === 'portal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">Portal Assessment</h3>
            {portalData ? (
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-white/40">Archetype / Profile</dt>
                  <dd className="text-white">{portalData.archetype || portalData.profileResult || '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-white/40">Chakra</dt>
                  <dd className="text-white">{portalData.chakraSelected || '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-white/40">Birth Details</dt>
                  <dd className="text-white">
                    {[portalData.birthDate, portalData.birthTime, portalData.birthCity].filter(Boolean).join(' · ') || '—'}
                  </dd>
                </div>
                {portalData.intentionText && (
                  <div className="pt-2 border-t border-white/10">
                    <dt className="text-white/40 mb-1">Intention</dt>
                    <dd className="text-white/80">{portalData.intentionText}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-white/30 text-xs">Portal assessment not completed.</p>
            )}
          </div>

          <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">
              Bookings ({bookings.length})
            </h3>
            {bookings.map((b: any) => (
              <div key={b.id} className="text-xs border-b border-white/5 pb-2 flex justify-between">
                <div>
                  <p className="text-white font-medium">{b.serviceType}</p>
                  <p className="text-white/40">{new Date(b.bookingDatetime).toLocaleString()}</p>
                </div>
                <span className="text-[#C9A84C] uppercase text-[10px]">{b.status}</span>
              </div>
            ))}
            {bookings.length === 0 && <p className="text-white/30 text-xs">No bookings yet.</p>}
          </div>
        </div>
      )}

      {/* EVENT LOG & ATTRIBUTION */}
      {tab === 'events' && (
        <div className="space-y-6">
          {(devices.length > 0 || sessions.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-2">
                <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">
                  Known Devices ({devices.length})
                </h3>
                {devices.map((d: any) => (
                  <div key={d.id} className="text-xs flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-white/80">{d.deviceName || `${d.browser} on ${d.os}`}</span>
                    <span className="text-white/40 font-mono">
                      {d.lastIpAddress || '—'} · {d.loginCount}x
                    </span>
                  </div>
                ))}
                {devices.length === 0 && <p className="text-white/30 text-xs">No devices recorded.</p>}
              </div>

              <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-2">
                <h3 className="text-xs uppercase tracking-widest text-[#C9A84C] font-semibold">
                  Recent Sessions ({sessions.length})
                </h3>
                {sessions.slice(0, 5).map((s: any) => (
                  <div key={s.id} className="text-xs flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-white/80">
                      {[s.city, s.country].filter(Boolean).join(', ') || s.ipAddress || 'Unknown'} · {s.landingPath || '/'}
                    </span>
                    <span className="text-white/40 font-mono">
                      {s.pageViewsCount}pv / {s.eventsCount}ev
                    </span>
                  </div>
                ))}
                {sessions.length === 0 && <p className="text-white/30 text-xs">No sessions recorded.</p>}
              </div>
            </div>
          )}

          <div className="space-y-3">
          {eventLog.map((ev: any) => {
            const p = (ev.payload || {}) as Record<string, any>
            const dev = (p.device || {}) as Record<string, any>
            const loc = (p.location || {}) as Record<string, any>
            const touch = (p.lastTouch || p.firstTouch || {}) as Record<string, any>
            const locStr = [loc.city, loc.region, loc.country].filter(Boolean).join(', ')
            const devStr = [dev.deviceType, dev.os, dev.browser].filter(Boolean).join(' · ')
            return (
              <div key={ev.id} className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-sm">{ev.eventName}</span>
                    {p.roleUserId && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C9A84C]/15 text-[#C9A84C] font-mono">
                        {p.roleUserId}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-white/40 font-mono">
                    {p.localDate || new Date(ev.createdAt).toISOString().slice(0, 10)} · {new Date(ev.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/50">
                  {devStr && <span>Device: {devStr}</span>}
                  {p.madid && <span className="font-mono">MADID: {p.madid}</span>}
                  {(locStr || ev.ipAddress) && <span>Location: {locStr || ev.ipAddress}</span>}
                  {touch.fbclid && <span className="font-mono text-sky-300">fbclid: {touch.fbclid}</span>}
                  {touch.gclid && <span className="font-mono text-emerald-300">gclid: {touch.gclid}</span>}
                  {touch.utm_source && <span>UTM: {touch.utm_source}{touch.utm_campaign ? ` / ${touch.utm_campaign}` : ''}</span>}
                </div>
              </div>
            )
          })}
          {eventLog.length === 0 && (
            <p className="text-white/30 text-xs">No tracked events recorded for this user yet.</p>
          )}
          </div>
        </div>
      )}
    </div>
  )
}
