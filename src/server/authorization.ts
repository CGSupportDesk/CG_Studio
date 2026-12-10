import type { Prisma } from '@prisma/client'
import type { CurrentUser } from './auth'

export function leadVisibilityWhere(user: CurrentUser): Prisma.LeadWhereInput {
  if (user.role === 'ADMIN') return {}
  return { ownerId: user.id, divisionId: user.divisionId }
}

export function assertAdmin(user: CurrentUser): void {
  if (user.role !== 'ADMIN') throw new Error('Administrator permission required')
}

export function assertDivisionAccess(user: CurrentUser, divisionId: string): void {
  if (user.role !== 'ADMIN' && user.divisionId !== divisionId) throw new Error('Division access denied')
}
