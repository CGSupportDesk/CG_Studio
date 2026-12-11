import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../../../src/server/auth'
import { prisma } from '../../../../../src/server/prisma'
import { parseLeadsFromCsv, parseLeadsFromSpreadsheet } from '../../../../../src/lib/csv'
import { validateLeadInput } from '../../../../../src/lib/lead-validation'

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
    const divisions = await prisma.division.findMany({ where: { active: true }, include: { users: { where: { status: 'ACTIVE' } } } })
    const preview = rows.map((row, index) => {
      const division = divisions.find(item => item.name.toLowerCase() === row.division.trim().toLowerCase())
      const ownerName = (row.assignedEmployee || row.owner).trim()
      const owner = division?.users.find(item => item.name.toLowerCase() === ownerName.toLowerCase())
      const validation = validateLeadInput({ businessName: row.business, leadLink: row.leadLink, phone: row.phone, email: row.email, classification: row.classification.toLowerCase() === 'hot' ? 'HOT' : 'COLD', followUpAt: row.followUp || undefined })
      const errors: string[] = []
      if (!division) errors.push('Active division not found')
      if (!owner) errors.push('Active owner not found in division')
      if (!validation.valid) errors.push(...Object.values(validation.errors))
      if (!ownerName) errors.push('Owner name is required')
      return { row: index + 2, businessName: row.business, division: division?.name ?? row.division, owner: owner?.name ?? ownerName, classification: row.classification, stage: row.stage, value: row.value, followUp: row.followUp, errors, valid: errors.length === 0 }
    })
    return NextResponse.json({ total: preview.length, valid: preview.filter(row => row.valid).length, invalid: preview.filter(row => !row.valid).length, preview: preview.slice(0, 100), truncated: preview.length > 100 }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to preview import' }, { status: 422 })
  }
}
