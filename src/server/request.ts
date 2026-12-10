import type { NextRequest } from 'next/server'

export function requestIp(request: NextRequest): string | null {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip')
}

export function requestMetadata(request: NextRequest) {
  return { ipAddress: requestIp(request), userAgent: request.headers.get('user-agent') }
}
