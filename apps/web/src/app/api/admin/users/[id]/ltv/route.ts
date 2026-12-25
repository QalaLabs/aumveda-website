import { NextRequest, NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { isAdminRole } from '@/lib/admin-auth'
import { getUserLtvReport } from '@/lib/analytics/ltv-engine'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getApiSession()
    if (!session?.user?.id || !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const refresh = request.nextUrl.searchParams.get('refresh') === 'true'
    const gapParam = Number(request.nextUrl.searchParams.get('gapDays') || 30)
    const dormancyGapDays = Number.isFinite(gapParam) && gapParam >= 1 ? gapParam : 30

    const report = await getUserLtvReport(id, { refresh, dormancyGapDays })
    if (!report) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      ...report,
    })
  } catch (err: unknown) {
    console.error('[api/admin/users/[id]/ltv] GET error:', err)
    return NextResponse.json({ error: 'Failed to load user LTV report' }, { status: 500 })
  }
}
