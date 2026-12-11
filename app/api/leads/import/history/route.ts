import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../../../src/server/auth'
import { prisma } from '../../../../../src/server/prisma'

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator permission required' }, { status: 403 })
  const batches = await prisma.importBatch.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { createdBy: { select: { name: true, username: true } }, _count: { select: { leads: true } } },
  })
  return NextResponse.json({ batches }, { headers: { 'Cache-Control': 'no-store' } })
}
