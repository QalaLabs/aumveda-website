import { requireSession } from '@/lib/session'
import { prisma } from '@aumveda/db'
import Link from 'next/link'
import { ArrowLeft, Play, Sparkles } from 'lucide-react'
import Topbar from '../../_components/Topbar'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Personalized Resources | Aumveda' }

export default async function ResourcesPage() {
  const session = await requireSession()
  const userId = session.user.id

  const [portalData, reels, resources] = await Promise.all([
    prisma.userPortalData.findUnique({ where: { userId }, select: { chakraSelected: true } }),
    prisma.reel.findMany({ where: { isPublished: true }, take: 3 }),
    prisma.sanctuaryResource.findMany({
      where: {
        isPublished: true,
        OR: [{ userId }, { userId: null }],
      },
      orderBy: [{ userId: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    }),
  ])

  const chakra = portalData?.chakraSelected || 'root'
  const articles = resources.filter((r) => r.type === 'article')
  const audios = resources.filter((r) => r.type === 'audio')

  return (
    <>
      <Topbar title="Wellness Resources" />
      <div className="px-4 lg:px-8 py-6 max-w-3xl mx-auto space-y-8 bg-stone-50 min-h-screen pb-16">
        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600 transition">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
        </div>

        <div className="bg-[#120A2E] border border-[#C9A84C]/25 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#C9A84C]/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] flex-shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-[#C9A84C] font-bold uppercase tracking-wider">Personalized Feed</span>
              <h2 className="text-md font-serif font-bold text-white leading-relaxed mt-1">
                Practices & Wisdom tailored for your <span className="capitalize">{chakra.replace(/_/g, ' ')} Chakra</span> block
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs uppercase tracking-widest text-stone-500 font-bold">Featured Wellness Reels</h3>
            <Link href="/reels" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              View All Reels →
            </Link>
          </div>

          {reels.length === 0 ? (
            <p className="text-xs text-stone-400 italic">No published reels found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {reels.map((reel) => (
                <Link
                  key={reel.id}
                  href="/reels"
                  className="bg-white border border-stone-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition group"
                >
                  <div className="aspect-[9/16] bg-stone-900 relative flex items-center justify-center">
                    <Play className="w-8 h-8 text-white/40 group-hover:text-white group-hover:scale-110 transition-all" />
                    <span className="absolute bottom-2 left-2 text-[9px] bg-black/60 text-white px-2 py-0.5 rounded capitalize">
                      {reel.healingModality}
                    </span>
                  </div>
                  <div className="p-3">
                    <h4 className="text-xs font-bold text-stone-700 truncate">{reel.title}</h4>
                    <p className="text-[10px] text-stone-400 mt-0.5 truncate">by Healer {reel.creatorName}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-stone-500 font-bold">Somatic Articles & Blueprints</h3>
          {articles.length === 0 ? (
            <p className="text-xs text-stone-400 italic">No articles published yet.</p>
          ) : (
            <div className="space-y-3">
              {articles.map((art) => (
                <div key={art.id} className="bg-white border border-stone-100 rounded-2xl p-5 shadow-sm space-y-2 hover:border-stone-200 transition">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[9px] font-bold text-purple-600 uppercase bg-purple-50 px-2 py-0.5 rounded-md">
                      {art.category}
                    </span>
                    <span className="text-[10px] text-stone-400 font-medium">{art.durationLabel}</span>
                  </div>
                  <h4 className="text-sm font-bold text-stone-700">{art.title}</h4>
                  <p className="text-xs text-stone-400 leading-relaxed">{art.description}</p>
                  {art.contentBody && (
                    <p className="text-xs text-stone-600 leading-relaxed pt-2 border-t border-stone-100 whitespace-pre-line">
                      {art.contentBody}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-stone-500 font-bold">Somatic Audio Rituals</h3>
          {audios.length === 0 ? (
            <p className="text-xs text-stone-400 italic">No audio rituals published yet.</p>
          ) : (
            <div className="space-y-3">
              {audios.map((aud) => (
                <div key={aud.id} className="bg-white border border-stone-100 rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded-md">
                        {aud.category} · {aud.durationLabel}
                      </span>
                      <h4 className="text-sm font-bold text-stone-700">{aud.title}</h4>
                      <p className="text-xs text-stone-400 leading-relaxed">{aud.description}</p>
                    </div>
                  </div>
                  {aud.mediaUrl && (
                    <audio controls className="w-full h-9" preload="none">
                      <source src={aud.mediaUrl} />
                    </audio>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
