import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { getCourseBySlug, toClientCourse } from '@/lib/lms-data'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const session = await getApiSession()

    const course = await getCourseBySlug(params.slug, session?.user?.id)
    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Course not found' },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      course: toClientCourse(course),
    })
  } catch (err: any) {
    console.error('[Get Course Error]:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Internal Server Error' },
      { status: 500 },
    )
  }
}
