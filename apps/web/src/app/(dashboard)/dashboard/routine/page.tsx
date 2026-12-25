'use client'

import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Sun, CloudSun, Moon, Sparkles, Info } from 'lucide-react'
import RoutineItem from '@/components/RoutineItem'
import { showError, showSuccess } from '@/utils/toast'
import Topbar from '../../_components/Topbar'
import { trackPortalAction } from '@/lib/tracking/meta-pixel'

type RoutineEntry = {
  id: string
  period: string
  title: string
  time: string
  description: string
  completed: boolean
}

export default function RoutinePage() {
  const [items, setItems] = useState<RoutineEntry[]>([])
  const [isPersonalized, setIsPersonalized] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/routine')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.items)) {
          setItems(data.items)
          setIsPersonalized(Boolean(data.isPersonalized))
        }
      })
      .catch(() => showError('Could not load your Dinacharya routine.'))
      .finally(() => setLoading(false))
  }, [])

  const toggleItem = async (id: string) => {
    const target = items.find((i) => i.id === id)
    if (!target) return
    const nextCompleted = !target.completed

    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, completed: nextCompleted } : i)))
    if (nextCompleted) showSuccess('Ritual completed!')

    try {
      const res = await fetch('/api/dashboard/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ routineItemId: id, completed: nextCompleted }),
      })
      if (!res.ok) throw new Error('Save failed')
      trackPortalAction({
        workspace: 'client_sanctuary',
        action: nextCompleted ? 'routine_completed' : 'routine_unchecked',
        category: 'dinacharya_routine',
        label: target.title,
        customEventName: 'SanctuaryRoutineToggled',
      })
    } catch {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, completed: !nextCompleted } : i)))
      showError('Could not save completion.')
    }
  }

  const morning = items.filter((i) => i.period === 'morning')
  const afternoon = items.filter((i) => i.period === 'afternoon')
  const evening = items.filter((i) => i.period === 'evening')
  const progress = items.length > 0 ? Math.round((items.filter((i) => i.completed).length / items.length) * 100) : 0

  return (
    <>
      <Topbar title="Dinacharya" />
      <div className="px-4 lg:px-8 py-6 max-w-4xl mx-auto space-y-10">
        <div className="flex justify-between items-center gap-4">
          <div>
            <p className="text-slate-500 font-medium">Your Daily Ayurvedic Routine for Balance.</p>
            {isPersonalized && (
              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                Customized by Your Coach
              </span>
            )}
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Daily Progress</span>
              <p className="text-xl font-black text-primary">{progress}%</p>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-secondary" />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-100 text-center text-slate-500">
            Your coach has not published any Dinacharya rituals yet.
          </div>
        ) : (
          <>
            {morning.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                    <Sun className="w-5 h-5 text-amber-500" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Morning Rituals</h2>
                  <Badge variant="secondary" className="ml-auto bg-amber-50 text-amber-700 border-none">Sunrise – 10 AM</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {morning.map((item) => (
                    <RoutineItem key={item.id} {...item} onToggle={() => toggleItem(item.id)} />
                  ))}
                </div>
              </section>
            )}

            {afternoon.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <CloudSun className="w-5 h-5 text-blue-500" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Afternoon Flow</h2>
                  <Badge variant="secondary" className="ml-auto bg-blue-50 text-blue-700 border-none">10 AM – 6 PM</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {afternoon.map((item) => (
                    <RoutineItem key={item.id} {...item} onToggle={() => toggleItem(item.id)} />
                  ))}
                </div>
              </section>
            )}

            {evening.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Moon className="w-5 h-5 text-indigo-500" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Evening Wind-down</h2>
                  <Badge variant="secondary" className="ml-auto bg-indigo-50 text-indigo-700 border-none">6 PM – Sleep</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {evening.map((item) => (
                    <RoutineItem key={item.id} {...item} onToggle={() => toggleItem(item.id)} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <div className="p-6 rounded-3xl bg-slate-900 text-white flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center shrink-0">
            <Info className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">Why follow a routine?</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              In Ayurveda, consistency is the key to health. Following the natural rhythms of the day (Dinacharya) helps regulate your biological clock, improves digestion, and reduces stress.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
