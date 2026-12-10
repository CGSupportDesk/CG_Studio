import type { LeadScope } from './authz'
import { assertLeadAccess } from './authz'

export const PIPELINE_STAGES = ['NEW_LEAD', 'CONTACTED', 'FOLLOW_UP', 'INTERESTED', 'PROPOSAL_SENT', 'NEGOTIATION', 'CONVERTED', 'LOST'] as const
export type PipelineStage = typeof PIPELINE_STAGES[number]

export type WorkflowLead = LeadScope & {
  id: string
  stage: PipelineStage
  version: number
  convertedAt?: Date | null
  convertedValue?: number | null
  lostReason?: string | null
}

export type StageChange = {
  stage: PipelineStage
  convertedValue?: number
  lostReason?: string
  expectedVersion: number
}

export function changeLeadStage(user: Parameters<typeof assertLeadAccess>[0], lead: WorkflowLead, change: StageChange): WorkflowLead {
  assertLeadAccess(user, lead)
  if (lead.version !== change.expectedVersion) throw new Error('This lead changed while you were editing it')
  if (change.stage === 'CONVERTED' && change.convertedValue !== undefined && change.convertedValue < 0) {
    throw new Error('Converted value cannot be negative')
  }
  if (change.stage === 'LOST' && !change.lostReason?.trim()) throw new Error('A reason is required when marking a lead as lost')
  if (change.stage !== 'LOST' && change.lostReason) throw new Error('Lost reason is only valid for lost leads')

  return {
    ...lead,
    stage: change.stage,
    version: lead.version + 1,
    convertedAt: change.stage === 'CONVERTED' ? new Date() : lead.convertedAt,
    convertedValue: change.stage === 'CONVERTED' ? change.convertedValue ?? lead.convertedValue : lead.convertedValue,
    lostReason: change.stage === 'LOST' ? change.lostReason!.trim() : lead.lostReason,
  }
}

export function scheduleFollowUp(user: Parameters<typeof assertLeadAccess>[0], lead: WorkflowLead, scheduledAt: Date, expectedVersion: number): void {
  assertLeadAccess(user, lead)
  if (lead.version !== expectedVersion) throw new Error('This lead changed while you were editing it')
  if (scheduledAt.getTime() < Date.now()) throw new Error('Follow-up must be scheduled in the future')
}
