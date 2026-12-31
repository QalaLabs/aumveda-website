import { prisma } from '@aumveda/db'

const MS_PER_DAY = 86_400_000
const MS_PER_YEAR = 365.25 * MS_PER_DAY
const DEFAULT_DORMANCY_GAP_DAYS = 30

interface ActivityPoint {
  occurredAt: Date
  triggerSource: string
  revenueINR: number
}

interface RevenueItem {
  sourceType: 'ORDER' | 'BOOKING' | 'SERVICE_BOOKING' | 'SUBSCRIPTION' | 'PACKAGE' | 'REFUND'
  sourceId: string
  amountINR: number
  amountCents: number
  occurredAt: Date
}

function toNumber(val: unknown): number {
  if (val == null) return 0
  if (typeof val === 'number') return val
  return Number(val)
}

function diffDays(later: Date, earlier: Date): number {
  return Math.max(0, Math.round((later.getTime() - earlier.getTime()) / MS_PER_DAY))
}

/**
 * Rebuilds a user's 5-year LTV, active episodes (e.g. 8 active periods),
 * active span (e.g. 3 years between first and last activity), dormancy gaps,
 * and progress growth delta from all historical database records.
 */
export async function rebuildUserLifecycleAndLtv(
  userId: string,
  dormancyGapDays = DEFAULT_DORMANCY_GAP_DAYS
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, createdAt: true },
  })
  if (!user) return null

  const [
    orders,
    bookings,
    serviceBookings,
    packages,
    subscriptions,
    enrollments,
    journals,
    checkIns,
    doseCompletions,
    events,
    snapshots,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      select: { id: true, status: true, paymentStatus: true, totalCents: true, totalAmountINR: true, paidAt: true, createdAt: true },
    }),
    prisma.booking.findMany({
      where: { userId },
      select: { id: true, status: true, amountPaid: true, createdAt: true },
    }),
    prisma.serviceBooking.findMany({
      where: { userId },
      select: { id: true, orderId: true, status: true, feeINR: true, createdAt: true },
    }),
    prisma.package.findMany({
      where: { userId },
      select: { id: true, amountPaid: true, purchasedAt: true },
    }),
    prisma.subscription.findMany({
      where: { userId },
      select: { id: true, amount: true, startDate: true },
    }),
    prisma.courseEnrollment.findMany({
      where: { userId },
      select: { enrolledAt: true },
    }),
    prisma.journal.findMany({
      where: { userId, isDeleted: false },
      select: { createdAt: true },
    }),
    prisma.dailyCheckIn.findMany({
      where: { userId },
      select: { createdAt: true },
    }),
    prisma.dailyDoseCompletion.findMany({
      where: { userId },
      select: { completedAt: true },
    }),
    prisma.event.findMany({
      where: { userId },
      select: { eventName: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.progressSnapshot.findMany({
      where: { userId },
      select: { date: true, score: true },
      orderBy: { date: 'asc' },
    }),
  ])

  const revenueItems: RevenueItem[] = []
  const activityPoints: ActivityPoint[] = []

  for (const o of orders) {
    const amountINR = o.totalAmountINR != null ? toNumber(o.totalAmountINR) : o.totalCents / 100
    const occurredAt = o.paidAt ?? o.createdAt
    if (o.paymentStatus === 'PAID' || o.status === 'PAID' || o.status === 'DELIVERED') {
      revenueItems.push({ sourceType: 'ORDER', sourceId: String(o.id), amountINR, amountCents: o.totalCents, occurredAt })
      activityPoints.push({ occurredAt, triggerSource: 'shop', revenueINR: amountINR })
    }
    // Skip REFUNDED orders when their original payment was not counted so they don't subtract from unrelated paid orders.
  }

  for (const b of bookings) {
    const amountINR = toNumber(b.amountPaid)
    if (b.status !== 'cancelled' && b.status !== 'CANCELLED' && amountINR > 0) {
      revenueItems.push({ sourceType: 'BOOKING', sourceId: b.id, amountINR, amountCents: Math.round(amountINR * 100), occurredAt: b.createdAt })
    }
    activityPoints.push({ occurredAt: b.createdAt, triggerSource: 'booking', revenueINR: amountINR })
  }

  for (const sb of serviceBookings) {
    const amountINR = toNumber(sb.feeINR)
    // Ignore service bookings linked to an Order so they are not double-counted with orders.
    if (!sb.orderId && sb.status !== 'CANCELLED' && amountINR > 0) {
      revenueItems.push({ sourceType: 'SERVICE_BOOKING', sourceId: sb.id, amountINR, amountCents: Math.round(amountINR * 100), occurredAt: sb.createdAt })
    }
    activityPoints.push({ occurredAt: sb.createdAt, triggerSource: 'booking', revenueINR: amountINR })
  }

  for (const pkg of packages) {
    const amountINR = toNumber(pkg.amountPaid)
    revenueItems.push({ sourceType: 'PACKAGE', sourceId: pkg.id, amountINR, amountCents: Math.round(amountINR * 100), occurredAt: pkg.purchasedAt })
    activityPoints.push({ occurredAt: pkg.purchasedAt, triggerSource: 'package', revenueINR: amountINR })
  }

  for (const sub of subscriptions) {
    const amountINR = toNumber(sub.amount)
    revenueItems.push({ sourceType: 'SUBSCRIPTION', sourceId: sub.id, amountINR, amountCents: Math.round(amountINR * 100), occurredAt: sub.startDate })
    activityPoints.push({ occurredAt: sub.startDate, triggerSource: 'subscription', revenueINR: amountINR })
  }

  for (const e of enrollments) activityPoints.push({ occurredAt: e.enrolledAt, triggerSource: 'course', revenueINR: 0 })
  for (const j of journals) activityPoints.push({ occurredAt: j.createdAt, triggerSource: 'journal', revenueINR: 0 })
  for (const c of checkIns) activityPoints.push({ occurredAt: c.createdAt, triggerSource: 'check_in', revenueINR: 0 })
  for (const d of doseCompletions) activityPoints.push({ occurredAt: d.completedAt, triggerSource: 'daily_dose', revenueINR: 0 })
  for (const ev of events) activityPoints.push({ occurredAt: ev.createdAt, triggerSource: ev.eventName, revenueINR: 0 })

  activityPoints.sort((a, b) => a.occurredAt.getTime() - b.occurredAt.getTime())

  // Group into distinct active episodes separated by >= dormancyGapDays
  const episodes: Array<{
    episodeNumber: number
    startedAt: Date
    endedAt: Date
    durationDays: number
    gapFromPrevDays: number | null
    triggerSource: string
    revenueINR: number
    actionsCount: number
    startProgressScore: number | null
    endProgressScore: number | null
  }> = []

  for (const pt of activityPoints) {
    const prev = episodes[episodes.length - 1]
    if (!prev) {
      episodes.push({
        episodeNumber: 1,
        startedAt: pt.occurredAt,
        endedAt: pt.occurredAt,
        durationDays: 1,
        gapFromPrevDays: null,
        triggerSource: pt.triggerSource,
        revenueINR: pt.revenueINR,
        actionsCount: 1,
        startProgressScore: null,
        endProgressScore: null,
      })
      continue
    }

    const gap = diffDays(pt.occurredAt, prev.endedAt)
    if (gap >= dormancyGapDays) {
      episodes.push({
        episodeNumber: episodes.length + 1,
        startedAt: pt.occurredAt,
        endedAt: pt.occurredAt,
        durationDays: 1,
        gapFromPrevDays: gap,
        triggerSource: pt.triggerSource,
        revenueINR: pt.revenueINR,
        actionsCount: 1,
        startProgressScore: null,
        endProgressScore: null,
      })
    } else {
      prev.endedAt = pt.occurredAt
      prev.durationDays = Math.max(1, diffDays(prev.endedAt, prev.startedAt) + 1)
      prev.revenueINR += pt.revenueINR
      prev.actionsCount += 1
    }
  }

  // Attach progress scores to episodes
  for (const ep of episodes) {
    const startSnap = snapshots.find((s) => s.date >= ep.startedAt) ?? snapshots[0]
    const endSnap = [...snapshots].reverse().find((s) => s.date <= ep.endedAt) ?? snapshots[snapshots.length - 1]
    ep.startProgressScore = startSnap?.score ?? null
    ep.endProgressScore = endSnap?.score ?? null
  }

  // Persist episodes & ledger inside a transaction
  await prisma.$transaction(async (tx) => {
    await tx.userActiveEpisode.deleteMany({ where: { userId } })
    const createdEpisodes = []
    for (const ep of episodes) {
      const created = await tx.userActiveEpisode.create({
        data: { userId, ...ep },
      })
      createdEpisodes.push(created)
    }

    for (const item of revenueItems) {
      const yearsSinceJoin = Math.max(0, (item.occurredAt.getTime() - user.createdAt.getTime()) / MS_PER_YEAR)
      const matchingEp = createdEpisodes.find(
        (ep) => item.occurredAt >= ep.startedAt && item.occurredAt <= ep.endedAt
      )
      await tx.userRevenueLedger.upsert({
        where: { sourceType_sourceId: { sourceType: item.sourceType, sourceId: item.sourceId } },
        create: {
          userId,
          episodeId: matchingEp?.id ?? null,
          sourceType: item.sourceType,
          sourceId: item.sourceId,
          amountINR: item.amountINR,
          amountCents: item.amountCents,
          occurredAt: item.occurredAt,
          yearsSinceJoin: Number(yearsSinceJoin.toFixed(4)),
        },
        update: {
          episodeId: matchingEp?.id ?? null,
          amountINR: item.amountINR,
          amountCents: item.amountCents,
          occurredAt: item.occurredAt,
          yearsSinceJoin: Number(yearsSinceJoin.toFixed(4)),
        },
      })
    }
  })

  // Compute LTV horizons (1yr, 3yr, 5yr) & totals
  let lifetimeRevenueINR = 0
  let lifetimeRevenueCents = 0
  let refundedINR = 0
  let ltv1YrINR = 0
  let ltv3YrINR = 0
  let ltv5YrINR = 0

  for (const item of revenueItems) {
    const yrs = (item.occurredAt.getTime() - user.createdAt.getTime()) / MS_PER_YEAR
    if (item.amountINR >= 0) {
      lifetimeRevenueINR += item.amountINR
      lifetimeRevenueCents += item.amountCents
    } else {
      refundedINR += Math.abs(item.amountINR)
    }
    if (yrs <= 1) ltv1YrINR += item.amountINR
    if (yrs <= 3) ltv3YrINR += item.amountINR
    if (yrs <= 5) ltv5YrINR += item.amountINR
  }

  const now = new Date()
  const firstActiveAt = episodes[0]?.startedAt ?? null
  const lastActiveAt = episodes[episodes.length - 1]?.endedAt ?? null
  const activeSpanDays = firstActiveAt && lastActiveAt ? diffDays(lastActiveAt, firstActiveAt) : 0
  const tenureDays = diffDays(now, user.createdAt)
  const longestDormancyDays = episodes.reduce((max, ep) => Math.max(max, ep.gapFromPrevDays ?? 0), 0)
  const daysSinceLastActive = lastActiveAt ? diffDays(now, lastActiveAt) : tenureDays

  let currentStatus = 'active'
  if (daysSinceLastActive > 180) currentStatus = 'churned'
  else if (daysSinceLastActive >= dormancyGapDays) currentStatus = 'dormant'
  else if (episodes.length > 1) currentStatus = 'reactivated'

  const baselineProgressScore = snapshots[0]?.score ?? null
  const latestProgressScore = snapshots[snapshots.length - 1]?.score ?? null
  const progressDelta =
    baselineProgressScore != null && latestProgressScore != null
      ? Number((latestProgressScore - baselineProgressScore).toFixed(2))
      : null

  return prisma.userLifecycleSummary.upsert({
    where: { userId },
    create: {
      userId,
      joinedAt: user.createdAt,
      firstSeenAt: events[0]?.createdAt ?? user.createdAt,
      firstActiveAt,
      lastActiveAt,
      activeSpanDays,
      tenureDays,
      activeEpisodeCount: episodes.length,
      longestDormancyDays,
      currentStatus,
      totalOrdersCount: orders.filter((o) => o.paymentStatus === 'PAID' || o.status === 'PAID' || o.status === 'DELIVERED').length,
      totalBookingsCount: bookings.length + serviceBookings.length,
      totalSubscriptionsCount: subscriptions.length,
      totalCoursesCount: enrollments.length,
      lifetimeRevenueINR,
      lifetimeRevenueCents,
      refundedINR,
      netLtvINR: Math.max(0, lifetimeRevenueINR - refundedINR),
      ltv1YrINR: Math.max(0, ltv1YrINR),
      ltv3YrINR: Math.max(0, ltv3YrINR),
      ltv5YrINR: Math.max(0, ltv5YrINR),
      baselineProgressScore,
      latestProgressScore,
      progressDelta,
    },
    update: {
      firstActiveAt,
      lastActiveAt,
      activeSpanDays,
      tenureDays,
      activeEpisodeCount: episodes.length,
      longestDormancyDays,
      currentStatus,
      totalOrdersCount: orders.filter((o) => o.paymentStatus === 'PAID' || o.status === 'PAID' || o.status === 'DELIVERED').length,
      totalBookingsCount: bookings.length + serviceBookings.length,
      totalSubscriptionsCount: subscriptions.length,
      totalCoursesCount: enrollments.length,
      lifetimeRevenueINR,
      lifetimeRevenueCents,
      refundedINR,
      netLtvINR: Math.max(0, lifetimeRevenueINR - refundedINR),
      ltv1YrINR: Math.max(0, ltv1YrINR),
      ltv3YrINR: Math.max(0, ltv3YrINR),
      ltv5YrINR: Math.max(0, ltv5YrINR),
      baselineProgressScore,
      latestProgressScore,
      progressDelta,
    },
  })
}

