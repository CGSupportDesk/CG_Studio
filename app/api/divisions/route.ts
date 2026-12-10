import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../src/server/auth'
import { prisma } from '../../../src/server/prisma'

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const divisions = await prisma.division.findMany({ where: user.role === 'ADMIN' ? { active: true } : { id: user.divisionId, active: true }, include: { users: { where: { status: 'ACTIVE' }, select: { id: true, employeeId: true, name: true, username: true, role: true } } }, orderBy: { name: 'asc' } })
  return NextResponse.json({ divisions }, { headers: { 'Cache-Control': 'private, no-store' } })
}
