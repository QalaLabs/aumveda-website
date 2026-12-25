import 'server-only'
import { prisma } from '@aumveda/db'

export interface PractitionerSessionLike {
  user: {
    id: string
    role: string
  }
}

export function isClinicWideRole(role: string | undefined | null): boolean {
  return role === 'admin' || role === 'super_admin'
}

/**
 * Returns true if the signed-in practitioner/admin is authorized to read or
 * mutate records belonging to `clientId`.
 */
export async function canCoachAccessClient(
  session: PractitionerSessionLike,
  clientId: string | null | undefined
): Promise<boolean> {
  if (!clientId) return false
  if (isClinicWideRole(session.user.role)) return true

  const [assignment, booking, therapySession] = await Promise.all([
    prisma.clientCoachAssignment.findFirst({
      where: {
        clientId,
        status: 'active',
        practitioner: {
          OR: [{ userId: session.user.id }, { slug: session.user.role }],
        },
      },
      select: { id: true },
    }),
    prisma.booking.findFirst({
      where: { userId: clientId, practitioner: session.user.role },
      select: { id: true },
    }),
    prisma.therapySession.findFirst({
      where: { userId: clientId, practitioner: session.user.role },
      select: { id: true },
    }),
  ])

  return Boolean(assignment || booking || therapySession)
}

/**
 * Returns the list of client user IDs accessible to the practitioner, or `null`
 * for clinic-wide admins/super_admins (no restriction).
 */
export async function getAccessibleClientIds(
  session: PractitionerSessionLike
): Promise<string[] | null> {
  if (isClinicWideRole(session.user.role)) return null

  const [assignments, bookings, sessions] = await Promise.all([
    prisma.clientCoachAssignment.findMany({
      where: {
        status: 'active',
        practitioner: {
          OR: [{ userId: session.user.id }, { slug: session.user.role }],
        },
      },
      select: { clientId: true },
    }),
    prisma.booking.findMany({
      where: { practitioner: session.user.role },
      select: { userId: true },
    }),
    prisma.therapySession.findMany({
      where: { practitioner: session.user.role },
      select: { userId: true },
    }),
  ])

  const ids = new Set<string>()
  for (const a of assignments) ids.add(a.clientId)
  for (const b of bookings) ids.add(b.userId)
  for (const s of sessions) ids.add(s.userId)
  return Array.from(ids)
}
