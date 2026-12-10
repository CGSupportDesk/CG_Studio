export const SESSION_COOKIE = 'leadaxis_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 8
export const REMEMBERED_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30

export function createSessionToken(): string {
  const bytes = new Uint8Array(32)
  globalThis.crypto.getRandomValues(bytes)
  return bytesToBase64Url(bytes)
}

export async function hashSessionToken(token: string): Promise<string> {
  const encoded = new TextEncoder().encode(token)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

export function sessionTtlSeconds(remember = false): number {
  return remember ? REMEMBERED_SESSION_TTL_SECONDS : SESSION_TTL_SECONDS
}

export function sessionExpiry(now = new Date(), remember = true): Date {
  return new Date(now.getTime() + sessionTtlSeconds(remember) * 1000)
}

export function sessionCookieOptions(isProduction = false): {
  httpOnly: true
  secure: boolean
  sameSite: 'lax'
  path: '/'
  maxAge: number
} {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: sessionTtlSeconds(true),
  }
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach(byte => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}
