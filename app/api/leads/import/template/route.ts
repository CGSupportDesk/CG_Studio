import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser } from '../../../../../src/server/auth'

export async function GET(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Administrator permission required' }, { status: 403 })
  const csv = 'Business Name,Lead Link,Phone Number,Email,Owner Name,Lead Classification,Contact Channel,Comments,Next Follow-up Date,Sales Status,Lead Source,Assigned Employee,Business Division,Estimated Deal Value\nAcme Studio,https://example.com,+919876543210,hello@example.com,Alex,Cold,Call,Initial enquiry,2026-12-20,New Lead,Referral,Alex,Studio,50000\n'
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="leadaxis-lead-import-template.csv"', 'Cache-Control': 'private, no-store' } })
}
