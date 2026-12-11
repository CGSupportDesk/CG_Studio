import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../../src/server/auth'
import { assertAdmin } from '../../../../src/server/authorization'
import { prisma } from '../../../../src/server/prisma'

const updateSchema = z.object({ name: z.string().trim().min(1).max(160), email: z.string().trim().email().nullable(), phone: z.string().trim().max(40).nullable(), joiningDate: z.string().date().nullable(), divisionId: z.string().min(1), role: z.enum(['ADMIN', 'SALES_EXECUTIVE']) })

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getCurrentUser(request)
  if (!actor) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(actor)
    const { id } = await params
    const input = updateSchema.parse(await request.json())
    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, role: true, divisionId: true, status: true } })
    if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if (target.id === actor.id && input.role !== 'ADMIN') return NextResponse.json({ error: 'You cannot demote your own administrator account' }, { status: 422 })
    if (target.role === 'ADMIN' && input.role !== 'ADMIN' && target.status === 'ACTIVE') {
      const activeAdmins = await prisma.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } })
      if (activeAdmins <= 1) return NextResponse.json({ error: 'The last active administrator cannot be demoted' }, { status: 422 })
    }
    if (target.divisionId !== input.divisionId) {
      const activeLeadCount = await prisma.lead.count({ where: { ownerId: target.id, archivedAt: null } })
      if (activeLeadCount > 0) return NextResponse.json({ error: `Transfer ${activeLeadCount} active leads before changing this employee's division` }, { status: 409 })
    }
    const division = await prisma.division.findUnique({ where: { id: input.divisionId, active: true } })
    if (!division) return NextResponse.json({ error: 'Division not found' }, { status: 422 })
    const updated = await prisma.user.update({ where: { id }, data: { name: input.name, email: input.email || null, phone: input.phone || null, joiningDate: input.joiningDate ? new Date(`${input.joiningDate}T00:00:00.000Z`) : null, divisionId: input.divisionId, role: input.role } })
    await prisma.auditLog.create({ data: { action: 'USER_UPDATED', entityType: 'User', entityId: id, after: { name: updated.name, role: updated.role, divisionId: updated.divisionId }, userId: actor.id } })
    return NextResponse.json({ user: { id: updated.id, employeeId: updated.employeeId, name: updated.name, username: updated.username, role: updated.role, status: updated.status, divisionId: updated.divisionId } })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid user data', fields: error.flatten().fieldErrors }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to update user' }, { status: 403 })
  }
}
