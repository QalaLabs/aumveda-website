import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getApiSession } from '@/lib/session'
import { prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

const schema = z.object({
  courseId: z.union([z.number(), z.string()]),
  moduleId: z.union([z.number(), z.string()]),
  progress: z.number().min(0).max(100).optional(),
  status: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body ?? {})
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 },
    )
  }

  const { courseId, moduleId, progress, status } = parsed.data

  const modIdStr = String(moduleId)
  const courseIdStr = String(courseId)

  const courseModule = await prisma.courseModule.findFirst({
    where: { id: modIdStr, courseId: courseIdStr },
    select: { courseId: true, lessons: { select: { id: true } } },
  })
  if (!courseModule) {
    return NextResponse.json({ success: false, error: 'Module not found' }, { status: 404 })
  }

  const enrollment = await prisma.courseEnrollment.findUnique({
    where: {
      userId_courseId: { userId: session.user.id, courseId: courseModule.courseId },
    },
    select: { status: true },
  })
  if (enrollment?.status !== 'ACTIVE' && enrollment?.status !== 'COMPLETED') {
    return NextResponse.json({ success: false, error: 'Enrollment required' }, { status: 403 })
  }

  // This player works on whole modules, while progress is stored for each lesson
  const isCompleted = status === 'completed' || (progress != null && progress >= 85)
  if (isCompleted) {
    const userId = session.user.id
    const completedAt = new Date()
    const lessonIds = courseModule.lessons.map((l) => l.id)
    await prisma.$transaction([
      prisma.lessonProgress.createMany({
        data: lessonIds.map((lessonId) => ({ userId, lessonId, isCompleted: true, completedAt })),
        skipDuplicates: true,
      }),
      prisma.lessonProgress.updateMany({
        where: { userId, lessonId: { in: lessonIds }, isCompleted: false },
        data: { isCompleted: true, completedAt },
      }),
    ])
  }

  return NextResponse.json({ success: true })
}
