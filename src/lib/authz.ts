export type LeadScope = {
  divisionId: string
  ownerId: string
  archivedAt?: Date | null
}

export type AuthenticatedUser = {
  id: string
  role: 'ADMIN' | 'SALES_EXECUTIVE'
  divisionId: string
  status: 'ACTIVE' | 'INACTIVE'
}

export function canAccessLead(user: AuthenticatedUser, lead: LeadScope): boolean {
  if (user.status !== 'ACTIVE') return false
  if (user.role === 'ADMIN') return true
  return user.divisionId === lead.divisionId && user.id === lead.ownerId
}

export function canCreateForDivision(user: AuthenticatedUser, divisionId: string): boolean {
  if (user.status !== 'ACTIVE') return false
  return user.role === 'ADMIN' || user.divisionId === divisionId
}

export function canAssignLeads(user: AuthenticatedUser): boolean {
  return user.status === 'ACTIVE' && user.role === 'ADMIN'
}

export function canViewAllReports(user: AuthenticatedUser): boolean {
  return user.status === 'ACTIVE' && user.role === 'ADMIN'
}

export function canViewOwnReports(user: AuthenticatedUser): boolean {
  return user.status === 'ACTIVE'
}

export function assertActiveUser(user: AuthenticatedUser): void {
  if (user.status !== 'ACTIVE') throw new Error('Account is inactive')
}

export function assertLeadAccess(user: AuthenticatedUser, lead: LeadScope): void {
  if (!canAccessLead(user, lead)) throw new Error('You do not have access to this lead')
}
