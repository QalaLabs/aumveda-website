import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@aumveda/db'
import { getApiSession } from '@/lib/session'
import { verifyPlaybackToken } from '@/lib/lms-security'
import { updateLessonProgress, submitModuleQuiz, getLessonById, GUEST_USER_ID, LmsError } from '@/lib/lms-data'

export const dynamic = 'force-dynamic'

const progressPayloadSchema = z.object({
  lessonId: z.string().min(1, 'lessonId is required'),
  watchTimeSeconds: z.number().nonnegative().default(0),
  durationSeconds: z.number().nonnegative().default(0),
  lastPositionSec: z.number().nonnegative().default(0),
  token: z.string().optional(),
  quizId: z.string().optional(),
  quizAnswers: z.record(z.string(), z.number()).optional(),
})

/**
 * POST /api/lms/progress
 * Tracks video watch intervals, marks lessons completed when watch progress >= 85%,
 * updates overall course enrollment progress, and auto-unlocks subsequent modules
 * upon passing module quizzes.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getApiSession()
    const body = await req.json().catch(() => null)
    const parsed = progressPayloadSchema.safeParse(body ?? {})

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid payload' },
        { status: 400 },
      )
    }

    const {
      lessonId,
      watchTimeSeconds,
      durationSeconds,
      lastPositionSec,
      token,
      quizId,
      quizAnswers,
    } = parsed.data

    // A signed playback token identifies the learner if the session cookie is missing,
    // and must be bound to the same lessonId.
    const tokenPayload = token ? verifyPlaybackToken(token) : null
    const tokenUserId =
      tokenPayload && tokenPayload.lessonId === lessonId ? tokenPayload.sub : undefined
    const userId = session?.user?.id || (tokenUserId !== GUEST_USER_ID ? tokenUserId : undefined)

    // Signed-out visitors can watch free previews, but there is no account to save progress to
    if (!userId) {
      const percentCompleted =
        durationSeconds > 0
          ? Math.min(100, Math.round((watchTimeSeconds / durationSeconds) * 100))
          : 0
      return NextResponse.json({ success: true, saved: false, lessonId, percentCompleted, isCompleted: false })
    }

    const lessonInfo = await getLessonById(lessonId, userId)
    if (!lessonInfo) {
      return NextResponse.json({ success: false, error: 'Lesson not found' }, { status: 404 })
    }

    const hasAccess =
      !lessonInfo.course.isPaid ||
      lessonInfo.course.enrolled ||
      lessonInfo.module.isPreview ||
      lessonInfo.lesson.isFreePreview

    if (!hasAccess) {
      return NextResponse.json(
        { success: false, error: 'Course enrollment required to record progress' },
        { status: 403 },
      )
    }

    const authoritativeDuration = lessonInfo.lesson.durationSeconds || durationSeconds || 600
    const percentCompleted =
      authoritativeDuration > 0
        ? Math.min(100, Math.round((watchTimeSeconds / authoritativeDuration) * 100))
        : 0

    // 2. Persist progress
    const { isCompleted: finalCompleted } = await updateLessonProgress(
      userId,
      lessonId,
      watchTimeSeconds,
      authoritativeDuration,
      lastPositionSec,
    )

    // 3. Auto-unlock next module upon quiz passing (if quiz submission included)
    let quizResult: {
      scorePct: number
      isPassed: boolean
      nextModuleUnlocked: boolean
      unlockedModuleId?: string
    } | null = null

    if (quizId && quizAnswers) {
      const graded = await submitModuleQuiz(userId, quizId, quizAnswers)
      let nextModuleUnlocked = false
      let unlockedModuleId: string | undefined

      if (graded.isPassed) {
        nextModuleUnlocked = true
        // Query next module from DB
        try {
          const quiz = await prisma.courseQuiz.findUnique({
            where: { id: quizId },
            include: {
              module: {
                include: {
                  course: {
                    include: {
                      modules: {
                        orderBy: { sortOrder: 'asc' },
                      },
                    },
                  },
                },
              },
            },
          })

          if (quiz?.module?.course?.modules) {
            const modules = quiz.module.course.modules
            const currentIdx = modules.findIndex((m) => m.id === quiz.moduleId)
            if (currentIdx >= 0 && currentIdx < modules.length - 1) {
              unlockedModuleId = modules[currentIdx + 1].id
            }
          }
        } catch (quizErr) {
          console.warn('[Quiz Module Unlock Query Error]:', (quizErr as any)?.message)
        }
      }

      quizResult = {
        scorePct: graded.scorePct,
        isPassed: graded.isPassed,
        nextModuleUnlocked,
        unlockedModuleId,
      }
    }

    // 4. Calculate total course progress and update CourseEnrollment
    let courseProgressPct = 0
    try {
      const lessonInfo = await getLessonById(lessonId, userId)
      if (lessonInfo?.course?.id) {
        const courseId = lessonInfo.course.id

        // Count completed lessons
        const totalLessons = await prisma.courseLesson.count({
          where: { module: { courseId } },
        })

        if (totalLessons > 0) {
          const completedCount = await prisma.lessonProgress.count({
            where: {
              userId,
              isCompleted: true,
              lesson: { module: { courseId } },
            },
          })

          courseProgressPct = Math.min(100, Math.round((completedCount / totalLessons) * 100))

          if (courseProgressPct >= 100) {
            await prisma.courseEnrollment.updateMany({
              where: { userId, courseId },
              data: {
                status: 'COMPLETED',
                completedAt: new Date(),
              },
            })
          }
        }
      }
    } catch (enrollErr) {
      // Non-blocking error
    }

    return NextResponse.json({
      success: true,
      lessonId,
      watchTimeSeconds,
      percentCompleted,
      isCompleted: finalCompleted,
      courseProgress: courseProgressPct,
      thresholdReached: percentCompleted >= 85,
      quiz: quizResult,
      message: finalCompleted
        ? 'Lesson marked as completed (≥85% threshold reached)'
        : 'Watch progress interval recorded',
    })
  } catch (err: any) {
    if (err instanceof LmsError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.status })
    }
    console.error('[LMS Progress API Error]:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Internal Server Error' },
      { status: 500 },
    )
  }
}
