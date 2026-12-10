export type AnalyticsLead = {
  classification: 'Hot' | 'Cold'
  stage: string
  value: string
  followUp: string
}

export function summarizeLeads(leads: AnalyticsLead[]) {
  const active = leads.length
  const hot = leads.filter(lead => lead.classification === 'Hot').length
  const converted = leads.filter(lead => lead.stage === 'Converted' || lead.stage === 'CONVERTED').length
  const pipelineValue = leads.reduce((sum, lead) => sum + parseCurrency(lead.value), 0)
  const followUpsDue = leads.filter(lead => lead.followUp.startsWith('Today')).length

  return {
    active,
    hot,
    cold: active - hot,
    converted,
    conversionRate: active === 0 ? 0 : Math.round((converted / active) * 1000) / 10,
    pipelineValue,
    followUpsDue,
  }
}

function parseCurrency(value: string): number {
  const normalized = value.replace(/[₹,\s]/g, '')
  const amount = Number.parseFloat(normalized)
  return Number.isFinite(amount) ? amount : 0
}
