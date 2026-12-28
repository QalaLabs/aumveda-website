'use client'

import { trackClarityEvent } from '@/components/analytics/ClarityAnalytics'
import { getAttributionContext } from '@/lib/tracking/attribution'

export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || '1085181147075446'

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    _fbq?: unknown
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || ''
const GOOGLE_ADS_LEAD_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || ''
const GOOGLE_ADS_PURCHASE_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL || ''

export function callGtag(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  try {
    window.gtag('event', eventName, params)
  } catch {
    // Never let gtag errors affect UI
  }
}

const ECOMMERCE_EVENTS = new Set([
  'view_item',
  'add_to_cart',
  'begin_checkout',
  'purchase',
])

export function pushDataLayer(
  event: string,
  variables: Record<string, unknown> = {}
) {
  if (typeof window === 'undefined') return
  try {
    const attr = getAttributionContext()
    window.dataLayer = window.dataLayer || []
    if (ECOMMERCE_EVENTS.has(event)) {
      window.dataLayer.push({ ecommerce: null })
    }
    window.dataLayer.push({
      event,
      role_user_id: attr.roleUserId,
      user_id: attr.userId,
      user_role: attr.userRole,
      anonymous_id: attr.anonymousId,
      device_id: attr.device.deviceId,
      madid: attr.madid,
      device_type: attr.device.deviceType,
      device_os: attr.device.os,
      device_browser: attr.device.browser,
      timezone: attr.device.timezone,
      local_date: attr.localDate,
      occurred_at: attr.occurredAt,
      fbclid: attr.lastTouch.fbclid || attr.firstTouch.fbclid || undefined,
      gclid: attr.lastTouch.gclid || attr.firstTouch.gclid || undefined,
      gbraid: attr.lastTouch.gbraid || attr.firstTouch.gbraid || undefined,
      wbraid: attr.lastTouch.wbraid || attr.firstTouch.wbraid || undefined,
      ttclid: attr.lastTouch.ttclid || attr.firstTouch.ttclid || undefined,
      msclkid: attr.lastTouch.msclkid || attr.firstTouch.msclkid || undefined,
      utm_source: attr.lastTouch.utm_source || attr.firstTouch.utm_source || undefined,
      utm_medium: attr.lastTouch.utm_medium || attr.firstTouch.utm_medium || undefined,
      utm_campaign: attr.lastTouch.utm_campaign || attr.firstTouch.utm_campaign || undefined,
      utm_content: attr.lastTouch.utm_content || attr.firstTouch.utm_content || undefined,
      utm_term: attr.lastTouch.utm_term || attr.firstTouch.utm_term || undefined,
      ...variables,
    })
  } catch {
    // Never let dataLayer errors affect UI
  }
}

export interface MetaContentItem {
  id: string
  quantity: number
  item_price?: number
}

export interface MetaLeadParams {
  leadSource: string
  tool?: string
  goal?: string
  result?: string
  contentName?: string
  contentCategory?: string
  value?: number
  currency?: string
  customEventName?: string
  metadata?: Record<string, unknown>
}

export interface MetaPurchaseParams {
  orderId: string
  value: number
  currency?: string
  contentIds?: string[]
  contentType?: 'product' | 'product_group'
  contents?: MetaContentItem[]
  numItems?: number
  paymentMethod?: string
  customEventName?: string
  metadata?: Record<string, unknown>
}

export interface MetaCartItemParams {
  contentId: string
  contentName: string
  contentType?: 'product' | 'product_group'
  value: number
  currency?: string
  quantity?: number
  category?: string
}

export function generateClientEventId(prefix = 'evt'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14)
  return `${prefix}_${Date.now()}_${rand}`
}

export function getMetaCookies(): { fbp: string | null; fbc: string | null } {
  if (typeof document === 'undefined') return { fbp: null, fbc: null }
  const cookies = document.cookie ? document.cookie.split('; ') : []
  let fbp: string | null = null
  let fbc: string | null = null

  for (const cookie of cookies) {
    if (cookie.startsWith('_fbp=')) {
      fbp = decodeURIComponent(cookie.slice(5))
    } else if (cookie.startsWith('_fbc=')) {
      fbc = decodeURIComponent(cookie.slice(5))
    }
  }

  // Fallback: synthesize _fbc from fbclid query param if cookie not yet set
  if (!fbc && typeof window !== 'undefined') {
    const fbclid = new URLSearchParams(window.location.search).get('fbclid')
    if (fbclid) {
      fbc = `fb.1.${Date.now()}.${fbclid}`
    }
  }

  return { fbp, fbc }
}

