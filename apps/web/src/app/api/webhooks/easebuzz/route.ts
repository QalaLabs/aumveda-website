import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@aumveda/db'
import { getPaymentProvider } from '@/lib/payment/easebuzz'
import { syncBookingToGoogleCalendar } from '@/lib/calendar/google-calendar'
import { generatePreSessionBrief } from '@/lib/briefs/brief-generator'
import { dispatchServerEvent } from '@/lib/tracking/gtm-server'
import { appendPurchaseToSheet } from '@/lib/google-sheets'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    // ── 0. PRESERVE RAW PAYLOAD FOR STRICT HMAC-SHA512 VERIFICATION ──
    const rawBodyText = await req.text()
    let payload: Record<string, unknown> = {}
    const contentType = req.headers.get('content-type') || ''

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const params = new URLSearchParams(rawBodyText)
      params.forEach((val, key) => {
        payload[key] = val
      })
    } else {
      try {
        payload = JSON.parse(rawBodyText)
      } catch {
        payload = {}
      }
    }

    const txnid = (payload.txnid as string) || (payload.order_id as string) || ''
    const easepayid = (payload.easepayid as string) || (payload.payment_id as string) || (txnid ? `tx_${txnid}` : '')
    const eventId = easepayid || txnid

    if (!eventId) {
      return NextResponse.json({ error: 'Missing transaction identifier (txnid/easepayid)' }, { status: 400 })
    }

    // ── 1. STRICT SIGNATURE & HMAC-SHA512 CHECKSUM VERIFICATION ──────
    const hmacHeader = req.headers.get('x-easebuzz-signature') || req.headers.get('x-webhook-signature') || undefined
    const paymentProvider = getPaymentProvider()

    let webhookResult
    try {
      // Pass rawBodyText to verify strict HMAC-SHA512 over raw request payload
      webhookResult = await paymentProvider.processWebhook(payload, rawBodyText, hmacHeader)
    } catch (verifyErr: unknown) {
      console.error('[Easebuzz Webhook] Verification failed:', verifyErr)
      return NextResponse.json(
        { error: 'Webhook signature verification failed' },
        { status: 400 }
      )
    }

    // ── 2. WEBHOOK EVENT LOG IDEMPOTENCY GUARD ────────────────────────
    try {
      const existingLog = await prisma.webhookEventLog.findUnique({
        where: { eventId },
      })

      if (existingLog && (existingLog.status === 'PROCESSED' || existingLog.status === 'PROCESSING')) {
        console.log(`[Easebuzz Webhook] Idempotent skip: Event ${eventId} already ${existingLog.status}.`)
        return NextResponse.json({
          ok: true,
          status: 'ignored_duplicate',
          message: 'Webhook already processed idempotently',
          gatewayOrderId: txnid,
          easebuzzTxnId: easepayid,
        })
      }

      if (!existingLog) {
        try {
          await prisma.webhookEventLog.create({
            data: {
              gateway: (payload.key as string)?.includes('sec') ? 'EASEBUZZ_SECONDARY' : 'EASEBUZZ_PRIMARY',
              eventId,
              eventType: (payload.status as string) === 'success' ? 'payment.success' : 'payment.failed',
              payload: JSON.parse(JSON.stringify(payload)),
              status: 'PROCESSING',
            },
          })
        } catch (createErr: any) {
          if (createErr?.code === 'P2002') {
            console.log(`[Easebuzz Webhook] Concurrent duplicate skip for event ${eventId}.`)
            return NextResponse.json({
              ok: true,
              status: 'ignored_duplicate',
              message: 'Concurrent webhook already being processed',
              gatewayOrderId: txnid,
              easebuzzTxnId: easepayid,
            })
          }
          console.warn('[Easebuzz Webhook] Warning creating WebhookEventLog:', createErr)
        }
      }
    } catch (dbErr) {
      console.warn('[Easebuzz Webhook] DB idempotency check warning:', dbErr)
    }

    if (!webhookResult) {
      return NextResponse.json({ error: 'Unable to parse webhook payload' }, { status: 400 })
    }

    const { orderId, status, gateway } = webhookResult
    console.log(`[Easebuzz Webhook] Verified event for order ${orderId}, status=${status}, gateway=${gateway}`)

    // ── 3. TRANSACTION IDEMPOTENCY & STATE MACHINE TRANSITION ─────────
    const numericOrderId = parseInt(String(orderId || txnid.replace(/^AUM-/, '').split('-')[0]), 10)
    let order: any = null
    try {
      order = await prisma.order.findFirst({
        where: {
          OR: [
            ...(isNaN(numericOrderId) ? [] : [{ id: numericOrderId }]),
            { orderNumber: String(orderId) },
            { orderNumber: txnid },
            { gatewayOrderId: txnid },
            { easebuzzOrderId: txnid },
            ...(easepayid ? [{ gatewayPaymentId: easepayid }, { easebuzzPaymentId: easepayid }] : []),
          ],
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          user: {
            include: {
              portalData: true,
            },
          },
        },
      })
    } catch (orderLookupErr) {
      console.warn('[Easebuzz Webhook] Order query warning:', orderLookupErr)
    }

    if (order) {
      // Check transaction idempotency to prevent duplicate order processing
      const isAlreadyPaid = order.paymentStatus === 'PAID' || order.status === 'PAID'
      const isMatchingTxn =
        (order.gatewayOrderId && order.gatewayOrderId === txnid) ||
        (order.easebuzzOrderId && order.easebuzzOrderId === txnid) ||
        (order.gatewayPaymentId && order.gatewayPaymentId === easepayid) ||
        (order.easebuzzPaymentId && order.easebuzzPaymentId === easepayid)

      if (isAlreadyPaid && isMatchingTxn) {
        console.log(`[Easebuzz Webhook] Transaction Idempotency skip: Order ${order.id} already PAID with transaction ${txnid} / ${easepayid}`)
        return NextResponse.json({
          ok: true,
          status: 'ignored_duplicate_order',
          message: 'Order already fulfilled and paid idempotently',
          orderId: order.id,
          gatewayOrderId: txnid,
          easebuzzTxnId: easepayid,
        })
      }

      if (status === 'SUCCESS') {
        const expectedPaise =
          typeof order.totalCents === 'number' && order.totalCents > 0
            ? order.totalCents
            : Math.round(Number(order.totalAmountINR ?? 0) * 100)
        const rawPaidAmount = Number(payload.amount ?? payload.net_amount_debit ?? 0)
        const paidPaise = Math.round(rawPaidAmount * 100)

        if (!Number.isFinite(rawPaidAmount) || paidPaise <= 0 || (expectedPaise > 0 && Math.abs(paidPaise - expectedPaise) > 100)) {
          console.error(
            `[Easebuzz Webhook] Amount mismatch for order ${order.id}: expected ${expectedPaise} paise, got ${paidPaise} paise`
          )
          await prisma.webhookEventLog
            .update({
              where: { eventId },
              data: { status: 'AMOUNT_MISMATCH', processedAt: new Date() },
            })
            .catch(() => null)
          return NextResponse.json(
            { error: 'Payment amount does not match order total' },
            { status: 400 }
          )
        }

        // Atomically transition Order to PAID and decrement physical product inventory
        const transitioned = await prisma.$transaction(async (tx) => {
          const updated = await tx.order.updateMany({
            where: {
              id: order.id,
              paymentStatus: { not: 'PAID' },
            },
            data: {
              status: 'PAID',
              paymentStatus: 'PAID',
              paidAt: new Date(),
              easebuzzPaymentId: easepayid,
              gatewayPaymentId: easepayid,
              gatewayOrderId: txnid,
              easebuzzOrderId: txnid,
              paymentGateway: gateway.includes('SECONDARY') ? 'EASEBUZZ_SECONDARY' : 'EASEBUZZ_PRIMARY',
              gateway,
              activationGuideSent: true,
              paymentMeta: JSON.parse(JSON.stringify(payload)),
            },
          })

          if (updated.count === 0) {
            return false
          }

          for (const item of order.items || []) {
            if (item.productId && item.itemType === 'PRODUCT') {
              await tx.product.updateMany({
                where: { id: item.productId, inventoryCount: { gte: item.quantity } },
                data: { inventoryCount: { decrement: item.quantity } },
              })
            }
          }

          return true
        })

        if (!transitioned) {
          console.log(`[Easebuzz Webhook] Order ${order.id} already transitioned to PAID by concurrent worker.`)
          return NextResponse.json({
            ok: true,
            status: 'ignored_duplicate_order',
            message: 'Order already fulfilled and paid idempotently',
            orderId: order.id,
            gatewayOrderId: txnid,
            easebuzzTxnId: easepayid,
          })
        }

        // Check for 1:1 Consultation / Service Booking items in Order
        const serviceItems = order.items.filter(
          (item: any) => item.itemType === 'SERVICE' || item.product?.productType === 'service'
        )

        for (const sItem of serviceItems) {
          try {
            const itemName: string = sItem.name ?? sItem.title ?? 'Consultation Session'
            const practitionerName: 'Archana Jain' | 'Sejal Jain' | 'Both (Dual Synergy)' = itemName.includes('Archana')
              ? 'Archana Jain'
              : itemName.includes('Sejal')
                ? 'Sejal Jain'
                : 'Both (Dual Synergy)'

            const serviceType = practitionerName === 'Archana Jain'
              ? 'ASTROLOGY_ARCHANA'
              : practitionerName === 'Sejal Jain'
                ? 'SOMATIC_SEJAL'
                : 'DUAL_SYNERGY'

            // Check if serviceBooking already created for this order & practitioner
            const existingBooking = await prisma.serviceBooking.findFirst({
              where: {
                orderId: String(order.id),
                practitionerName,
              },
            })

            if (existingBooking) {
              console.log(`[Easebuzz Webhook] ServiceBooking for order ${order.id} (${practitionerName}) already exists. Skipping duplicate.`)
              continue
            }

            // Schedule session
            const startTime = new Date(Date.now() + 24 * 3600_000) // Default or client specified
            const endTime = new Date(startTime.getTime() + 60 * 60_000)

            const serviceBooking = await prisma.serviceBooking.create({
              data: {
                bookingReference: `BK-${order.orderNumber || order.id}-${Date.now().toString().slice(-4)}`,
                userId: order.userId ?? null,
                practitionerName,
                serviceType: serviceType as any,
                status: 'SCHEDULED',
                scheduledStartTime: startTime,
                scheduledEndTime: endTime,
                feeINR: sItem.totalPriceINR || 4500,
                orderId: String(order.id),
              },
            })

            // Trigger Google Calendar Workspace synchronization
            const calendarResult = await syncBookingToGoogleCalendar({
              bookingId: serviceBooking.id,
              practitioner: practitionerName,
              serviceTitle: itemName,
              clientName: order.customerName || 'Aumveda Seeker',
              clientEmail: order.customerEmail || '',
              clientPhone: order.customerPhone || undefined,
              startTime,
              endTime,
              portalSummary: order.user?.portalData ? {
                chakra: order.user.portalData.chakraSelected || undefined,
                archetype: order.user.portalData.archetypeSelected || undefined,
                intention: order.user.portalData.intentionText || undefined,
              } : undefined,
            })

            if (calendarResult.meetingUrl) {
              await prisma.serviceBooking.update({
                where: { id: serviceBooking.id },
                data: {
                  meetingUrl: calendarResult.meetingUrl,
                  calEventId: calendarResult.calendarEventId,
                },
              })
            }

            // Generate Pre-Session Astrological / Somatic Brief
            if (order.userId) {
              await generatePreSessionBrief({
                bookingId: serviceBooking.id,
                orderId: String(order.id),
                userId: order.userId,
                practitionerName,
                serviceType,
                googleCalendarEventId: calendarResult.calendarEventId,
              })
            }
          } catch (sessionErr) {
            console.error('[Easebuzz Webhook] Error provisioning consultation session:', sessionErr)
          }
        }

        // Check for Course enrollments
        const courseItems = order.items.filter((item: any) => item.itemType === 'COURSE' || item.courseId)
        for (const cItem of courseItems) {
          if (cItem.courseId && order.userId) {
            await prisma.courseEnrollment.upsert({
              where: {
                userId_courseId: {
                  userId: order.userId,
                  courseId: cItem.courseId,
                },
              },
              create: {
                userId: order.userId,
                courseId: cItem.courseId,
                status: 'ACTIVE',
                orderId: String(order.id),
              },
              update: {
                status: 'ACTIVE',
              },
            }).catch(e => console.error('[Easebuzz Webhook] Course enrollment error:', e))
          }
        }

        // Dispatch Meta CAPI Purchase + Custom AumvedaPurchase (deduplicated with browser Pixel via orderRef)
        try {
          const orderRef = String(order.orderNumber || order.id)
          const nameParts = (order.customerName || '').trim().split(/\s+/)
          const contentIds = (order.items || []).map((item: any) =>
            String(item.productId || item.courseId || item.name || item.id)
          )
          const contents = (order.items || []).map((item: any) => ({
            id: String(item.productId || item.courseId || item.name || item.id),
            quantity: item.quantity || 1,
            item_price: Number(item.unitPriceINR || (item.priceCents ? item.priceCents / 100 : 0)),
          }))
          const numItems = (order.items || []).reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)
          const totalInr = Number(order.totalAmountINR || (order.totalCents ? order.totalCents / 100 : 0))

          const userPayload = {
            userId: order.userId || null,
            email: order.customerEmail || order.user?.email || null,
            phone: order.customerPhone || null,
            firstName: nameParts[0] || null,
            lastName: nameParts.length > 1 ? nameParts.slice(1).join(' ') : null,
            country: 'in',
          }
          const purchaseCustomData = {
            currency: order.currency || 'INR',
            value: totalInr,
            orderId: orderRef,
            contentIds,
            contentType: 'product',
            contents,
            numItems,
            paymentMethod: 'EASEBUZZ',
          }

          Promise.allSettled([
            dispatchServerEvent({
              eventName: 'purchase',
              eventId: `evt_purchase_${orderRef}`,
              user: userPayload,
              customData: purchaseCustomData,
            }),
            dispatchServerEvent({
              eventName: 'AumvedaPurchase',
              eventId: `evt_cpurchase_${orderRef}`,
              user: userPayload,
              customData: purchaseCustomData,
            }),
            ...(courseItems.length > 0
              ? [
                  dispatchServerEvent({
                    eventName: 'course_enrolled',
                    eventId: `evt_enroll_${orderRef}`,
                    user: userPayload,
                    customData: {
                      ...purchaseCustomData,
                      courseId: String(courseItems[0].courseId || ''),
                    },
                  }),
                ]
              : []),
            appendPurchaseToSheet({
              purchasedAt: new Date().toISOString(),
              orderNumber: String(order.orderNumber || orderRef),
              orderId: String(order.id || orderRef),
              paymentMethod: 'ONLINE',
              paymentStatus: 'PAID',
              gateway,
              customerName: order.customerName || order.user?.name || null,
              customerEmail: order.customerEmail || order.user?.email || null,
              customerPhone: order.customerPhone || null,
              totalInr,
              subtotalInr: order.gstBreakdown?.subtotalInr ?? null,
              discountInr: order.gstBreakdown?.discountInr ?? null,
              taxInr: order.gstBreakdown?.taxInr ?? null,
              shippingInr: order.gstBreakdown?.shippingInr ?? null,
              promoCode: order.gstBreakdown?.promoCode ?? null,
              items: (order.items || [])
                .map((item: any) => `${item.name || item.title || 'Item'} x${item.quantity || 1}`)
                .join(', '),
              city: order.shippingAddress?.city ?? null,
              pincode: order.shippingAddress?.pincode ?? null,
            }),
          ]).catch(() => {})
        } catch (trackErr) {
          console.warn('[Easebuzz Webhook] Meta CAPI dispatch warning:', trackErr)
        }
      } else if (status === 'CANCELLED' || status === 'FAILED') {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: status === 'CANCELLED' ? 'CANCELLED' : 'PENDING',
            paymentStatus: status === 'CANCELLED' ? 'CANCELLED' : 'FAILED',
            paymentMeta: JSON.parse(JSON.stringify(payload)),
          },
        }).catch(err => console.error('[Easebuzz Webhook] Failed to update failed order:', err))
      }
    }

    // ── 4. MARK WEBHOOK LOG AS PROCESSED ─────────────────────────────
    try {
      await prisma.webhookEventLog.update({
        where: { eventId },
        data: {
          status: 'PROCESSED',
          processedAt: new Date(),
        },
      })
    } catch {
      // Non-critical if table absent in local fallback
    }

    return NextResponse.json({
      ok: true,
      status: 'processed',
      orderId: order?.id || orderId,
      gateway,
      paymentStatus: status,
    })
  } catch (err: unknown) {
    console.error('[Easebuzz Webhook Exception]:', err)
    return NextResponse.json(
      { error: 'Internal webhook handling error', message: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  // Easebuzz callback redirect after completion can arrive as GET
  const searchParams = req.nextUrl.searchParams
  const txnid = searchParams.get('txnid') || ''
  const status = searchParams.get('status') || 'pending'
  const siteUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aumveda.com'

  return NextResponse.redirect(`${siteUrl}/checkout/confirmation?txnid=${txnid}&status=${status}`)
}
