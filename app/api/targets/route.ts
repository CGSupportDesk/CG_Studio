import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../src/server/auth'
import { assertAdmin } from '../../../src/server/authorization'
import { prisma } from '../../../src/server/prisma'

const targetSchema = z.object({ month: z.string().datetime(), divisionId: z.string().min(1), userId: z.string().min(1).nullable().optional(), leadTarget: z.number().int().nonnegative().nullable().optional(), conversionTarget: z.number().int().nonnegative().nullable().optional(), revenueTarget: z.number().nonnegative().nullable().optional() })

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const targets = await prisma.salesTarget.findMany({ where: user.role === 'ADMIN' ? {} : { userId: user.id, divisionId: user.divisionId }, include: { division: true, user: { select: { name: true, employeeId: true } } }, orderBy: { month: 'desc' }, take: 120 })
  return NextResponse.json({ targets }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(user)
    const input = targetSchema.parse(await request.json())
    const month = new Date(input.month)
    const existing = await prisma.salesTarget.findFirst({ where: { month, divisionId: input.divisionId, userId: input.userId ?? null } })
    const target = existing
      ? await prisma.salesTarget.update({ where: { id: existing.id }, data: { leadTarget: input.leadTarget, conversionTarget: input.conversionTarget, revenueTarget: input.revenueTarget } })
      : await prisma.salesTarget.create({ data: { month, divisionId: input.divisionId, userId: input.userId ?? null, leadTarget: input.leadTarget, conversionTarget: input.conversionTarget, revenueTarget: input.revenueTarget } })
    await prisma.auditLog.create({ data: { action: 'TARGET_UPDATED', entityType: 'SalesTarget', entityId: target.id, after: { month: target.month.toISOString(), divisionId: target.divisionId, userId: target.userId }, userId: user.id } })
    return NextResponse.json({ target })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid target data', fields: error.flatten().fieldErrors }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to save target' }, { status: 403 })
  }
}