function callFbq(
  method: 'track' | 'trackCustom',
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string
) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  try {
    if (eventId) {
      window.fbq(method, eventName, params || {}, { eventID: eventId })
    } else if (params) {
      window.fbq(method, eventName, params)
    } else {
      window.fbq(method, eventName)
    }
  } catch {
    // Never let analytics throw in UI
  }
}

export function trackMetaPageView(eventId?: string): string {
  const id = eventId || generateClientEventId('pv')
  callFbq('track', 'PageView', undefined, id)
  if (typeof window !== 'undefined') {
    pushDataLayer('page_view', {
      event_id: id,
      meta_event_name: 'PageView',
      page_path: window.location.pathname,
      page_location: window.location.href,
      page_title: typeof document !== 'undefined' ? document.title : '',
    })
  }
  return id
}

/**
 * Fires both Meta's standard `Lead` event (for Meta ad attribution & optimization)
 * and a custom event (`AumvedaLead` by default) with rich funnel context.
 * Returns the shared eventId + fbp/fbc cookies for server-side CAPI deduplication.
 */
export function trackMetaLead(params: MetaLeadParams): {
  eventId: string
  customEventId: string
  fbp: string | null
  fbc: string | null
  eventSourceUrl: string | undefined
} {
  const eventId = generateClientEventId('lead')
  const customEventId = generateClientEventId('clead')
  const { fbp, fbc } = getMetaCookies()
  const eventSourceUrl =
    typeof window !== 'undefined' ? window.location.href : undefined

  const attr = getAttributionContext()
  const standardParams: Record<string, unknown> = {
    lead_id: eventId,
    external_id: attr.userId || attr.anonymousId,
    content_name: params.contentName || params.result || params.tool || params.leadSource,
    content_category: params.contentCategory || params.goal || 'lead_capture',
    currency: params.currency || 'INR',
    ...(typeof params.value === 'number' ? { value: params.value } : {}),
  }

  callFbq('track', 'Lead', standardParams, eventId)

  const customEventName = params.customEventName || 'AumvedaLead'
  callFbq(
    'trackCustom',
    customEventName,
    {
      lead_id: eventId,
      client_id: attr.anonymousId,
      device_id: attr.device.deviceId,
      session_id: attr.sessionId || '',
      lead_source: params.leadSource,
      tool: params.tool || params.leadSource,
      goal: params.goal || '',
      result: params.result || '',
      ...(params.metadata || {}),
    },
    customEventId
  )

  pushDataLayer('generate_lead', {
    event_id: eventId,
    lead_id: eventId,
    client_id: attr.anonymousId,
    session_id: attr.sessionId,
    custom_event_id: customEventId,
    meta_event_name: 'Lead',
    custom_event_name: customEventName,
    lead_source: params.leadSource,
    tool: params.tool || params.leadSource,
    goal: params.goal || '',
    result: params.result || '',
    content_name: params.contentName || params.result || params.tool || params.leadSource,
    content_category: params.contentCategory || params.goal || 'lead_capture',
    currency: params.currency || 'INR',
    ...(typeof params.value === 'number' ? { value: params.value } : {}),
    fbp,
    fbc,
  })

  callGtag('generate_lead', {
    event_id: eventId,
    currency: params.currency || 'INR',
    ...(typeof params.value === 'number' ? { value: params.value } : {}),
    lead_source: params.leadSource,
    content_name: params.contentName || params.result || params.tool || params.leadSource,
    content_category: params.contentCategory || params.goal || 'lead_capture',
  })

  if (GOOGLE_ADS_ID && GOOGLE_ADS_LEAD_LABEL) {
    callGtag('conversion', {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
      currency: params.currency || 'INR',
      ...(typeof params.value === 'number' ? { value: params.value } : {}),
      transaction_id: eventId,
    })
  }

  trackClarityEvent(
    customEventName,
    {
      lead_id: eventId,
      custom_event_id: customEventId,
      client_id: attr.anonymousId,
      anonymous_id: attr.anonymousId,
      device_id: attr.device.deviceId,
      session_id: attr.sessionId || '',
      lead_source: params.leadSource,
      tool: params.tool || params.leadSource,
      goal: params.goal || '',
      result: params.result || '',
    },
    'lead_captured'
  )

  return { eventId, customEventId, fbp, fbc, eventSourceUrl }
}

/**
 * Fires both Meta's standard `Purchase` event (for ROAS & ad attribution)
 * and a custom event (`AumvedaPurchase` by default), guarded against duplicate
 * firing on page refresh via sessionStorage.
 */
