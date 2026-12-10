import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../../../src/server/auth'
import { assertAdmin } from '../../../../../src/server/authorization'
import { prisma } from '../../../../../src/server/prisma'

const schema = z.object({ status: z.enum(['ACTIVE', 'INACTIVE']) })

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getCurrentUser(request)
  if (!actor) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(actor)
    const { id } = await params
    const { status } = schema.parse(await request.json())
    const target = await prisma.user.findUnique({ where: { id } })
    if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (target.id === actor.id && status === 'INACTIVE') return NextResponse.json({ error: 'You cannot deactivate your own account' }, { status: 422 })
    if (target.role === 'ADMIN' && target.status === 'ACTIVE' && status === 'INACTIVE') {
      const activeAdmins = await prisma.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } })
      if (activeAdmins <= 1) return NextResponse.json({ error: 'At least one active administrator is required' }, { status: 422 })
    }
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id }, data: { status } })
      if (status === 'INACTIVE') await tx.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })
      await tx.auditLog.create({ data: { action: status === 'ACTIVE' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED', entityType: 'User', entityId: id, userId: actor.id } })
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid account status' }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to update account' }, { status: 403 })
  }
}
