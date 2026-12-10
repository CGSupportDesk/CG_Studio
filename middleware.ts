import { NextResponse, type NextRequest } from 'next/server'

const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export function middleware(request: NextRequest) {
  if (mutatingMethods.has(request.method)) {
    const origin = request.headers.get('origin')
    if (origin) {
      try {
        if (new URL(origin).origin !== request.nextUrl.origin) return NextResponse.json({ error: 'Cross-origin request blocked' }, { status: 403 })
      } catch {
        return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 })
      }
    }
  }
  return NextResponse.next()
}

export const config = { matcher: ['/api/:path*'] }
