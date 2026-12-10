import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../src/server/auth'
import { assertAdmin } from '../../../src/server/authorization'
import { prisma } from '../../../src/server/prisma'

const templateSchema = z.object({ name: z.string().trim().min(1).max(120), channel: z.enum(['EMAIL', 'WHATSAPP', 'CALL', 'INSTAGRAM']), body: z.string().trim().min(1).max(5000), divisionId: z.string().min(1).nullable().optional(), active: z.boolean().default(true) })

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const templates = await prisma.messageTemplate.findMany({ where: user.role === 'ADMIN' ? {} : { active: true, OR: [{ divisionId: null }, { divisionId: user.divisionId }] }, include: { division: { select: { name: true } }, createdBy: { select: { name: true } } }, orderBy: [{ active: 'desc' }, { name: 'asc' }] })
  return NextResponse.json({ templates }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function POST(request: NextRequest) {
  const actor = await getCurrentUser(request)
  if (!actor) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    assertAdmin(actor)
    const input = templateSchema.parse(await request.json())
    if (input.divisionId && !(await prisma.division.findUnique({ where: { id: input.divisionId, active: true } }))) return NextResponse.json({ error: 'Division not found' }, { status: 422 })
    const template = await prisma.messageTemplate.create({ data: { ...input, divisionId: input.divisionId ?? null, createdById: actor.id } })
    await prisma.auditLog.create({ data: { action: 'MESSAGE_TEMPLATE_CREATED', entityType: 'MessageTemplate', entityId: template.id, after: { name: template.name, channel: template.channel, divisionId: template.divisionId }, userId: actor.id } })
    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid message template', fields: error.flatten().fieldErrors }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to create message template' }, { status: 403 })
  }
}
