import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../../src/server/auth'
import { leadVisibilityWhere } from '../../../../src/server/authorization'
import { prisma } from '../../../../src/server/prisma'
import { serializeLeadsToCsv } from '../../../../src/lib/csv'

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator permission required' }, { status: 403 })
  const leads = await prisma.lead.findMany({ where: { ...leadVisibilityWhere(user), archivedAt: null }, include: { division: true, owner: true }, orderBy: { createdAt: 'desc' }, take: 10000 })
  const csv = serializeLeadsToCsv(leads.map(lead => ({ id: lead.reference, business: lead.businessName, owner: lead.ownerName ?? lead.owner.name, division: lead.division.name, classification: lead.classification === 'HOT' ? 'Hot' : 'Cold', stage: lead.stage, value: lead.estimatedValue ? String(lead.estimatedValue) : '', followUp: lead.nextFollowUpAt?.toISOString() ?? '' })))
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="leadaxis-leads.csv"', 'Cache-Control': 'private, no-store' } })
}
