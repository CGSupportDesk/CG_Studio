export type ServerEnv = {
  databaseUrl: string
  sessionSecret: string
  cronSecret: string
}

export function readServerEnv(env: Record<string, string | undefined>): ServerEnv {
  const databaseUrl = requireValue(env.DATABASE_URL, 'DATABASE_URL')
  const sessionSecret = requireValue(env.SESSION_SECRET, 'SESSION_SECRET')
  const cronSecret = requireValue(env.CRON_SECRET, 'CRON_SECRET')
  if (env.VITE_DATABASE_URL || env.VITE_SESSION_SECRET || env.VITE_CRON_SECRET) {
    throw new Error('Server secrets must not use VITE_ client prefixes')
  }
  return { databaseUrl, sessionSecret, cronSecret }
}

function requireValue(value: string | undefined, name: string): string {
  if (!value?.trim()) throw new Error(`${name} is required`)
  return value
}
