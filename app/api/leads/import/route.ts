import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../../src/server/auth'
import { prisma } from '../../../../src/server/prisma'
import { parseLeadsFromCsv, parseLeadsFromSpreadsheet } from '../../../../src/lib/csv'
import { validateLeadInput } from '../../../../src/lib/lead-validation'

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator permission required' }, { status: 403 })
  const form = await request.formData()
  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'CSV or Excel file is required' }, { status: 422 })
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'Import files must be 10 MB or smaller' }, { status: 422 })
  try {
    const excel = /\.(xlsx|xls)$/i.test(file.name) || file.type.includes('spreadsheet') || file.type.includes('excel')
    const rows = excel ? parseLeadsFromSpreadsheet(await file.arrayBuffer()) : parseLeadsFromCsv(await file.text())
    if (rows.length > 1000) return NextResponse.json({ error: 'Import is limited to 1,000 rows per request' }, { status: 422 })
    const divisions = await prisma.division.findMany({ where: { active: true }, include: { users: true } })
    const created = await prisma.$transaction(async tx => {
      let count = 0
      for (const row of rows) {
        const division = divisions.find(item => item.name.toLowerCase() === row.division.trim().toLowerCase())
        const owner = division?.users.find(item => item.name.toLowerCase() === row.owner.trim().toLowerCase() && item.status === 'ACTIVE')
        const classification = row.classification.toLowerCase() === 'hot' ? 'HOT' : 'COLD'
        const validation = validateLeadInput({ businessName: row.business, phone: '', email: '', classification, followUpAt: row.followUp || undefined })
        if (!division || !owner || !validation.valid || (!row.value && !row.followUp && !row.owner)) throw new Error(`Invalid import row for ${row.business || 'unnamed lead'}`)
        const lead = await tx.lead.create({ data: { reference: row.id || `LD-${Date.now().toString(36).toUpperCase()}-${count}`, businessName: validation.normalized.businessName, ownerName: row.owner || owner.name, classification, stage: row.stage.toUpperCase().replaceAll(' ', '_') as 'NEW_LEAD', estimatedValue: row.value ? Number(row.value.replace(/[^0-9.-]/g, '')) : null, nextFollowUpAt: row.followUp ? new Date(row.followUp) : null, divisionId: division.id, ownerId: owner.id, createdById: user.id, updatedById: user.id } })
        await tx.auditLog.create({ data: { action: 'LEAD_IMPORTED', entityType: 'Lead', entityId: lead.id, after: { reference: lead.reference }, userId: user.id } })
        count += 1
      }
      return count
    })
    return NextResponse.json({ created })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to import leads' }, { status: 422 })
  }
}
