import argon2 from 'argon2'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import { readServerEnv } from '../lib/env'
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken, hashSessionToken, sessionCookieOptions, sessionExpiry } from '../lib/session'
import { prisma } from './prisma'
import { requestIp } from './request'

const RATE_WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 5

export type CurrentUser = {
  id: string
  employeeId: string
  name: string
  username: string
  email: string | null
  role: 'ADMIN' | 'SALES_EXECUTIVE'
  status: 'ACTIVE' | 'INACTIVE'
  forcePasswordChange: boolean
  divisionId: string
  division: { id: string; name: string }
}

export async function authenticate(username: string, password: string, request: NextRequest) {
  const env = readServerEnv(process.env)
  const normalized = username.trim().toLowerCase()
  const ipAddress = requestIp(request)
  const since = new Date(Date.now() - RATE_WINDOW_MS)
  const recentAttempts = await prisma.loginAttempt.count({
    where: { wasSuccessful: false, attemptedAt: { gte: since }, OR: [{ usernameKey: normalized }, ...(ipAddress ? [{ ipAddress }] : [])] },
  })

  if (recentAttempts >= MAX_ATTEMPTS) throw new Error('Too many sign-in attempts. Try again later.')

  const user = await prisma.user.findUnique({ where: { usernameNormalized: normalized }, include: { division: true } })
  const valid = Boolean(user && user.status === 'ACTIVE' && await argon2.verify(user.passwordHash, password))
  await prisma.loginAttempt.create({ data: { usernameKey: normalized, ipAddress, wasSuccessful: valid } })
  if (!valid || !user) throw new Error('Incorrect username or password')

  const token = createSessionToken()
  await prisma.$transaction([
    prisma.session.create({ data: { tokenHash: await hashSessionToken(token), userId: user.id, expiresAt: sessionExpiry() } }),
    prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
  ])
  return { token, user: serializeUser(user), remember: Boolean(env.sessionSecret) }
}

export async function getCurrentUser(request?: NextRequest): Promise<CurrentUser | null> {
  const cookieStore = await cookies()
  const token = request?.cookies.get(SESSION_COOKIE)?.value ?? cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  const session = await prisma.session.findUnique({ where: { tokenHash: await hashSessionToken(token) }, include: { user: { include: { division: true } } } })
  if (!session || session.revokedAt || session.expiresAt <= new Date() || session.user.status !== 'ACTIVE') return null
  return serializeUser(session.user)
}

export async function revokeCurrentSession(request?: NextRequest) {
  const cookieStore = await cookies()
  const token = request?.cookies.get(SESSION_COOKIE)?.value ?? cookieStore.get(SESSION_COOKIE)?.value
  if (token) await prisma.session.updateMany({ where: { tokenHash: await hashSessionToken(token), revokedAt: null }, data: { revokedAt: new Date() } })
}

export function setSessionCookie(response: Response, token: string) {
  response.headers.append('Set-Cookie', `${SESSION_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`)
}

export function clearSessionCookie(response: Response) {
  response.headers.append('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`)
}

function serializeUser(user: { id: string; employeeId: string; name: string; username: string; email: string | null; role: 'ADMIN' | 'SALES_EXECUTIVE'; status: 'ACTIVE' | 'INACTIVE'; forcePasswordChange: boolean; divisionId: string; division: { id: string; name: string } }): CurrentUser {
  return { id: user.id, employeeId: user.employeeId, name: user.name, username: user.username, email: user.email, role: user.role, status: user.status, forcePasswordChange: user.forcePasswordChange, divisionId: user.divisionId, division: user.division }
}

export function cookieOptions() {
  return sessionCookieOptions(process.env.NODE_ENV === 'production')
}
