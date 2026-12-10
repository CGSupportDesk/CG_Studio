import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../../../src/server/auth'
import { assertAdmin } from '../../../../../src/server/authorization'
import { prisma } from '../../../../../src/server/prisma'

const schema = z.object({ targetOwnerId: z.string().min(1) })

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getCurrentUser(request)
  if (!actor) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(actor)
    const { id } = await params
    const input = schema.parse(await request.json())
    if (id === input.targetOwnerId) return NextResponse.json({ error: 'Choose a different employee' }, { status: 422 })
    const [source, target] = await Promise.all([prisma.user.findUnique({ where: { id }, select: { id: true, name: true, divisionId: true } }), prisma.user.findUnique({ where: { id: input.targetOwnerId }, select: { id: true, name: true, divisionId: true, status: true } })])
    if (!source || !target) return NextResponse.json({ error: 'Employee not found' }, { status: 404 })
    if (target.status !== 'ACTIVE') return NextResponse.json({ error: 'Leads can only be transferred to an active employee' }, { status: 422 })
    if (source.divisionId !== target.divisionId) return NextResponse.json({ error: 'Lead transfers must stay within the same division' }, { status: 422 })
    const result = await prisma.$transaction(async tx => {
      const moved = await tx.lead.updateMany({ where: { ownerId: source.id, archivedAt: null }, data: { ownerId: target.id, updatedById: actor.id, version: { increment: 1 } } })
      await tx.auditLog.create({ data: { action: 'LEADS_TRANSFERRED', entityType: 'User', entityId: source.id, after: { targetOwnerId: target.id, count: moved.count }, userId: actor.id } })
      return moved.count
    })
    return NextResponse.json({ transferred: result, from: source.name, to: target.name })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'A target employee is required' }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to transfer leads' }, { status: 403 })
  }
}
