import { NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { prisma } from '@aumveda/db'
import { mapOrder } from '@/lib/order-mapper'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const rawId = decodeURIComponent(params.id)
  const numericId = /^\d+$/.test(rawId) ? parseInt(rawId, 10) : null

  const order = await prisma.order.findFirst({
    where: {
      userId: session.user.id,
      ...(numericId !== null ? { id: numericId } : { orderNumber: rawId }),
    },
    include: {
      items: { include: { product: { select: { images: true, productType: true } } } },
    },
  })

  if (!order) {
    return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true, order: mapOrder(order) })
}
