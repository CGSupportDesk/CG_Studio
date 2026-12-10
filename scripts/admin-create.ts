import argon2 from 'argon2'
import { PrismaClient, Role } from '@prisma/client'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'

const prisma = new PrismaClient()
const rl = createInterface({ input, output })

async function ask(label: string, hidden = false): Promise<string> {
  if (!hidden) return (await rl.question(`${label}: `)).trim()
  process.stdout.write(`${label}: `)
  const chunks: Buffer[] = []
  return new Promise(resolve => {
    input.setRawMode?.(true)
    input.resume()
    const onData = (chunk: Buffer) => {
      if (chunk.toString() === '\r' || chunk.toString() === '\n') {
        input.setRawMode?.(false); input.removeListener('data', onData); process.stdout.write('\n'); resolve(Buffer.concat(chunks).toString().trim())
      } else if (chunk[0] === 3) { process.exit(1) } else chunks.push(chunk)
    }
    input.on('data', onData)
  })
}

async function main() {
  const username = (await ask('Administrator username')).toLowerCase()
  const name = await ask('Administrator name')
  const password = await ask('Administrator password', true)
  if (!username || !name || password.length < 12) throw new Error('Username, name, and a 12+ character password are required')
  const divisions = await prisma.division.findMany({ where: { active: true }, orderBy: { name: 'asc' } })
  if (divisions.length === 0) throw new Error('Run prisma db seed first so Studio and EdTech exist')
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id })
  const user = await prisma.user.create({ data: { employeeId: `EMP-${Date.now().toString(36).toUpperCase()}`, name, username, usernameNormalized: username, passwordHash, role: Role.ADMIN, status: 'ACTIVE', forcePasswordChange: false, divisionId: divisions[0].id } })
  console.log(`Administrator ${user.username} created. Store the password securely; LeadAxis will not display it again.`)
}

main().catch(error => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1 }).finally(() => { rl.close(); void prisma.$disconnect() })
