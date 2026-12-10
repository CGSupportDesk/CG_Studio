export type AuditEvent = {
  action: string
  entityType: string
  entityId: string
  userId: string
  before?: unknown
  after?: unknown
  ipAddress?: string
  userAgent?: string
}

export function createAuditEvent(event: AuditEvent): AuditEvent {
  return {
    ...event,
    before: event.before === undefined ? undefined : structuredClone(event.before),
    after: event.after === undefined ? undefined : structuredClone(event.after),
  }
}
