import { NextResponse, type NextRequest } from 'next/server'
import { clearSessionCookie, revokeCurrentSession } from '../../../../src/server/auth'

export async function POST(request: NextRequest) {
  await revokeCurrentSession(request)
  const response = NextResponse.json({ ok: true })
  clearSessionCookie(response)
  return response
}
