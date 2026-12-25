import { NextRequest, NextResponse } from 'next/server'
import { prisma, executeRawSql } from '@aumveda/db'
import { SCHEMA_DDL } from '@/lib/db/schema-ddl'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: NextRequest) {
  return handleBootstrap(req)
}

export async function POST(req: NextRequest) {
  return handleBootstrap(req)
}

async function handleBootstrap(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || req.headers.get('authorization')?.replace('Bearer ', '')
  const secret = process.env.BOOTSTRAP_DB_TOKEN || process.env.NEXTAUTH_SECRET || process.env.API_INTERNAL_SECRET

  if (!secret || token !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const results: any = {
    timestamp: new Date().toISOString(),
    connectionUrl: (process.env.DATABASE_URL || '').replace(/:[^:@]+@/, ':****@'),
  }

  try {
    // 1. Execute MySQL DDL statements sequentially (MySQL/Prisma does not allow multi-statement in one prepared call)
    console.log('🚀 Executing MySQL SCHEMA DDL...')
    const statements = SCHEMA_DDL.split(/;\s*\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'))
    let executed = 0
    for (const stmt of statements) {
      await executeRawSql(stmt)
      executed += 1
    }
    results.ddlSuccess = true
    results.statementsExecuted = executed

    // 2. Seed basic practitioners if empty
    const practitionerCount = await prisma.practitionerProfile.count()
    results.practitionersBefore = practitionerCount

    if (practitionerCount === 0) {
      await prisma.practitionerProfile.upsert({
        where: { slug: 'archana-jain' },
        update: {},
        create: {
          slug: 'archana-jain',
          name: 'Archana Jain',
          title: 'Vedic Astrologer & Cosmic Vastu Master',
          bio: 'Archana Jain has over 18 years of experience in classical Vedic Astrology (Jyotish) and Vastu Shastra.',
          specialties: ['Vedic Astrology', 'Vastu Shastra', 'Planetary Remediation', 'Gemology'],
          languages: ['English', 'Hindi', 'Gujarati'],
          experienceYears: 18,
          hourlyRateINR: 3500.0,
          rating: 5.0,
          reviewCount: 142,
          isActive: true,
          calBookingUrl: 'https://calendly.com/aumveda/archana-jain',
        },
      })

      await prisma.practitionerProfile.upsert({
        where: { slug: 'sejal-jain' },
        update: {},
        create: {
          slug: 'sejal-jain',
          name: 'Sejal Jain',
          title: 'Somatic Experiencing & Trauma Release Practitioner',
          bio: 'Sejal Jain is an integrative somatic practitioner, certified in Polyvagal Nervous System Regulation.',
          specialties: ['Somatic Experiencing', 'Polyvagal Regulation', 'Inner Child Healing'],
          languages: ['English', 'Hindi'],
          experienceYears: 12,
          hourlyRateINR: 3000.0,
          rating: 4.9,
          reviewCount: 98,
          isActive: true,
          calBookingUrl: 'https://calendly.com/aumveda/sejal-jain',
        },
      })
      results.seededPractitioners = ['archana-jain', 'sejal-jain']
    }

    results.practitionersAfter = await prisma.practitionerProfile.count()
    results.status = 'READY'
    return NextResponse.json(results, { status: 200 })
  } catch (err: any) {
    console.error('Bootstrap DB Error:', err)
    return NextResponse.json({
      error: err.message,
      stack: err.stack,
      results,
    }, { status: 500 })
  }
}