/**
 * Returns a user's complete 5-year LTV, active episodes, span, and growth report.
 */
export async function getUserLtvReport(
  userId: string,
  options?: { refresh?: boolean; dormancyGapDays?: number }
) {
  let summary = await prisma.userLifecycleSummary.findUnique({ where: { userId } })
  if (!summary || options?.refresh) {
    summary = await rebuildUserLifecycleAndLtv(userId, options?.dormancyGapDays)
  }
  if (!summary) return null

  const [episodes, ledger, orderItems, enrollments, serviceBookings, leads] = await Promise.all([
    prisma.userActiveEpisode.findMany({
      where: { userId },
      orderBy: { episodeNumber: 'asc' },
    }),
    prisma.userRevenueLedger.findMany({
      where: { userId },
      orderBy: { occurredAt: 'asc' },
    }),
    prisma.orderItem.findMany({
      where: {
        order: {
          userId,
          OR: [{ paymentStatus: 'PAID' }, { status: 'PAID' }, { status: 'DELIVERED' }],
        },
      },
      include: {
        product: { select: { id: true, sku: true, title: true, category: true } },
        order: { select: { id: true, createdAt: true, paidAt: true } },
      },
    }),
    prisma.courseEnrollment.findMany({
      where: { userId },
      include: { course: { select: { id: true, slug: true, title: true, priceINR: true } } },
    }),
    prisma.serviceBooking.findMany({
      where: { userId },
      select: { id: true, serviceType: true, practitionerName: true, feeINR: true, status: true, scheduledStartTime: true },
    }),
    prisma.lead.findMany({
      where: { convertedUserId: userId },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  // Aggregate per-product spend so we know exactly what each user bought & how much they put in
  const productMap = new Map<
    number,
    { productId: number; sku: string; title: string; category: string; totalQuantity: number; totalSpentINR: number; ordersCount: number; lastPurchasedAt: Date }
  >()
  for (const item of orderItems) {
    if (item.productId == null || !item.product) continue
    const lineINR = item.totalPriceINR != null ? toNumber(item.totalPriceINR) : (item.priceCents * item.quantity) / 100
    const purchasedAt = item.order.paidAt ?? item.order.createdAt
    const existing = productMap.get(item.productId)
    if (!existing) {
      productMap.set(item.productId, {
        productId: item.productId,
        sku: item.product.sku,
        title: item.product.title,
        category: item.product.category,
        totalQuantity: item.quantity,
        totalSpentINR: lineINR,
        ordersCount: 1,
        lastPurchasedAt: purchasedAt,
      })
    } else {
      existing.totalQuantity += item.quantity
      existing.totalSpentINR += lineINR
      existing.ordersCount += 1
      if (purchasedAt > existing.lastPurchasedAt) existing.lastPurchasedAt = purchasedAt
    }
  }

  return {
    summary,
    activeSpanYears: Number((summary.activeSpanDays / 365.25).toFixed(2)),
    tenureYears: Number((summary.tenureDays / 365.25).toFixed(2)),
    episodes,
    ledger,
    purchasedProducts: Array.from(productMap.values()).sort((a, b) => b.totalSpentINR - a.totalSpentINR),
    purchasedCourses: enrollments,
    bookedServices: serviceBookings,
    attributedLeads: leads,
  }
}
