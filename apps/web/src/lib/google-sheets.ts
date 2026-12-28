/**
 * Google Sheets integration for syncing AUMVEDA leads and purchases.
 *
 * Tabs in the workbook:
 * - "All Leads"         : every submitted lead across the website
 * - "All Purchases"     : every confirmed/paid or COD purchase
 * - "Retreats"          : all retreat enquiries (including Mussoorie & future retreats)
 * - "Mussoorie Retreat" : Mussoorie 23-26 Jan 2027 retreat enquiry form
 * - "Assessment"        : Neuro-Vedic assessment funnel
 * - "Contact"           : contact form
 * - "Events"            : events enquiry form
 * - "Restock Alerts"    : sold-out product restock notifications
 * - "Lead Magnets"      : all other lead magnet CTAs / tools
 */

import type { MarketingAttribution } from '@/lib/analytics/identity'

const DEFAULT_RETREAT_SHEET_ID = '1vr-TLAtQNHZ0MRYI0I6ZY5eZBbsEgZBncKsk5b1XDqE'

export interface SheetLeadInput {
  submittedAt: string
  externalId: string
  leadType: string
  name: string
  email?: string | null
  phone?: string | null
  whatsapp?: string | null
  city?: string | null
  goal?: string | null
  concerns?: string[]
  message?: string | null
  tool?: string | null
  result?: string | null
  source: string
  pagePath?: string | null
  attr: MarketingAttribution
  metadata?: Record<string, unknown>
}

export interface SheetPurchaseInput {
  purchasedAt: string
  orderNumber: string
  orderId: string
  paymentMethod: string
  paymentStatus: string
  gateway: string
  customerName?: string | null
  customerEmail?: string | null
  customerPhone?: string | null
  totalInr: number
  subtotalInr?: number | null
  discountInr?: number | null
  taxInr?: number | null
  shippingInr?: number | null
  promoCode?: string | null
  items: string
  city?: string | null
  pincode?: string | null
}

async function getServiceAccountAccessToken(
  serviceAccountEmail: string,
  privateKey: string,
  scopes: string[]
): Promise<string> {
  const header = { alg: 'RS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const claim = {
    iss: serviceAccountEmail,
    scope: scopes.join(' '),
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  }

  const base64UrlEncode = (obj: object) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url')

  const unsignedToken = `${base64UrlEncode(header)}.${base64UrlEncode(claim)}`
  const crypto = await import('crypto')
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(unsignedToken)
  const signature = signer.sign(privateKey, 'base64url')
  const jwt = `${unsignedToken}.${signature}`

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }).toString(),
  })

  const tokenData = await tokenRes.json()
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || 'Unable to exchange JWT for Google token')
  }

  return tokenData.access_token
}

async function appendRowsToSheet(
  tabName: string,
  values: (string | number)[][]
): Promise<void> {
  const sheetId = process.env.GOOGLE_RETREAT_SHEET_ID || DEFAULT_RETREAT_SHEET_ID
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || ''
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || ''

  if (serviceAccountEmail && privateKey) {
    const token = await getServiceAccountAccessToken(serviceAccountEmail, privateKey, [
      'https://www.googleapis.com/auth/spreadsheets',
    ])
    const range = `'${tabName}'!A1`
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      sheetId
    )}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText)
      throw new Error(`Google Sheets append to "${tabName}" failed (${res.status}): ${errText}`)
    }
    return
  }

  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sheetId, tabName, values }),
    })
    if (!res.ok) {
      throw new Error(`Google Sheets webhook for "${tabName}" failed (${res.status})`)
    }
    return
  }

  console.warn(
    `[google-sheets] Skipped "${tabName}" sync: set GOOGLE_SERVICE_ACCOUNT_EMAIL & GOOGLE_PRIVATE_KEY (or GOOGLE_SHEETS_WEBHOOK_URL).`
  )
}

