import Link from 'next/link'
import { requireSession } from '@/lib/session'
import { prisma } from '@aumveda/db'
import { Button } from '@/components/ui/button'
import { Utensils, Leaf, Flame, Droplets, ArrowLeft } from 'lucide-react'
import Topbar from '../../_components/Topbar'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Ayurvedic Food Guide | AUMVEDA' }

const DOSHA_STYLE: Record<string, { color: string; textColor: string; icon: string }> = {
  Vata: { color: 'bg-violet-50 border-violet-100', textColor: 'text-violet-700', icon: '🌬️' },
  Pitta: { color: 'bg-amber-50 border-amber-100', textColor: 'text-amber-700', icon: '🔥' },
  Kapha: { color: 'bg-emerald-50 border-emerald-100', textColor: 'text-emerald-700', icon: '🌊' },
}

export default async function FoodGuidePage() {
  const session = await requireSession()
  const userId = session.user.id

  const clientGuides = await prisma.sanctuaryFoodGuide.findMany({
    where: { userId, isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  const guides =
    clientGuides.length > 0
      ? clientGuides
      : await prisma.sanctuaryFoodGuide.findMany({
          where: { userId: null, isActive: true },
          orderBy: { sortOrder: 'asc' },
        })

  const universal = guides.find((g) => g.dosha === 'Universal')
  const doshaGuides = guides.filter((g) => g.dosha !== 'Universal')
  const guidelines = Array.isArray(universal?.guidelines) ? (universal.guidelines as string[]) : []

  return (
    <>
      <Topbar title="Ayurvedic Food Guide" />
      <div className="px-4 lg:px-8 py-6 max-w-5xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="sm" className="text-slate-400 hover:text-slate-600">
            <Link href="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Link>
          </Button>
          <p className="text-slate-500 font-medium ml-auto">
            {clientGuides.length > 0
              ? 'Personalized Ahara guidance from your Coach.'
              : 'Nourish your body according to your Prakriti.'}
          </p>
        </div>

        {universal && (
          <div className="p-8 bg-slate-900 rounded-[32px] text-white flex flex-col md:flex-row items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
              <Utensils className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-xl mb-1">{universal.title}</h2>
              {universal.subtitle && (
                <p className="text-sm text-slate-400 leading-relaxed max-w-xl">{universal.subtitle}</p>
              )}
            </div>
          </div>
        )}

        {doshaGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {doshaGuides.map((guide) => {
              const style = DOSHA_STYLE[guide.dosha] ?? {
                color: 'bg-stone-50 border-stone-200',
                textColor: 'text-stone-800',
                icon: '🌿',
              }
              const favor = Array.isArray(guide.favorItems) ? (guide.favorItems as string[]) : []
              const avoid = Array.isArray(guide.avoidItems) ? (guide.avoidItems as string[]) : []

              return (
                <div key={guide.id} className={`rounded-[32px] border p-6 space-y-5 ${style.color}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{style.icon}</span>
                    <h3 className={`text-xl font-bold ${style.textColor}`}>{guide.title}</h3>
                  </div>

                  {favor.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1">
                        <Leaf className="w-3 h-3" /> Favor
                      </p>
                      <ul className="space-y-1.5">
                        {favor.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-sm text-slate-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {avoid.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1">
                        <Flame className="w-3 h-3" /> Reduce
                      </p>
                      <ul className="space-y-1.5">
                        {avoid.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-sm text-slate-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="p-8 rounded-3xl bg-white border border-slate-100 text-center text-slate-500">
            No food guide entries published yet.
          </div>
        )}

        {guidelines.length > 0 && (
          <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-blue-500" />
              </div>
              <h3 className="font-bold text-slate-900">Universal Ayurvedic Eating Guidelines</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
              {guidelines.map((tip) => (
                <div key={tip} className="flex items-start gap-2">
                  <span className="text-primary font-bold text-lg leading-none mt-0.5">·</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
