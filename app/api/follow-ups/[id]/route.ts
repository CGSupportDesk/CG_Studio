import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../../src/server/auth'
import { prisma } from '../../../../src/server/prisma'
import { assertLeadAccess } from '../../../../src/lib/authz'

const updateSchema = z.object({ status: z.enum(['COMPLETED', 'CANCELLED']), note: z.string().trim().max(1000).optional() })

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { id } = await params
  try {
    const input = updateSchema.parse(await request.json())
    const existing = await prisma.followUp.findUnique({ where: { id }, include: { lead: true } })
    if (!existing) return NextResponse.json({ error: 'Follow-up not found' }, { status: 404 })
    assertLeadAccess(user, existing.lead)
    const updated = await prisma.$transaction(async tx => {
      const followUp = await tx.followUp.update({ where: { id }, data: { status: input.status, completedAt: input.status === 'COMPLETED' ? new Date() : null, note: input.note ?? existing.note } })
      await tx.activity.create({ data: { type: 'FOLLOW_UP_COMPLETED', body: input.note?.trim() || `Follow-up ${input.status.toLowerCase()}`, leadId: existing.leadId, userId: user.id, metadata: { followUpId: id, status: input.status } } })
      return followUp
    })
    return NextResponse.json({ followUp: updated })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid follow-up data' }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to update follow-up' }, { status: 403 })
  }
}
