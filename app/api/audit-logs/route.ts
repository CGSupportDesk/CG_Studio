import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../src/server/auth'
import { assertAdmin } from '../../../src/server/authorization'
import { prisma } from '../../../src/server/prisma'

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try { assertAdmin(user) } catch { return NextResponse.json({ error: 'Administrator permission required' }, { status: 403 }) }
  const url = new URL(request.url)
  const page = Math.max(Number(url.searchParams.get('page') ?? '1') || 1, 1)
  const pageSize = Math.min(Math.max(Number(url.searchParams.get('pageSize') ?? '50') || 50, 1), 100)
  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize, include: { user: { select: { name: true, username: true } } } }),
    prisma.auditLog.count(),
  ])
  return NextResponse.json({ items, page, pageSize, total }, { headers: { 'Cache-Control': 'private, no-store' } })
}