function resolveFormTabs(input: SheetLeadInput): { tab: string; row: (string | number)[] }[] {
  const tool = (input.tool || '').toLowerCase()
  const source = (input.source || '').toLowerCase()
  const leadType = (input.leadType || '').toLowerCase()
  const meta = input.metadata || {}
  const contact = input.whatsapp || input.phone || ''
  const utmSrc = input.attr.utmSource || ''
  const utmMed = input.attr.utmMedium || ''
  const utmCamp = input.attr.utmCampaign || ''
  const page = input.pagePath || ''

  if (
    leadType.includes('retreat') ||
    tool.includes('retreat') ||
    source.includes('retreat')
  ) {
    const retreatSlug = String(meta.retreat || input.result || 'mussoorie-2027-01')
    const tabs: { tab: string; row: (string | number)[] }[] = [
      {
        tab: 'Retreats',
        row: [
          input.submittedAt,
          input.externalId,
          retreatSlug,
          input.name,
          contact,
          input.email || '',
          input.city || '',
          String(meta.party || ''),
          String(meta.room || ''),
          String(meta.hero_line || ''),
          utmSrc,
          utmMed,
          utmCamp,
          page,
          String(meta.dates_ok || ''),
          String(meta.ready_to_book || ''),
        ],
      },
    ]

    if (
      retreatSlug === 'mussoorie-2027-01' ||
      source === 'retreat_page' ||
      leadType === 'retreat_enquiry'
    ) {
      tabs.push({
        tab: 'Mussoorie Retreat',
        row: [
          input.submittedAt,
          input.externalId,
          input.name,
          contact,
          input.email || '',
          input.city || '',
          String(meta.party || ''),
          String(meta.room || ''),
          String(meta.hero_line || ''),
          utmSrc,
          utmMed,
          utmCamp,
          page,
          String(meta.dates_ok || ''),
          String(meta.ready_to_book || ''),
        ],
      })
    }

    return tabs
  }

  if (tool === 'neuro_vedic_assessment' || source === 'assess_funnel_page') {
    return [
      {
        tab: 'Assessment',
        row: [
          input.submittedAt,
          input.externalId,
          input.name,
          input.email || '',
          contact,
          input.goal || '',
          (input.concerns || []).join(', '),
          input.result || '',
          utmSrc,
          utmMed,
          utmCamp,
          page,
        ],
      },
    ]
  }

  if (leadType === 'contact' || tool === 'contact_form' || source === 'contact_page') {
    return [
      {
        tab: 'Contact',
        row: [
          input.submittedAt,
          input.externalId,
          input.name,
          input.email || '',
          contact,
          input.message || '',
          utmSrc,
          utmMed,
          utmCamp,
          page,
        ],
      },
    ]
  }

  if (tool === 'events' || source === 'events_page') {
    return [
      {
        tab: 'Events',
        row: [
          input.submittedAt,
          input.externalId,
          input.name,
          input.email || '',
          contact,
          input.goal || '',
          input.message || '',
          utmSrc,
          utmMed,
          utmCamp,
          page,
        ],
      },
    ]
  }

  if (tool === 'restock_alert' || source.includes('sold_out')) {
    return [
      {
        tab: 'Restock Alerts',
        row: [
          input.submittedAt,
          input.externalId,
          input.name,
          input.email || '',
          input.result || '',
          String(meta.slug || ''),
          input.source,
          utmSrc,
          utmMed,
          utmCamp,
          page,
        ],
      },
    ]
  }

  return [
    {
      tab: 'Lead Magnets',
      row: [
        input.submittedAt,
        input.externalId,
        input.tool || input.leadType,
        input.name,
        input.email || '',
        contact,
        input.goal || '',
        input.result || '',
        utmSrc,
        utmMed,
        utmCamp,
        page,
      ],
    },
  ]
}

export async function appendLeadToSheets(input: SheetLeadInput): Promise<void> {
  const contact = input.whatsapp || input.phone || ''
  const allLeadsRow: (string | number)[] = [
    input.submittedAt,
    input.externalId,
    input.leadType,
    input.tool || '',
    input.source,
    input.name,
    input.email || '',
    contact,
    input.city || '',
    input.goal || '',
    (input.concerns || []).join(', '),
    input.message || '',
    input.result || '',
    input.attr.utmSource || '',
    input.attr.utmMedium || '',
    input.attr.utmCampaign || '',
    input.pagePath || '',
  ]

  const formTabs = resolveFormTabs(input)

  const results = await Promise.allSettled([
    appendRowsToSheet('All Leads', [allLeadsRow]),
    ...formTabs.map((t) => appendRowsToSheet(t.tab, [t.row])),
  ])
  for (const res of results) {
    if (res.status === 'rejected') {
      console.error('[google-sheets] Failed to sync lead row:', res.reason)
    }
  }
}

export async function appendPurchaseToSheet(purchase: SheetPurchaseInput): Promise<void> {
  const row: (string | number)[] = [
    purchase.purchasedAt,
    purchase.orderNumber,
    purchase.orderId,
    purchase.paymentMethod,
    purchase.paymentStatus,
    purchase.gateway,
    purchase.customerName || '',
    purchase.customerEmail || '',
    purchase.customerPhone || '',
    purchase.totalInr,
    purchase.subtotalInr ?? '',
    purchase.discountInr ?? '',
    purchase.taxInr ?? '',
    purchase.shippingInr ?? '',
    purchase.promoCode || '',
    purchase.items,
    purchase.city || '',
    purchase.pincode || '',
  ]

  await appendRowsToSheet('All Purchases', [row])
}
