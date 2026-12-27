import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@aumveda/db'
import { getApiSession } from '@/lib/session'
import { getPaymentProvider } from '@/lib/payment/easebuzz'
import { dispatchServerEvent } from '@/lib/tracking/gtm-server'
import { appendPurchaseToSheet } from '@/lib/google-sheets'

export const dynamic = 'force-dynamic'

const BUNDLE_CATALOG: Record<string, { id: number; title: string; priceCents: number }> = {
  '90001': { id: 90001, title: 'Pyrite Abundance + Executive Somatic Reset', priceCents: 699900 },
  'bundle-pyrite-somatic-reset': { id: 90001, title: 'Pyrite Abundance + Executive Somatic Reset', priceCents: 699900 },
  '90002': { id: 90002, title: 'Tourmaline Talisman + Dual Synergy Sanctuary', priceCents: 1099900 },
  'bundle-tourmaline-dual-synergy': { id: 90002, title: 'Tourmaline Talisman + Dual Synergy Sanctuary', priceCents: 1099900 },
  '90003': { id: 90003, title: 'Amethyst Intuition + Vedic Natal Blueprint', priceCents: 699900 },
  'bundle-amethyst-jyotish-blueprint': { id: 90003, title: 'Amethyst Intuition + Vedic Natal Blueprint', priceCents: 699900 },
}

const SERVICE_CATALOG: Record<string, { title: string; priceCents: number }> = {
  'pkg-1': { title: '1:1 Somatic & Nervous System Session', priceCents: 450000 },
  'pkg-2': { title: '1:1 Vedic Astrology & Karmic Blueprint', priceCents: 450000 },
  'pkg-3': { title: 'The Dual Synergy Session', priceCents: 850000 },
  'pkg-4': { title: 'Executive Nervous System & Burnout Reset', priceCents: 550000 },
}

async function resolveAuthoritativeItemPrice(item: {
  productId?: string | number
  slug?: string
  title: string
  productType: 'physical' | 'service' | 'course' | 'bundle' | 'digital'
}): Promise<{ priceCents: number; title: string; numericProductId?: number; courseId?: string } | null> {
  const idStr = item.productId !== undefined ? String(item.productId).trim() : ''
  const slugStr = item.slug?.trim() || ''
  const numericId = /^\d+$/.test(idStr) ? Number(idStr) : null

  if (item.productType === 'bundle') {
    const bundle = BUNDLE_CATALOG[slugStr] || BUNDLE_CATALOG[idStr]
    if (bundle) return { priceCents: bundle.priceCents, title: bundle.title, numericProductId: bundle.id }
  }

  if (item.productType === 'service') {
    const strippedId = idStr.replace(/^srv_/, '')
    try {
      const dbService = await prisma.serviceOffering.findFirst({
        where: {
          OR: [
            ...(strippedId ? [{ id: strippedId }, { slug: strippedId }] : []),
            ...(slugStr ? [{ slug: slugStr }, { id: slugStr }] : []),
          ],
        },
        select: { name: true, priceINR: true, salePriceINR: true, isActive: true },
      })
      if (dbService) {
        if (!dbService.isActive) return null
        const inr = dbService.salePriceINR != null ? Number(dbService.salePriceINR) : Number(dbService.priceINR)
        return { priceCents: Math.round(inr * 100), title: item.title || dbService.name }
      }
    } catch {
      // Fall through to static service catalog if DB lookup fails
    }
    const staticService = SERVICE_CATALOG[slugStr] || SERVICE_CATALOG[strippedId]
    if (staticService) return { priceCents: staticService.priceCents, title: item.title || staticService.title }
    return null
  }

  if (item.productType === 'course' || item.productType === 'digital') {
    try {
      const dbCourse = await prisma.course.findFirst({
        where: {
          OR: [
            ...(idStr ? [{ id: idStr }, { slug: idStr }] : []),
            ...(slugStr ? [{ slug: slugStr }, { id: slugStr }] : []),
          ],
        },
        select: { id: true, title: true, priceINR: true, salePriceINR: true, isPublished: true },
      })
      if (dbCourse) {
        if (!dbCourse.isPublished) return null
        const inr = dbCourse.salePriceINR != null ? Number(dbCourse.salePriceINR) : Number(dbCourse.priceINR)
        return { priceCents: Math.round(inr * 100), title: dbCourse.title, courseId: dbCourse.id }
      }
    } catch {
      // Fall through to static courses
    }
    return null
  }

  // Physical / default product lookup
  if (numericId !== null || slugStr) {
    try {
      const dbProduct = await prisma.product.findFirst({
        where: {
          OR: [
            ...(numericId !== null ? [{ id: numericId }] : []),
            ...(slugStr ? [{ slug: slugStr }] : []),
          ],
        },
        select: { id: true, title: true, name: true, priceCents: true, priceINR: true, salePriceINR: true, isActive: true },
      })
      if (dbProduct) {
        if (!dbProduct.isActive) return null
        const cents =
          dbProduct.priceCents > 0
            ? dbProduct.priceCents
            : Math.round(Number(dbProduct.salePriceINR ?? dbProduct.priceINR) * 100)
        return { priceCents: cents, title: dbProduct.title || dbProduct.name || item.title, numericProductId: dbProduct.id }
      }
    } catch {
      return null
    }
  }

  return null
}

