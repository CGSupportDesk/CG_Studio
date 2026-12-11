export type DuplicateLeadInput = { businessName: string; email?: string; phone?: string }

export function buildDuplicateLeadWhere(divisionId: string, input: DuplicateLeadInput) {
  const matches: Array<Record<string, unknown>> = [{ businessName: { equals: input.businessName, mode: 'insensitive' } }]
  if (input.email) matches.push({ email: input.email })
  if (input.phone) matches.push({ phone: input.phone })
  return { divisionId, archivedAt: null, OR: matches }
}
