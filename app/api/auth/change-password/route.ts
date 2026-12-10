import { NextResponse, type NextRequest } from 'next/server'
import argon2 from 'argon2'
import { z } from 'zod'
import { getCurrentUser, setSessionCookie } from '../../../../src/server/auth'
import { validatePassword } from '../../../../src/lib/password-policy'
import { createSessionToken, hashSessionToken, sessionExpiry } from '../../../../src/lib/session'
import { prisma } from '../../../../src/server/prisma'

const passwordSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(256) })

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request)
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    const input = passwordSchema.parse(await request.json())
    const record = await prisma.user.findUnique({ where: { id: user.id } })
    if (!record || !(await argon2.verify(record.passwordHash, input.currentPassword))) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 422 })
    const policy = validatePassword(input.newPassword, user.username)
    if (!policy.valid) return NextResponse.json({ error: policy.message }, { status: 422 })
    const token = createSessionToken()
    await prisma.$transaction(async tx => {
      await tx.user.update({ where: { id: user.id }, data: { passwordHash: await argon2.hash(input.newPassword, { type: argon2.argon2id }), forcePasswordChange: false } })
      await tx.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } })
      await tx.session.create({ data: { userId: user.id, tokenHash: await hashSessionToken(token), expiresAt: sessionExpiry() } })
      await tx.auditLog.create({ data: { action: 'PASSWORD_CHANGED', entityType: 'User', entityId: user.id, userId: user.id } })
    })
    const response = NextResponse.json({ ok: true })
    setSessionCookie(response, token, true)
    return response
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Enter a valid current and new password' }, { status: 422 })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to change password' }, { status: 400 })
  }
}
