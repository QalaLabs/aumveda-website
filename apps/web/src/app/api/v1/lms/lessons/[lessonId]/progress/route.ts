import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getApiSession } from '@/lib/session'
import { updateLessonProgress, getLessonById, GUEST_USER_ID, LmsError } from '@/lib/lms-data'
import { verifyPlaybackToken } from '@/lib/lms-security'

export const dynamic = 'force-dynamic'

const progressSchema = z.object({
  token: z.string().optional(),
  watchTimeSeconds: z.number().min(0),
  lastPositionSec: z.number().min(0).optional(),
  durationSeconds: z.number().min(0).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: { lessonId: string } },
) {
  try {
    const session = await getApiSession()
    const body = await req.json().catch(() => null)
    const parsed = progressSchema.safeParse(body ?? {})

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid body' },
        { status: 400 },
      )
    }

    const { token, watchTimeSeconds, lastPositionSec = 0, durationSeconds } = parsed.data

    const tokenPayload = token ? verifyPlaybackToken(token) : null
    const tokenUserId =
      tokenPayload && tokenPayload.lessonId === params.lessonId ? tokenPayload.sub : undefined
    const userId = session?.user?.id || (tokenUserId !== GUEST_USER_ID ? tokenUserId : undefined)

    const lessonInfo = await getLessonById(params.lessonId, userId)
    if (!lessonInfo) {
      return NextResponse.json(
        { success: false, error: 'Lesson not found' },
        { status: 404 },
      )
    }

    // Signed-out visitors can watch free previews, but there is no account to save progress to
    if (!userId) {
      return NextResponse.json({ success: true, saved: false, lessonId: params.lessonId, isCompleted: false })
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

    const duration = lessonInfo.lesson.durationSeconds || durationSeconds || 600

    const result = await updateLessonProgress(
      userId,
      params.lessonId,
      watchTimeSeconds,
      duration,
      lastPositionSec,
    )

    return NextResponse.json({
      success: true,
      lessonId: params.lessonId,
      watchTimeSeconds,
      progressPct: result.progressPct,
      isCompleted: result.isCompleted,
      completionThreshold: '85%',
    })
  } catch (err: any) {
    if (err instanceof LmsError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.status })
    }
    console.error('[Progress Sync Error]:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Internal Server Error' },
      { status: 500 },
    )
  }
}
