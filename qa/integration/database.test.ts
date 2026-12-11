import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { afterAll, describe, expect, it } from 'vitest'

const integrationEnabled = Boolean(process.env.INTEGRATION_DATABASE_URL)
const describeIntegration = integrationEnabled ? describe : describe.skip
const prisma = new PrismaClient()

describeIntegration('LeadAxis PostgreSQL integration', () => {
  afterAll(async () => { await prisma.$disconnect() })

  it('persists a lead and its activity in one database transaction', async () => {
    const suffix = randomUUID()
    const division = await prisma.division.create({ data: { name: `Integration ${suffix}`, description: 'Test-only division' } })
    const user = await prisma.user.create({ data: { employeeId: `TEST-${suffix.slice(0, 12)}`, name: 'Integration User', username: `integration-${suffix}`, usernameNormalized: `integration-${suffix}`, passwordHash: 'test-hash', divisionId: division.id } })
    try {
      const result = await prisma.$transaction(async tx => {
        const lead = await tx.lead.create({ data: { reference: `TEST-${suffix}`, businessName: 'Integration Lead', contactChannels: [], divisionId: division.id, ownerId: user.id, createdById: user.id, updatedById: user.id } })
        const activity = await tx.activity.create({ data: { type: 'COMMENT', body: 'Persisted integration activity', leadId: lead.id, userId: user.id } })
        return { lead, activity }
      })
      const persisted = await prisma.lead.findUnique({ where: { id: result.lead.id }, include: { activities: true } })
      expect(persisted?.reference).toBe(`TEST-${suffix}`)
      expect(persisted?.activities).toHaveLength(1)
      expect(result.activity.body).toBe('Persisted integration activity')
    } finally {
      await prisma.lead.deleteMany({ where: { divisionId: division.id } })
      await prisma.user.delete({ where: { id: user.id } })
      await prisma.division.delete({ where: { id: division.id } })
    }
  })
})