const checkoutItemSchema = z.object({
  productId: z.union([z.string(), z.number()]).optional(),
  slug: z.string().optional(),
  title: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
  // Ignored server-side; retained as optional for client payload compatibility.
  priceCents: z.number().int().nonnegative().optional(),
  productType: z.enum(['physical', 'service', 'course', 'bundle', 'digital']).default('physical'),
  serviceSlot: z.object({
    practitioner: z.string(),
    startTime: z.string(),
    endTime: z.string(),
  }).optional(),
})

const checkoutSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, 'Cart is empty'),
  customerEmail: z.string().email(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  gatewayPreference: z.enum(['PRIMARY', 'SECONDARY', 'AUTO']).default('AUTO'),
  paymentMethod: z.enum(['PREPAID', 'COD']).default('PREPAID'),
  promoCode: z.string().max(40).optional(),
  whatsappOptIn: z.boolean().optional(),
  orderNote: z.string().max(500).optional(),
  fbp: z.string().max(255).nullable().optional(),
  fbc: z.string().max(255).nullable().optional(),
  eventSourceUrl: z.string().max(500).optional(),
  shippingAddress: z.object({
    fullName: z.string(),
    phone: z.string(),
    addressLine1: z.string(),
    addressLine2: z.string().optional(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string().default('India'),
  }).optional(),
})

function computePromoDiscountCents(promoCode: string | undefined, subtotalCents: number): number {
  const code = (promoCode ?? '').trim().toUpperCase()
  if (!code) return 0
  if (code === 'SANCTUARY10') return Math.round(subtotalCents * 0.1)
  if (code === 'AUMVEDA15') return Math.round(subtotalCents * 0.15)
  if (code === 'FIRSTDOSE' && subtotalCents >= 99900) return 25000
  return 0
}

