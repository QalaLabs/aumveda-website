import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const GATEWAY_HOST =
  process.env.GTM_GATEWAY_HOST || 'gtm-wkcfz6mt.fps.goog'
const MEASUREMENT_PATH =
  process.env.GTM_MEASUREMENT_PATH || '/metrics'

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailers',
  'transfer-encoding',
  'upgrade',
  'content-encoding',
  'content-length',
])

const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'content-type',
  'origin',
  'referer',
  'user-agent',
  'x-forwarded-countryregion',
  'cf-ipcountry',
]

// Only allow first-party analytics/measurement cookies to be forwarded to the
// Google Tag Gateway; never forward NextAuth session, CSRF, or app cookies.
const ALLOWED_ANALYTICS_COOKIE_NAME =
  /^(_ga(_[A-Z0-9_]+)?|_gid|_gat(_.*)?|_gcl_(au|aw|dc|gb)|_fbp|_fbc|FPID|FPLC|FPAU)$/i

function filterAnalyticsCookies(rawCookieHeader: string | null): string | null {
  if (!rawCookieHeader) return null
  const kept: string[] = []
  for (const part of rawCookieHeader.split(';')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue
    const name = trimmed.slice(0, eqIdx).trim()
    if (ALLOWED_ANALYTICS_COOKIE_NAME.test(name)) {
      kept.push(trimmed)
    }
  }
  return kept.length > 0 ? kept.join('; ') : null
}

async function proxyToGateway(
  request: NextRequest,
  context: { params: { path?: string[] } }
) {
  const segments = context.params?.path ?? []
  const basePath = MEASUREMENT_PATH.replace(/\/+$/, '')
  const upstreamPath =
    segments.length > 0 ? `${basePath}/${segments.join('/')}` : basePath
  const search = request.nextUrl.search || ''
  const upstreamUrl = `https://${GATEWAY_HOST}${upstreamPath}${search}`

  const headers = new Headers()
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  const filteredCookies = filterAnalyticsCookies(request.headers.get('cookie'))
  if (filteredCookies) {
    headers.set('cookie', filteredCookies)
  }

  const forwardedFor =
    request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip')
  if (forwardedFor) {
    headers.set('x-forwarded-for', forwardedFor)
  }

  const clientHost = request.headers.get('host')
  if (clientHost) {
    headers.set('x-forwarded-host', clientHost)
  }

  const method = request.method
  const hasBody = method !== 'GET' && method !== 'HEAD'

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'follow',
      cache: 'no-store',
    })

    const responseHeaders = new Headers()
    upstreamResponse.headers.forEach((value, key) => {
      if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase()) && key.toLowerCase() !== 'set-cookie') {
        responseHeaders.set(key, value)
      }
    })

    const setCookies = upstreamResponse.headers.getSetCookie?.() ?? []
    for (const cookie of setCookies) {
      const nameEnd = cookie.indexOf('=')
      if (nameEnd > 0) {
        const cookieName = cookie.slice(0, nameEnd).trim()
        if (ALLOWED_ANALYTICS_COOKIE_NAME.test(cookieName)) {
          responseHeaders.append('set-cookie', cookie)
        }
      }
    }

    const isNullBodyStatus =
      upstreamResponse.status === 204 || upstreamResponse.status === 304
    const body =
      method === 'HEAD' || isNullBodyStatus
        ? null
        : await upstreamResponse.arrayBuffer()

    return new NextResponse(body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    })
  } catch (error) {
    console.error('[GTM Gateway Proxy] Upstream request failed:', error)
    return new NextResponse('Bad Gateway', { status: 502 })
  }
}

export async function GET(
  request: NextRequest,
  context: { params: { path?: string[] } }
) {
  return proxyToGateway(request, context)
}

export async function POST(
  request: NextRequest,
  context: { params: { path?: string[] } }
) {
  return proxyToGateway(request, context)
}

export async function HEAD(
  request: NextRequest,
  context: { params: { path?: string[] } }
) {
  return proxyToGateway(request, context)
}

export async function OPTIONS(
  request: NextRequest,
  context: { params: { path?: string[] } }
) {
  return proxyToGateway(request, context)
}
