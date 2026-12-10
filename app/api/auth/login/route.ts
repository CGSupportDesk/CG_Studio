import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { authenticate, setSessionCookie } from '../../../../src/server/auth'

const loginSchema = z.object({ username: z.string().trim().min(1).max(120), password: z.string().min(1).max(256), remember: z.boolean().default(false) })

export async function POST(request: NextRequest) {
  try {
    const body = loginSchema.parse(await request.json())
    const result = await authenticate(body.username, body.password, request, body.remember)
    const response = NextResponse.json({ user: result.user })
    setSessionCookie(response, result.token, result.remember)
    return response
  } catch (error) {
    const message = error instanceof z.ZodError ? 'Enter a username and password' : error instanceof Error ? error.message : 'Unable to sign in'
    const status = message.startsWith('Too many') ? 429 : message === 'Incorrect username or password' ? 401 : 400
    return NextResponse.json({ error: message }, { status })
  }
}