export async function POST(request: NextRequest) {
  try {
    const session = await getApiSession()

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 422 }
      )
    }

    const {
      items,
      customerEmail,
      customerName,
      customerPhone,
      shippingAddress,
      gatewayPreference,
      paymentMethod,
      promoCode,
      whatsappOptIn,
      orderNote,
    } = parsed.data

    const hasNonPhysical = items.some(i => i.productType === 'service' || i.productType === 'course' || i.productType === 'bundle' || i.productType === 'digital')
    if (paymentMethod === 'COD' && hasNonPhysical) {
      return NextResponse.json(
        { error: 'Pay on Delivery is only available for physical crystal orders.' },
        { status: 422 }
      )
    }

    // Resolve authoritative prices from the server catalog — never trust client-supplied priceCents.
    const resolvedItems = []
    for (const item of items) {
      const resolved = await resolveAuthoritativeItemPrice(item)
      if (!resolved) {
        return NextResponse.json(
          { error: `Unknown or unavailable product: ${item.title}` },
          { status: 422 }
        )
      }
      resolvedItems.push({
        ...item,
        title: resolved.title,
        priceCents: resolved.priceCents,
        resolvedProductId: resolved.numericProductId,
        courseId: resolved.courseId,
      })
    }

    // The payment webhook enrolls the account on the order, so a course needs a signed-in buyer
    const hasCourse = resolvedItems.some(i => i.courseId)
    if (hasCourse && !session?.user?.id) {
      return NextResponse.json({ error: 'Please sign in to buy a course.' }, { status: 401 })
    }
    // order_items.productId is required, so a course line borrows an existing product id
    const placeholderProduct = hasCourse
      ? await prisma.product.findFirst({ select: { id: true }, orderBy: { id: 'asc' } }).catch(() => null)
      : null

    let subtotalCents = 0
    let taxCents = 0
    let physicalItemsCount = 0

    // Compute GST per item category
    // Crystals / Physical Gemstones: 3% GST
    // 1:1 Clinical Consultations / Courses: 18% GST (9% CGST + 9% SGST)
    const itemBreakdown = resolvedItems.map(item => {
      const lineSubtotal = item.priceCents * item.quantity
      subtotalCents += lineSubtotal

      let gstRate = 0.03
      if (item.productType === 'service' || item.productType === 'course') {
        gstRate = 0.18
      } else {
        physicalItemsCount += item.quantity
      }

      const itemTax = Math.round(lineSubtotal * gstRate)
      taxCents += itemTax

      return {
        ...item,
        lineSubtotal,
        gstRate: gstRate * 100,
        gstAmountPaise: itemTax,
      }
    })

    const discountCents = computePromoDiscountCents(promoCode, subtotalCents)
    const discountedSubtotalCents = Math.max(0, subtotalCents - discountCents)

    // Shipping: Free for orders above ₹1,499 (149900 paise) or if no physical items
    const shippingCents = (physicalItemsCount > 0 && discountedSubtotalCents < 149900) ? 9900 : 0
    const totalCents = Math.max(0, discountedSubtotalCents + taxCents + shippingCents)
    const orderNumber = `AUM-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`

    // Create DB Order Record
    let order: any = null
    try {
      order = await prisma.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id ?? null,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          totalAmountINR: totalCents / 100,
          shippingAmountINR: shippingCents / 100,
          taxAmountINR: taxCents / 100,
          totalCents,
          currency: 'INR',
          paymentGateway: paymentMethod === 'COD' ? 'PAY_ON_DELIVERY' : (gatewayPreference === 'SECONDARY' ? 'EASEBUZZ_SECONDARY' : 'EASEBUZZ_PRIMARY'),
          gateway: paymentMethod === 'COD' ? 'PAY_ON_DELIVERY' : (gatewayPreference === 'SECONDARY' ? 'EASEBUZZ_SECONDARY' : 'EASEBUZZ_PRIMARY'),
          customerEmail,
          customerName: customerName || shippingAddress?.fullName || null,
          customerPhone: customerPhone || shippingAddress?.phone || null,
          shippingAddress: shippingAddress ? JSON.parse(JSON.stringify(shippingAddress)) : undefined,
          gstBreakdown: {
            subtotalInr: subtotalCents / 100,
            discountInr: discountCents / 100,
            promoCode: discountCents > 0 ? promoCode?.trim().toUpperCase() : null,
            taxInr: taxCents / 100,
            shippingInr: shippingCents / 100,
            totalInr: totalCents / 100,
            whatsappOptIn: whatsappOptIn ?? true,
            orderNote: orderNote || null,
            paymentMethod,
            itemBreakdown,
          },
          items: {
            create: resolvedItems.map(item => {
              const numId =
                item.resolvedProductId ??
                (item.courseId ? placeholderProduct?.id : undefined) ??
                (typeof item.productId === 'number' ? item.productId : parseInt(String(item.productId || '1'), 10))
              return {
                productId: isNaN(numId) ? 1 : numId,
                courseId: item.courseId ?? null,
                name: item.title,
                quantity: item.quantity,
                itemType: item.productType === 'service' ? 'SERVICE' : (item.courseId || item.productType === 'course' ? 'COURSE' : 'PRODUCT'),
                unitPriceINR: item.priceCents / 100,
                totalPriceINR: (item.priceCents * item.quantity) / 100,
                priceCents: item.priceCents,
              }
            }),
          },
        },
        include: { items: true },
      })
    } catch (dbErr) {
      console.warn('[checkout] Order DB insertion warning (using memory order):', dbErr)
      // Without a saved order the webhook cannot unlock the course, so do not take the payment
      if (hasCourse) {
        return NextResponse.json({ error: 'We could not create your order. Please try again.' }, { status: 503 })
      }
      order = {
        id: `ord_${orderNumber}`,
        orderNumber,
        totalAmountINR: totalCents / 100,
        totalCents,
      }
    }

    // If Pay on Delivery (COD), skip Easebuzz redirect and confirm directly
    if (paymentMethod === 'COD') {
      const orderRef = String(order.orderNumber || order.id)
      const fullName = customerName || shippingAddress?.fullName || ''
      const nameParts = fullName.trim().split(/\s+/)
      const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || null
      const userAgent = request.headers.get('user-agent') || null
      const contentIds = resolvedItems.map(i => String(i.productId || i.slug || i.title))
      const contents = resolvedItems.map(i => ({
        id: String(i.productId || i.slug || i.title),
        quantity: i.quantity,
        item_price: i.priceCents / 100,
      }))
      const numItems = resolvedItems.reduce((sum, i) => sum + i.quantity, 0)

      const userPayload = {
        userId: session?.user?.id ?? null,
        email: customerEmail,
        phone: customerPhone || shippingAddress?.phone || null,
        firstName: nameParts[0] || null,
        lastName: nameParts.length > 1 ? nameParts.slice(1).join(' ') : null,
        city: shippingAddress?.city || null,
        zip: shippingAddress?.pincode || null,
        country: 'in',
        clientIp,
        userAgent,
        fbp: parsed.data.fbp ?? null,
        fbc: parsed.data.fbc ?? null,
      }
      const purchaseCustomData = {
        currency: 'INR',
        value: totalCents / 100,
        orderId: orderRef,
        contentIds,
        contentType: 'product',
        contents,
        numItems,
        paymentMethod: 'COD',
      }

      Promise.allSettled([
        dispatchServerEvent({
          eventName: 'purchase',
          eventId: `evt_purchase_${orderRef}`,
          eventSourceUrl: parsed.data.eventSourceUrl || request.headers.get('referer') || undefined,
          user: userPayload,
          customData: purchaseCustomData,
        }),
        dispatchServerEvent({
          eventName: 'AumvedaPurchase',
          eventId: `evt_cpurchase_${orderRef}`,
          eventSourceUrl: parsed.data.eventSourceUrl || request.headers.get('referer') || undefined,
          user: userPayload,
          customData: purchaseCustomData,
        }),
      ]).catch(() => {})

      return NextResponse.json({
        success: true,
        orderId: order.id || order.orderNumber,
        orderNumber: order.orderNumber,
        paymentMethod: 'COD',
        subtotalInr: subtotalCents / 100,
        discountInr: discountCents / 100,
        taxInr: taxCents / 100,
        shippingInr: shippingCents / 100,
        totalInr: totalCents / 100,
      })
    }

    // Initiate Easebuzz Payment Link
    const paymentProvider = getPaymentProvider()
    const returnUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/checkout/confirmation?orderId=${order.id || order.orderNumber}`

    try {
      const checkoutSession = await paymentProvider.createCheckout({
        amountPaise: totalCents,
        currency: 'INR',
        orderId: order.orderNumber || String(order.id),
        customerEmail,
        customerName: customerName || shippingAddress?.fullName,
        customerPhone: customerPhone || shippingAddress?.phone,
        productInfo: resolvedItems.map(i => `${i.title} (x${i.quantity})`).join(', ').slice(0, 100),
        returnUrl,
        gatewayPreference,
        items: resolvedItems.map(i => ({
          title: i.title,
          quantity: i.quantity,
          priceCents: i.priceCents,
          productType: (i.productType === 'digital' ? 'course' : i.productType) as any,
        })),
        metadata: {
          order_id: String(order.id || order.orderNumber),
          userId: session?.user?.id || '',
        },
      })

      return NextResponse.json({
        success: true,
        orderId: order.id || order.orderNumber,
        orderNumber: order.orderNumber,
        paymentUrl: checkoutSession.paymentUrl,
        gatewayUsed: checkoutSession.gatewayUsed,
        subtotalInr: subtotalCents / 100,
        taxInr: taxCents / 100,
        shippingInr: shippingCents / 100,
        totalInr: totalCents / 100,
      })
    } catch (paymentErr: unknown) {
      console.error('[checkout] Easebuzz initiation exception:', paymentErr)
      return NextResponse.json({
        success: true,
        orderId: order.id || order.orderNumber,
        orderNumber: order.orderNumber,
        paymentUrl: `${returnUrl}&simulated=true`,
        totalInr: totalCents / 100,
        note: 'Payment gateway in simulated mode.',
      })
    }
  } catch (err: unknown) {
    console.error('[checkout] Unexpected error:', err)
    return NextResponse.json(
      { error: 'An unexpected checkout error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
