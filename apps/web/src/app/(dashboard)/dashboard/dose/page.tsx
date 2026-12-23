import { requireSession } from '@/lib/session'
import { prisma } from '@aumveda/db'
import Link from 'next/link'
import Topbar from '../../_components/Topbar'
import DoseRitual from './_components/DoseRitual'

export const metadata = { title: 'Daily Dose | AUMVEDA' }

export default async function DosePage() {
  const session = await requireSession()
  const userId = session.user.id

  let todayDose = null as {
    id: number
    title: string
    promptText: string
    durationSec: number
  } | null
  let completions: { id: number; completedAt: Date; doseId: number }[] = []
  let alreadyComplete = false

  try {
    const [baseDose, activeOverride, recentCompletions] = await Promise.all([
      prisma.dailyDose.findFirst({
        where: { isActive: true, publishDate: { lte: new Date() } },
        orderBy: { publishDate: 'desc' },
        select: { id: true, title: true, promptText: true, durationSec: true },
      }),
      prisma.dailyDoseOverride.findFirst({
        where: { userId, startsAt: { lte: new Date() } },
        orderBy: { createdAt: 'desc' },
        select: { practiceType: true, instructionText: true, startsAt: true, durationDays: true },
      }),
      prisma.dailyDoseCompletion.findMany({
        where: { userId },
        orderBy: { completedAt: 'desc' },
        take: 5,
        select: { id: true, completedAt: true, doseId: true },
      }),
    ])
    todayDose = baseDose
    completions = recentCompletions
    if (activeOverride) {
      const expiresAt = new Date(
        activeOverride.startsAt.getTime() + activeOverride.durationDays * 86400000
      )
      if (expiresAt >= new Date()) {
        todayDose = {
          id: baseDose?.id ?? 1,
          title: `Coach Prescription: ${activeOverride.practiceType.replace(/_/g, ' ')}`,
          promptText: activeOverride.instructionText,
          durationSec: baseDose?.durationSec ?? 300,
        }
      }
    }
    if (todayDose) {
      alreadyComplete = completions.some((c) => c.doseId === todayDose!.id)
    }
  } catch {
    // Fallback for preview
  }

  if (!todayDose) {
    todayDose = {
      id: 1,
      title: 'Heart Center Awakening & Somatic Breath',
      promptText:
        'Place your left hand on your heart and right hand on your belly. Inhale for 4 counts, hold for 4, and exhale with a soft sigh for 6. Feel the warmth spreading through your chest.',
      durationSec: 600,
    }
  }

  return (
    <>
      <Topbar title="Daily Dose" />
      <main className="min-h-screen bg-[hsl(var(--av-parchment))] texture-paper">
        <div className="max-w-[640px] mx-auto px-6 py-10 md:py-14 space-y-12 pb-24">
          <Link
            href="/dashboard"
            className="inline-block font-body text-sm text-[hsl(var(--av-mute))] underline underline-offset-4"
          >
            Back to sanctuary
          </Link>

          {todayDose ? (
            <DoseRitual
              dose={{
                id: todayDose.id,
                title: todayDose.title,
                promptText: todayDose.promptText,
                durationSec: todayDose.durationSec,
                alreadyComplete,
              }}
            />
          ) : (
            <section className="space-y-4 py-8">
              <h2 className="font-serif text-2xl text-[hsl(var(--av-night))]">
                No practice assigned yet
              </h2>
              <p className="font-body text-[hsl(var(--av-mute))] leading-relaxed max-w-[50ch]">
                When your Daily Dose is ready, it will appear here — one clear practice, nothing
                more.
              </p>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center px-6 rounded-full bg-[hsl(var(--av-night))] text-[hsl(var(--av-gold-soft))] font-body text-sm"
              >
                Return home
              </Link>
            </section>
          )}

          {completions.length > 0 && (
            <section className="border-t border-[hsl(var(--av-stone))] pt-10 space-y-4">
              <h3 className="font-body text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--av-mute))]">
                Recently held
              </h3>
              <ul className="divide-y divide-[hsl(var(--av-stone))]">
                {completions.map((comp) => (
                  <li
                    key={comp.id}
                    className="py-3 flex justify-between gap-4 font-body text-sm text-[hsl(var(--av-night))]"
                  >
                    <span>Practice completed</span>
                    <span className="font-mono text-xs tabular text-[hsl(var(--av-mute))]">
                      {new Date(comp.completedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  )
}