export function trackMetaPurchase(params: MetaPurchaseParams): {
  fired: boolean
  eventId: string
  customEventId: string
} {
  const eventId = `evt_purchase_${params.orderId}`
  const customEventId = `evt_cpurchase_${params.orderId}`

  if (typeof window !== 'undefined') {
    const storageKey = `aumveda_meta_purchase_${params.orderId}`
    try {
      if (window.sessionStorage.getItem(storageKey)) {
        return { fired: false, eventId, customEventId }
      }
      window.sessionStorage.setItem(storageKey, '1')
    } catch {
      // Ignore storage errors
    }
  }

  const standardParams: Record<string, unknown> = {
    value: params.value,
    currency: params.currency || 'INR',
    content_type: params.contentType || 'product',
    order_id: params.orderId,
    ...(params.contentIds?.length ? { content_ids: params.contentIds } : {}),
    ...(params.contents?.length ? { contents: params.contents } : {}),
    ...(typeof params.numItems === 'number' ? { num_items: params.numItems } : {}),
  }

  callFbq('track', 'Purchase', standardParams, eventId)

  const customEventName = params.customEventName || 'AumvedaPurchase'
  callFbq(
    'trackCustom',
    customEventName,
    {
      order_id: params.orderId,
      value: params.value,
      currency: params.currency || 'INR',
      payment_method: params.paymentMethod || 'PREPAID',
      ...(params.metadata || {}),
    },
    customEventId
  )

  const { fbp, fbc } = getMetaCookies()
  const currency = params.currency || 'INR'
  const items = (params.contents || []).map((c) => ({
    item_id: c.id,
    quantity: c.quantity,
    price: c.item_price ?? 0,
  }))

  pushDataLayer('purchase', {
    event_id: eventId,
    custom_event_id: customEventId,
    meta_event_name: 'Purchase',
    custom_event_name: customEventName,
    transaction_id: params.orderId,
    order_id: params.orderId,
    value: params.value,
    currency,
    payment_method: params.paymentMethod || 'PREPAID',
    content_type: params.contentType || 'product',
    content_ids: params.contentIds || [],
    num_items: params.numItems ?? items.reduce((sum, i) => sum + i.quantity, 0),
    fbp,
    fbc,
    ecommerce: {
      transaction_id: params.orderId,
      value: params.value,
      currency,
      items,
    },
  })

  callGtag('purchase', {
    event_id: eventId,
    transaction_id: params.orderId,
    value: params.value,
    currency,
    items,
  })

  if (GOOGLE_ADS_ID && GOOGLE_ADS_PURCHASE_LABEL) {
    callGtag('conversion', {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_PURCHASE_LABEL}`,
      value: params.value,
      currency,
      transaction_id: params.orderId,
    })
  }

  trackClarityEvent(
    customEventName,
    {
      order_id: params.orderId,
      payment_method: params.paymentMethod || 'PREPAID',
      value: String(params.value),
      currency,
    },
    'purchase_completed'
  )

  return { fired: true, eventId, customEventId }
}

export function trackMetaAddToCart(params: MetaCartItemParams): string {
  const eventId = generateClientEventId('atc')
  const qty = params.quantity ?? 1
  callFbq(
    'track',
    'AddToCart',
    {
      content_ids: [params.contentId],
      content_name: params.contentName,
      content_type: params.contentType || 'product',
      value: params.value * qty,
      currency: params.currency || 'INR',
      contents: [{ id: params.contentId, quantity: qty, item_price: params.value }],
    },
    eventId
  )
  callFbq('trackCustom', 'AumvedaAddToCart', {
    content_id: params.contentId,
    content_name: params.contentName,
    category: params.category || 'sanctuary',
    value: params.value * qty,
    currency: params.currency || 'INR',
  })
  pushDataLayer('add_to_cart', {
    event_id: eventId,
    meta_event_name: 'AddToCart',
    custom_event_name: 'AumvedaAddToCart',
    content_id: params.contentId,
    content_ids: [params.contentId],
    content_name: params.contentName,
    content_type: params.contentType || 'product',
    content_category: params.category || 'sanctuary',
    value: params.value * qty,
    currency: params.currency || 'INR',
    num_items: qty,
    ecommerce: {
      currency: params.currency || 'INR',
      value: params.value * qty,
      items: [
        {
          item_id: params.contentId,
          item_name: params.contentName,
          item_category: params.category || 'sanctuary',
          price: params.value,
          quantity: qty,
        },
      ],
    },
  })
  const attr = getAttributionContext()
  trackClarityEvent('AddToCart', {
    event_id: eventId,
    client_id: attr.anonymousId,
    device_id: attr.device.deviceId,
    session_id: attr.sessionId || '',
    content_id: params.contentId,
    content_name: params.contentName,
    category: params.category || 'sanctuary',
    value: String(params.value * qty),
  })
  reportEventToDb('add_to_cart', eventId, {
    contentId: params.contentId,
    contentName: params.contentName,
    contentCategory: params.category || 'sanctuary',
    value: params.value * qty,
    currency: params.currency || 'INR',
    numItems: qty,
  })
  return eventId
}

export function trackMetaInitiateCheckout(params: {
  contentIds: string[]
  contents: MetaContentItem[]
  value: number
  numItems: number
  currency?: string
}): string {
  const eventId = generateClientEventId('ic')
  callFbq(
    'track',
    'InitiateCheckout',
    {
      content_ids: params.contentIds,
      content_type: 'product',
      contents: params.contents,
      value: params.value,
      currency: params.currency || 'INR',
      num_items: params.numItems,
    },
    eventId
  )
  callFbq('trackCustom', 'AumvedaInitiateCheckout', {
    value: params.value,
    currency: params.currency || 'INR',
    num_items: params.numItems,
  })
  pushDataLayer('begin_checkout', {
    event_id: eventId,
    meta_event_name: 'InitiateCheckout',
    custom_event_name: 'AumvedaInitiateCheckout',
    content_ids: params.contentIds,
    content_type: 'product',
    value: params.value,
    currency: params.currency || 'INR',
    num_items: params.numItems,
    ecommerce: {
      currency: params.currency || 'INR',
      value: params.value,
      items: params.contents.map((c) => ({
        item_id: c.id,
        price: c.item_price ?? 0,
        quantity: c.quantity,
      })),
    },
  })
  trackClarityEvent(
    'InitiateCheckout',
    {
      value: String(params.value),
      num_items: String(params.numItems),
    },
    'begin_checkout'
  )
  reportEventToDb('initiate_checkout', eventId, {
    contentIds: params.contentIds,
    value: params.value,
    currency: params.currency || 'INR',
    numItems: params.numItems,
  })
  return eventId
}

export function trackMetaViewContent(params: MetaCartItemParams): string {
  const eventId = generateClientEventId('vc')
  callFbq(
    'track',
    'ViewContent',
    {
      content_ids: [params.contentId],
      content_name: params.contentName,
      content_type: params.contentType || 'product',
      value: params.value,
      currency: params.currency || 'INR',
    },
    eventId
  )
  pushDataLayer('view_item', {
    event_id: eventId,
    meta_event_name: 'ViewContent',
    content_id: params.contentId,
    content_ids: [params.contentId],
    content_name: params.contentName,
    content_type: params.contentType || 'product',
    content_category: params.category || 'sanctuary',
    value: params.value,
    currency: params.currency || 'INR',
    ecommerce: {
      currency: params.currency || 'INR',
      value: params.value,
      items: [
        {
          item_id: params.contentId,
          item_name: params.contentName,
          item_category: params.category || 'sanctuary',
          price: params.value,
          quantity: 1,
        },
      ],
    },
  })
  callGtag('view_item', {
    event_id: eventId,
    currency: params.currency || 'INR',
    value: params.value,
    items: [
      {
        item_id: params.contentId,
        item_name: params.contentName,
        item_category: params.category || 'sanctuary',
        price: params.value,
        quantity: 1,
      },
    ],
  })
  trackClarityEvent('ViewContent', {
    content_id: params.contentId,
    content_name: params.contentName,
    category: params.category || 'sanctuary',
  })
  reportEventToDb('view_item', eventId, {
    contentId: params.contentId,
    contentName: params.contentName,
    contentCategory: params.category || 'sanctuary',
    value: params.value,
    currency: params.currency || 'INR',
  })
  return eventId
}

export function trackMetaCompleteRegistration(params?: {
  contentName?: string
  status?: string
  value?: number
  currency?: string
}): string {
  const eventId = generateClientEventId('reg')
  callFbq(
    'track',
    'CompleteRegistration',
    {
      content_name: params?.contentName || 'Aumveda Sanctuary',
      status: params?.status || 'completed',
      currency: params?.currency || 'INR',
      ...(typeof params?.value === 'number' ? { value: params.value } : {}),
    },
    eventId
  )
  pushDataLayer('sign_up', {
    event_id: eventId,
    meta_event_name: 'CompleteRegistration',
    content_name: params?.contentName || 'Aumveda Sanctuary',
    status: params?.status || 'completed',
    currency: params?.currency || 'INR',
    ...(typeof params?.value === 'number' ? { value: params.value } : {}),
  })
  trackClarityEvent('CompleteRegistration', {
    content_name: params?.contentName || 'Aumveda Sanctuary',
    status: params?.status || 'completed',
  })
  reportEventToDb('sign_up', eventId, {
    contentName: params?.contentName || 'Aumveda Sanctuary',
    status: params?.status || 'completed',
    currency: params?.currency || 'INR',
    ...(typeof params?.value === 'number' ? { value: params.value } : {}),
  })
  return eventId
}

export interface PortalActionParams {
  workspace: 'client_sanctuary' | 'coach_portal'
  action: string
  category?: string
  label?: string
  value?: number
  customEventName?: string
  upgradeClarity?: boolean
  metadata?: Record<string, unknown>
}

export function reportEventToDb(
  eventName: string,
  eventId: string,
  customData: Record<string, unknown> = {}
) {
  if (typeof window === 'undefined') return
  try {
    const attr = getAttributionContext()
    fetch('/api/track/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        eventName,
        eventId,
        eventSourceUrl: window.location.href,
        anonymousId: attr.anonymousId,
        sessionId: attr.sessionId,
        pagePath: window.location.pathname,
        user: {
          userId: attr.userId,
          fbp: attr.fbp,
          fbc: attr.fbc,
          clientId: attr.anonymousId,
        },
        customData: {
          ...customData,
          roleUserId: attr.roleUserId,
          userRole: attr.userRole,
          madid: attr.madid,
          device: attr.device,
          occurredAt: attr.occurredAt,
          localDate: attr.localDate,
          firstTouch: attr.firstTouch,
          lastTouch: attr.lastTouch,
        },
      }),
    }).catch(() => {})
  } catch {
    // Non-blocking
  }
}

/**
 * Tracks logged-in actions inside Client Sanctuary (/dashboard) and Coach Portal (/practitioner)
 * across Meta Pixel (trackCustom), GTM dataLayer (sanctuary_action / coach_action), and Microsoft Clarity.
 */
export function trackPortalAction(params: PortalActionParams): string {
  const eventId = generateClientEventId(
    params.workspace === 'coach_portal' ? 'coach' : 'sanc'
  )
  const customEventName =
    params.customEventName ||
    (params.workspace === 'coach_portal' ? 'CoachAction' : 'SanctuaryAction')
  const gtmEvent =
    params.workspace === 'coach_portal' ? 'coach_action' : 'sanctuary_action'

  callFbq(
    'trackCustom',
    customEventName,
    {
      workspace: params.workspace,
      action: params.action,
      category: params.category || params.workspace,
      ...(params.label ? { label: params.label } : {}),
      ...(typeof params.value === 'number' ? { value: params.value } : {}),
      ...(params.metadata || {}),
    },
    eventId
  )

  pushDataLayer(gtmEvent, {
    event_id: eventId,
    custom_event_name: customEventName,
    workspace: params.workspace,
    action: params.action,
    content_category: params.category || params.workspace,
    content_name: params.label || params.action,
    ...(typeof params.value === 'number' ? { value: params.value } : {}),
  })

  trackClarityEvent(
    customEventName,
    {
      workspace: params.workspace,
      action: params.action,
      category: params.category || params.workspace,
      ...(params.label ? { label: params.label } : {}),
    },
    params.upgradeClarity ? `${params.workspace}:${params.action}` : undefined
  )

  reportEventToDb(customEventName, eventId, {
    workspace: params.workspace,
    action: params.action,
    category: params.category || params.workspace,
    label: params.label,
    value: params.value,
    ...(params.metadata || {}),
  })

  return eventId
}

const PENDING_ORDER_STORAGE_KEY = 'aumveda_pending_meta_order'

export interface PendingMetaOrder {
  orderId: string
  orderNumber?: string
  value: number
  currency: string
  contentIds: string[]
  contents: MetaContentItem[]
  numItems: number
  paymentMethod: string
  productTypes?: string[]
  email?: string
  phone?: string
}

export function savePendingMetaOrder(order: PendingMetaOrder) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(PENDING_ORDER_STORAGE_KEY, JSON.stringify(order))
  } catch {
    // Ignore storage errors
  }
}

export function consumePendingMetaOrder(orderIdOrNumber?: string | null): PendingMetaOrder | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(PENDING_ORDER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PendingMetaOrder
    if (
      orderIdOrNumber &&
      String(parsed.orderId) !== String(orderIdOrNumber) &&
      String(parsed.orderNumber) !== String(orderIdOrNumber)
    ) {
      return parsed
    }
    window.sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY)
    return parsed
  } catch {
    return null
  }
}
