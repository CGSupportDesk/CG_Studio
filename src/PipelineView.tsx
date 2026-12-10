'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { GripVertical, RefreshCw, Search } from 'lucide-react'
import LeadDetailPanel from './LeadDetailPanel'

const stages = [
  ['NEW_LEAD', 'New Lead'],
  ['CONTACTED', 'Contacted'],
  ['FOLLOW_UP', 'Follow-up'],
  ['INTERESTED', 'Interested'],
  ['PROPOSAL_SENT', 'Proposal Sent'],
  ['NEGOTIATION', 'Negotiation'],
  ['CONVERTED', 'Converted'],
  ['LOST', 'Lost'],
] as const

type Stage = typeof stages[number][0]
type PipelineLead = { dbId: string; version: number; business: string; owner: string; division: string; classification: 'Hot' | 'Cold'; stage: Stage; value: string; nextFollowUpAt: string | null }

export default function PipelineView({ notify, isAdmin = false }: { notify: (message: string) => void; isAdmin?: boolean }) {
  const [leads, setLeads] = useState<PipelineLead[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [dragged, setDragged] = useState<string | null>(null)
  const [selected, setSelected] = useState<PipelineLead | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const response = await fetch('/api/leads?pageSize=100')
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) setError(payload.error ?? 'Unable to load pipeline')
    else setLeads((payload.items ?? []).map(toPipelineLead))
    setLoading(false)
  }, [])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const visible = useMemo(() => leads.filter(lead => `${lead.business} ${lead.owner} ${lead.division}`.toLowerCase().includes(query.toLowerCase())), [leads, query])
  async function move(lead: PipelineLead, stage: Stage) {
    if (lead.stage === stage || saving) return
    const extra: Record<string, unknown> = {}
    if (stage === 'CONVERTED') {
      const value = window.prompt('Converted deal value (optional)', lead.value.replace(/[^0-9.]/g, ''))
      if (value === null) return
      if (value.trim()) extra.convertedValue = Number(value)
    }
    if (stage === 'LOST') {
      const reason = window.prompt('Reason for marking this lead lost')
      if (!reason?.trim()) { notify('A loss reason is required'); return }
      extra.lostReason = reason.trim()
    }
    setSaving(lead.dbId)
    const response = await fetch(`/api/leads/${lead.dbId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage, expectedVersion: lead.version, ...extra }) })
    const payload = await response.json().catch(() => ({}))
    setSaving(null)
    if (!response.ok) { notify(payload.error ?? 'Unable to move lead'); await load(); return }
    setLeads(current => current.map(item => item.dbId === lead.dbId ? { ...item, stage, version: Number(payload.lead?.version ?? item.version + 1) } : item))
    notify('Pipeline stage updated')
  }

  return <section className="panel pipeline-panel">
    <div className="panel-header"><div><div className="eyebrow">Sales workflow</div><h2>Pipeline board</h2><p>Drag a lead between stages to persist the next step in PostgreSQL.</p></div><button className="button secondary" onClick={() => void load()}><RefreshCw size={16} /> Refresh</button></div>
    <div className="pipeline-toolbar"><div className="filter-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search pipeline..." aria-label="Search pipeline" /></div><span>{visible.length} visible leads</span></div>
    {error && <div className="form-error" role="alert">{error}</div>}
    {loading ? <div className="empty">Loading pipeline…</div> : <div className="kanban-board">{stages.map(([stage, label]) => <section className="kanban-column" key={stage} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const lead = visible.find(item => item.dbId === (dragged ?? event.dataTransfer.getData('text/plain'))); if (lead) void move(lead, stage) }}><div className="kanban-column-head"><strong>{label}</strong><span>{visible.filter(lead => lead.stage === stage).length}</span></div><div className="kanban-cards">{visible.filter(lead => lead.stage === stage).map(lead => <article className={`kanban-card ${saving === lead.dbId ? 'is-saving' : ''}`} key={lead.dbId} draggable onDragStart={event => { setDragged(lead.dbId); event.dataTransfer.setData('text/plain', lead.dbId) }} onDragEnd={() => setDragged(null)}><div className="kanban-card-top"><button className="kanban-card-title" onClick={() => setSelected(lead)}>{lead.business}</button><GripVertical size={15} /></div><p>{lead.owner} · {lead.division}</p><div className="kanban-card-meta"><span className={lead.classification === 'Hot' ? 'hot-pill' : 'cold-pill'}>{lead.classification}</span><span>{lead.value}</span></div><select value={lead.stage} onChange={event => void move(lead, event.target.value as Stage)} aria-label={`Move ${lead.business}`} disabled={saving === lead.dbId}>{stages.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>{lead.nextFollowUpAt && <small>Next: {new Date(lead.nextFollowUpAt).toLocaleDateString('en-IN')}</small>}</article>)}{visible.filter(lead => lead.stage === stage).length === 0 && <div className="kanban-empty">Drop leads here</div>}</div></section>)}</div>}
    {selected && <LeadDetailPanel lead={selected} onClose={() => { setSelected(null); void load() }} notify={notify} isAdmin={isAdmin} />}
  </section>
}

function toPipelineLead(lead: Record<string, unknown>): PipelineLead {
  const division = lead.division as { name?: string } | undefined
  const owner = lead.owner as { name?: string } | undefined
  const value = lead.estimatedValue == null ? '—' : `₹${Number(lead.estimatedValue).toLocaleString('en-IN')}`
  return { dbId: String(lead.id), version: Number(lead.version), business: String(lead.businessName), owner: owner?.name ?? 'Unassigned', division: division?.name ?? 'Unknown', classification: lead.classification === 'HOT' ? 'Hot' : 'Cold', stage: String(lead.stage) as Stage, value, nextFollowUpAt: lead.nextFollowUpAt as string | null }
}
