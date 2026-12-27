/**
 * Determines whether a user record is approved to sign in to the Coach Workspace.
 * Pending coach applicants have `role: 'client'` and `practitionerProfile.isActive: false`
 * until an admin approves them.
 */
export function isApprovedCoach(
  user:
    | {
        role?: string | null
        practitionerProfile?: { isActive: boolean } | null
      }
    | null
    | undefined
): boolean {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'super_admin') return true
  if (user.role === 'practitioner') {
    return user.practitionerProfile ? user.practitionerProfile.isActive === true : true
  }
  return false
}
