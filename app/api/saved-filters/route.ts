import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '../../../src/server/auth'
import { prisma } from '../../../src/server/prisma'

const filterSchema = z.object({ query: z.string().max(200).default(''), division: z.string().max(80).default('All divisions'), classification: z.enum(['ALL', 'HOT', 'COLD']).default('ALL'), stage: z.string().max(40).default('ALL') })
const saveSchema = z.object({ name: z.string().trim().min(1).max(80), filter: filterSchema })

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const filters = await prisma.savedFilter.findMany({ where: { userId: user.id }, orderBy: { updatedAt: 'desc' } })
  return NextResponse.json({ filters }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    const input = saveSchema.parse(await request.json())
    const filter = await prisma.savedFilter.upsert({ where: { userId_name: { userId: user.id, name: input.name } }, update: { filter: input.filter }, create: { name: input.name, filter: input.filter, userId: user.id } })
    return NextResponse.json({ filter }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Invalid saved filter', fields: error.flatten().fieldErrors }, { status: 422 })
    return NextResponse.json({ error: 'Unable to save filter' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Filter id is required' }, { status: 422 })
  await prisma.savedFilter.deleteMany({ where: { id, userId: user.id } })
  return NextResponse.json({ ok: true })
}
