export function isAuthorizedCronRequest(authorization: string | null, cronSecret: string): boolean {
  return Boolean(cronSecret) && authorization === `Bearer ${cronSecret}`
}

export function followUpNotificationDedupeKey(followUpId: string, scheduledAt: Date): string {
  return `follow-up:${followUpId}:${scheduledAt.toISOString().slice(0, 10)}`
}
