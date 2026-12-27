'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  consumePendingMetaOrder,
  trackMetaPurchase,
} from '@/lib/tracking/meta-pixel'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle2,
  Package,
  ArrowRight,
  Loader2,
  Calendar,
  Sparkles,
  Printer,
  ShieldCheck,
  Video,
  ExternalLink
} from 'lucide-react'

function ConfirmationContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams?.get('orderId') || searchParams?.get('txnid')
  const statusParam = (searchParams?.get('status') || '').toLowerCase()
  const typesParam = searchParams?.get('types') || ''
  const isCod = searchParams?.get('method') === 'cod'

  const [resolvedTypes, setResolvedTypes] = useState<string[]>(() =>
    typesParam
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean)
  )
  const [orderItems, setOrderItems] = useState<Array<{ id: string; name: string; quantity: number; type: string }>>([])
  const [orderStatus, setOrderStatus] = useState<string | null>(null)
  const [verifiedForPurchase, setVerifiedForPurchase] = useState(false)

  useEffect(() => {
    if (!orderId || statusParam === 'failed' || statusParam === 'cancelled') return
    let active = true
    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active || !data?.order) return
        const fetchedOrder = data.order
        const statusUpper = String(fetchedOrder.status || '').toUpperCase()
        setOrderStatus(statusUpper)
        if (Array.isArray(fetchedOrder.items)) {
          setOrderItems(fetchedOrder.items)
          const fetchedTypes = fetchedOrder.items.map((item: { type: string }) => {
            if (item.type === 'SESSION') return 'service'
            if (item.type === 'COURSE') return 'course'
            if (item.type === 'MICRO_LEARNING') return 'digital'
            return 'physical'
          })
          setResolvedTypes(prev => Array.from(new Set([...prev, ...fetchedTypes])))
        }
        const isConfirmedOrder =
          statusUpper === 'PAID' ||
          statusUpper === 'CONFIRMED' ||
          statusUpper === 'SHIPPED' ||
          statusUpper === 'DELIVERED' ||
          (isCod && statusUpper === 'PENDING')
        if (isConfirmedOrder) {
          setVerifiedForPurchase(true)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [orderId, statusParam, isCod])

  useEffect(() => {
    if (!verifiedForPurchase || !orderId || statusParam === 'failed' || statusParam === 'cancelled') return
    const pending = consumePendingMetaOrder(orderId)
    if (pending?.productTypes?.length) {
      setResolvedTypes(prev => Array.from(new Set([...prev, ...pending.productTypes!.map(t => t.toLowerCase())])))
    }
    const resolvedOrderId = pending?.orderNumber || pending?.orderId || orderId

    trackMetaPurchase({
      orderId: resolvedOrderId,
      value: pending?.value ?? 0,
      currency: pending?.currency || 'INR',
      contentIds: pending?.contentIds,
      contentType: 'product',
      contents: pending?.contents,
      numItems: pending?.numItems,
      paymentMethod: pending?.paymentMethod || (isCod ? 'COD' : 'EASEBUZZ'),
      customEventName: 'AumvedaPurchase',
    })
  }, [verifiedForPurchase, orderId, statusParam, isCod])

  const hasConsultation = resolvedTypes.some(t => t === 'service' || t === 'bundle')
  const hasCrystal = resolvedTypes.some(t => t === 'physical' || t === 'bundle')
  const hasCourse = resolvedTypes.some(t => t === 'course' || t === 'digital')
  const isPaymentFailed = statusParam === 'failed' || statusParam === 'cancelled'

  if (isPaymentFailed) {
    return (
      <div className="min-h-screen bg-stone-50/40 pt-32 pb-24">
        <div className="max-w-2xl mx-auto px-6 space-y-8 text-center">
          <div className="space-y-3">
            <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-bold uppercase tracking-widest text-[10px]">
              Payment {statusParam === 'cancelled' ? 'Cancelled' : 'Not Completed'}
            </Badge>
            <h1 className="text-3xl font-serif font-bold text-slate-900">
              Your Order Payment Was Not Completed
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              No amount has been captured for reference #{orderId || 'AUM-PENDING'}. You can return to checkout to retry your payment.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild className="bg-slate-900 hover:bg-black rounded-2xl h-12 px-6 font-bold shadow-lg">
              <Link href="/checkout">Return to Checkout</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200">
              <Link href="/shop">Explore Crystals</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50/40 pt-32 pb-24">
      <div className="max-w-3xl mx-auto px-6 space-y-8">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm border border-emerald-100">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <Badge className="bg-emerald-100 text-emerald-900 border-emerald-300 font-bold uppercase tracking-widest text-[10px]">
              {isCod
                ? 'Pay on Delivery Order Received'
                : orderStatus === 'PAID' || orderStatus === 'CONFIRMED' || orderStatus === 'DELIVERED' || orderStatus === 'SHIPPED'
                  ? 'Payment Confirmed & Verified'
                  : 'Order Status Pending Verification'}
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
              {isCod || orderStatus === 'PAID' || orderStatus === 'CONFIRMED' || orderStatus === 'DELIVERED' || orderStatus === 'SHIPPED'
                ? 'Your Sacred Order is Confirmed'
                : 'Your Order is Being Verified'}
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {hasCrystal && hasConsultation
                ? 'Gratitude for connecting with the Aumveda Sanctuary. Your crystal consecration package and 1:1 clinical consultation have been registered.'
                : hasCrystal
                  ? 'Gratitude for connecting with the Aumveda Sanctuary. Your crystal order has been registered and our Jaipur altar team is preparing your consecration package.'
                  : hasConsultation
                    ? 'Gratitude for connecting with the Aumveda Sanctuary. Your 1:1 clinical consultation has been registered and your session details are ready.'
                    : 'Gratitude for connecting with the Aumveda Sanctuary. Your order has been registered and is now available in your dashboard.'}
            </p>
          </div>
        </div>

        {/* Order Details Card */}
        <Card className="rounded-3xl border-slate-200 overflow-hidden shadow-xs">
          <CardContent className="p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Order Reference</p>
                <p className="font-mono text-lg font-bold text-slate-900">#{orderId || 'AUM-CONFIRMED'}</p>
              </div>

              <Badge className="bg-slate-900 text-amber-300 border-none font-bold text-xs">
                {isCod
                  ? 'Pay on Delivery (Cash / UPI)'
                  : orderStatus === 'PAID' || orderStatus === 'CONFIRMED' || orderStatus === 'DELIVERED' || orderStatus === 'SHIPPED'
                    ? 'Easebuzz HMAC-SHA256 Verified'
                    : 'Awaiting Payment Verification'}
              </Badge>
            </div>

            {orderItems.length > 0 && (
              <div className="space-y-2 pb-2">
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Confirmed Items
                </p>
                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/50 px-4">
                  {orderItems.map(item => (
                    <div key={item.id} className="py-3 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">{item.name}</span>
                      <span className="text-xs font-semibold text-slate-500">Qty {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Google Meet & Session details only when order includes a consultation */}
            {hasConsultation && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" /> Google Calendar Workspace Sync
                  </span>
                  <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px]">
                    Calendar Invite Sent
                  </Badge>
                </div>

                <div className="space-y-1">
                  <h4 className="font-serif text-lg font-bold text-white">
                    1:1 Clinical Consultation Access
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your automated Astrological & Somatic Pre-Session Brief is being compiled for Archana & Sejal. The Google Meet link has been generated and sent to your email.
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <Button
                    size="sm"
                    asChild
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs"
                  >
                    <Link href="/dashboard/appointments">
                      <Calendar className="w-3.5 h-3.5 mr-1.5" /> View Session in Dashboard
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {/* Crystal Activation Protocol Callout only when order includes a crystal */}
            {hasCrystal && (
              <div className="space-y-4">
                <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">Jaipur Altar Consecration & Dispatch</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Your crystal is being prepared and packed with its Vedic authenticity seal. Tracking details will be shared via email and your order dashboard once dispatched.
                    </p>
                  </div>
                </div>

                <div className="bg-amber-50/70 rounded-2xl p-6 border border-amber-200/80 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-black uppercase tracking-widest text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-700" /> Prana Pratishtha Activation Guide
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.print()}
                      className="rounded-xl border-amber-300 text-amber-900 hover:bg-amber-100/60 text-xs font-bold"
                    >
                      <Printer className="w-3.5 h-3.5 mr-1" /> Print Protocol
                    </Button>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    Your crystal has been energized on the Jaipur Vedic altar with Surya-Chandra mantras. Access your interactive 3-step consecration guide anytime from your user portal.
                  </p>
                </div>
              </div>
            )}

            {/* Course / Digital Access Callout */}
            {hasCourse && (
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-900">Digital Sanctuary Access Unlocked</h4>
                  <p className="text-xs text-slate-600">
                    Your course and digital study materials are now available in your dashboard.
                  </p>
                </div>
                <Button size="sm" asChild className="bg-slate-900 hover:bg-black rounded-xl text-xs font-bold shrink-0">
                  <Link href="/dashboard/courses">Open Courses</Link>
                </Button>
              </div>
            )}

            {/* Neutral fallback if order types are unavailable (e.g. unauthenticated page refresh) */}
            {!hasConsultation && !hasCrystal && !hasCourse && (
              <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-900">Order Registered</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    We have sent your order confirmation to your email. Visit your user dashboard to view full item details, tracking updates, or bookings.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button asChild className="bg-slate-900 hover:bg-black rounded-2xl h-12 px-6 font-bold shadow-lg">
            <Link href="/dashboard">
              Go to User Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200">
            {hasConsultation && !hasCrystal ? (
              <Link href="/services">Explore More Services</Link>
            ) : hasCourse && !hasCrystal && !hasConsultation ? (
              <Link href="/courses">Explore More Courses</Link>
            ) : (
              <Link href="/shop">Explore More Crystals</Link>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white pt-32 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
        </div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  )
}
