import { NextResponse, type NextRequest } from 'next/server'

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export function middleware(request: NextRequest) {
  if (mutatingMethods.has(request.method)) {
    const origin = request.headers.get('origin')
    if (origin) {
      try {
        const expectedOrigin = `${request.headers.get('x-forwarded-proto')?.split(',')[0].trim() || request.nextUrl.protocol.replace(':', '')}://${request.headers.get('x-forwarded-host')?.split(',')[0].trim() || request.headers.get('host') || request.nextUrl.host}`
        if (new URL(origin).origin !== expectedOrigin && new URL(origin).origin !== request.nextUrl.origin) return NextResponse.json({ error: 'Cross-origin request blocked' }, { status: 403 })
      } catch {
        return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 })
      }
    }
  }
  return NextResponse.next()
}

export const config = { matcher: ['/api/:path*'] }
