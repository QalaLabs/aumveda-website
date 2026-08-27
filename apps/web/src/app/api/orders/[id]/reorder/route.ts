import { NextResponse } from 'next/server'
import { getApiSession } from '@/lib/session'
import { prisma } from '@aumveda/db'

export const dynamic = 'force-dynamic'

export async function POST(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const session = await getApiSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orderId = parseInt(params.id, 10)
  if (isNaN(orderId)) {
    return NextResponse.json({ success: false, error: 'Invalid order id' }, { status: 400 })
  }

  const source = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
    include: { items: { select: { productId: true, quantity: true } } },
  })

  if (!source) {
    return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
  }

  if (source.items.length === 0) {
    return NextResponse.json({ success: false, error: 'No items to reorder' }, { status: 400 })
  }

  // Never trust the original order's snapshot for a reorder: prices may have changed and
  // the product may have gone inactive/out of stock since. Recompute everything from the
  // live Product table, mirroring the invariants checkout/route.ts enforces.
  const productIds = source.items
    .map((i) => i.productId)
    .filter((id): id is number => id !== null)

  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
  })

  const unavailable = source.items.filter(
    (i) => i.productId === null || !products.some((p) => p.id === i.productId)
  )
  if (unavailable.length > 0) {
    return NextResponse.json(
      { success: false, error: 'One or more items in this order are no longer available.' },
      { status: 400 }
    )
  }

  for (const item of source.items) {
    const product = products.find((p) => p.id === item.productId)!
    if (product.inventoryCount < item.quantity) {
      return NextResponse.json(
        { success: false, error: `"${product.title}" only has ${product.inventoryCount} in stock` },
        { status: 400 }
      )
    }
  }

  let totalCents = 0
  const orderItems = source.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!
    const lineTotal = product.priceCents * item.quantity
    totalCents += lineTotal
    return {
      productId: product.id,
      sku: product.sku,
      title: product.title,
      quantity: item.quantity,
      priceCents: product.priceCents,
    }
  })

  try {
    await prisma.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          userId: session.user.id,
          status: 'PENDING',
          totalCents,
          currency: source.currency,
          items: { create: orderItems },
        },
      })

      for (const item of source.items) {
        const updateRes = await tx.product.updateMany({
          where: { id: item.productId!, inventoryCount: { gte: item.quantity } },
          data: { inventoryCount: { decrement: item.quantity } },
        })
        if (updateRes.count === 0) {
          const prod = products.find((p) => p.id === item.productId)
          throw new Error(`INSUFFICIENT_STOCK:${prod?.title ?? item.productId}`)
        }
      }
    })
  } catch (err: unknown) {
    if (err instanceof Error && err.message.startsWith('INSUFFICIENT_STOCK:')) {
      const itemTitle = err.message.replace('INSUFFICIENT_STOCK:', '')
      return NextResponse.json(
        { success: false, error: `"${itemTitle}" is out of stock or does not have enough inventory.` },
        { status: 400 }
      )
    }
    console.error('REORDER ERROR:', err)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
