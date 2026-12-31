import NextAuth from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)

async function wrappedHandler(
  req: NextRequest,
  context: { params: { nextauth: string[] } }
) {
  try {
    return await handler(req, context)
  } catch (err) {
    console.error('[nextauth] Unhandled route error:', err)
    return NextResponse.json(
      {
        error: 'Auth handler failed',
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    )
  }
}

export { wrappedHandler as GET, wrappedHandler as POST }
