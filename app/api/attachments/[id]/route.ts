import { NextResponse, type NextRequest } from 'next/server'
import { del, get } from '@vercel/blob'
import { getCurrentUser } from '../../../../src/server/auth'
import { prisma } from '../../../../src/server/prisma'
import { assertLeadAccess } from '../../../../src/lib/authz'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { id } = await params
  const attachment = await prisma.attachment.findUnique({ where: { id }, include: { lead: true } })
  if (!attachment) return NextResponse.json({ error: 'Attachment not found' }, { status: 404 })
  try { assertLeadAccess(user, attachment.lead) } catch { return NextResponse.json({ error: 'Attachment not found' }, { status: 404 }) }
  const token = process.env.BLOB_READ_WRITE_TOKEN ?? process.env.VERCEL_BLOB_READ_WRITE_TOKEN
  if (!token) return NextResponse.json({ error: 'Private attachment storage is not configured' }, { status: 503 })
  const blob = await get(attachment.pathname, { access: 'private', token })
  if (!blob || blob.statusCode !== 200) return NextResponse.json({ error: 'Attachment content unavailable' }, { status: 404 })
  return new Response(blob.stream, { headers: { 'Content-Type': attachment.contentType, 'Content-Length': String(attachment.size), 'Content-Disposition': `attachment; filename="${attachment.fileName.replace(/"/g, '')}"`, 'Cache-Control': 'private, no-store' } })
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { id } = await params
  const attachment = await prisma.attachment.findUnique({ where: { id }, include: { lead: true } })
  if (!attachment) return NextResponse.json({ error: 'Attachment not found' }, { status: 404 })
  try { assertLeadAccess(user, attachment.lead) } catch { return NextResponse.json({ error: 'Attachment not found' }, { status: 404 }) }
  const token = process.env.BLOB_READ_WRITE_TOKEN ?? process.env.VERCEL_BLOB_READ_WRITE_TOKEN
  if (!token) return NextResponse.json({ error: 'Private attachment storage is not configured' }, { status: 503 })
  await del(attachment.pathname, { token })
  await prisma.$transaction([prisma.attachment.delete({ where: { id } }), prisma.auditLog.create({ data: { action: 'ATTACHMENT_REMOVED', entityType: 'Lead', entityId: attachment.leadId, before: { attachmentId: id, fileName: attachment.fileName }, userId: user.id } })])
  return NextResponse.json({ ok: true })
}
