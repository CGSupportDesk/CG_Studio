import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../../src/server/auth'
import { assertAdmin } from '../../../../src/server/authorization'
import { prisma } from '../../../../src/server/prisma'

const updateSchema = z.object({ name: z.string().trim().min(1).max(120), channel: z.enum(['EMAIL', 'WHATSAPP', 'CALL', 'INSTAGRAM']), body: z.string().trim().min(1).max(5000), divisionId: z.string().min(1).nullable(), active: z.boolean() })

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getCurrentUser(request)
  if (!actor) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(actor)
    const { id } = await params
    const input = updateSchema.parse(await request.json())
    const template = await prisma.messageTemplate.update({ where: { id }, data: input })
    await prisma.auditLog.create({ data: { action: 'MESSAGE_TEMPLATE_UPDATED', entityType: 'MessageTemplate', entityId: id, after: { name: template.name, channel: template.channel, active: template.active, divisionId: template.divisionId }, userId: actor.id } })
    return NextResponse.json({ template })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid message template', fields: error.flatten().fieldErrors }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to update message template' }, { status: 403 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const actor = await getCurrentUser(request)
  if (!actor) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(actor)
    const { id } = await params
    await prisma.messageTemplate.delete({ where: { id } })
    await prisma.auditLog.create({ data: { action: 'MESSAGE_TEMPLATE_DELETED', entityType: 'MessageTemplate', entityId: id, userId: actor.id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to delete message template' }, { status: 403 })
  }
}
