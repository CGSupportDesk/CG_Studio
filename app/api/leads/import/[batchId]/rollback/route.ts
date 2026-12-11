import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../../../../src/server/auth'
import { prisma } from '../../../../../../src/server/prisma'

export async function POST(request: NextRequest, { params }: { params: Promise<{ batchId: string }> }) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator permission required' }, { status: 403 })
  const { batchId } = await params
  const batch = await prisma.importBatch.findUnique({ where: { id: batchId } })
  if (!batch) return NextResponse.json({ error: 'Import batch not found' }, { status: 404 })
  if (batch.status === 'ROLLED_BACK' || batch.rolledBackAt) return NextResponse.json({ error: 'Import batch has already been rolled back' }, { status: 409 })
  const result = await prisma.$transaction(async tx => {
    const archived = await tx.lead.updateMany({ where: { importBatchId: batchId, archivedAt: null }, data: { archivedAt: new Date(), updatedById: user.id, version: { increment: 1 } } })
    await tx.importBatch.update({ where: { id: batchId }, data: { status: 'ROLLED_BACK', rolledBackAt: new Date() } })
    await tx.auditLog.create({ data: { action: 'IMPORT_BATCH_ROLLED_BACK', entityType: 'ImportBatch', entityId: batchId, after: { archivedCount: archived.count }, userId: user.id } })
    return archived.count
  })
  return NextResponse.json({ batchId, archived: result })
}
