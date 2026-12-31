import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@aumveda/db'
import { getApiSession } from '@/lib/session'
import { saveLessonReflection, getLessonById } from '@/lib/lms-data'

export const dynamic = 'force-dynamic'

const reflectionSchema = z.object({
  reflectionText: z.string().min(1, 'Reflection text cannot be empty'),
  mood: z.number().min(1).max(5).optional(),
})

/**
 * POST /api/lms/lessons/[lessonId]/reflection
 * Saves in-lesson micro-journal reflection note directly into the student's personal
 * Journal table and links it to LessonReflection for AHI context and course tracking.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { lessonId: string } },
) {
  try {
    const session = await getApiSession()
    const userId = session?.user?.id
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to save journal reflection' },
        { status: 401 },
      )
    }

    const body = await req.json().catch(() => null)
    const parsed = reflectionSchema.safeParse(body ?? {})

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid reflection input' },
        { status: 400 },
      )
    }

    const { reflectionText, mood } = parsed.data
    const lessonId = params.lessonId

    // Fetch lesson metadata for rich journal categorization
    const lessonInfo = await getLessonById(lessonId, userId)
    if (!lessonInfo) {
      return NextResponse.json({ success: false, error: 'Lesson not found' }, { status: 404 })
    }
    const lessonTitle = lessonInfo.lesson.title || 'Course Lesson Reflection'
    const courseTitle = lessonInfo.course.title || 'Aumveda Academy'

    // Persist in LessonReflection, Journal, and cache (avoiding duplicate Journal rows)
    await saveLessonReflection(
      userId,
      lessonId,
      reflectionText,
      mood,
      lessonTitle,
      courseTitle,
    )

    return NextResponse.json({
      success: true,
      lessonId,
      message: 'In-lesson micro-journal reflection saved directly to your Sacred Journal.',
      savedAt: new Date().toISOString(),
    })
  } catch (err: any) {
    console.error('[LMS Reflection Route Error]:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Internal Server Error' },
      { status: 500 },
    )
  }
}
