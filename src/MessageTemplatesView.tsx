'use client'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Check, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react'

type Division = { id: string; name: string }
type Template = { id: string; name: string; channel: string; body: string; active: boolean; division: { name: string } | null; createdBy?: { name: string } | null }

export default function MessageTemplatesView({ notify }: { notify: (message: string) => void }) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [divisions, setDivisions] = useState<Division[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Template | null>(null)
  const [name, setName] = useState('')
  const [channel, setChannel] = useState('WHATSAPP')
  const [body, setBody] = useState('')
  const [divisionId, setDivisionId] = useState('')
  const [active, setActive] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const [templateResponse, divisionResponse] = await Promise.all([fetch('/api/message-templates'), fetch('/api/divisions')])
    const templatePayload = await templateResponse.json().catch(() => ({})); const divisionPayload = await divisionResponse.json().catch(() => ({}))
    if (!templateResponse.ok) setError(templatePayload.error ?? 'Unable to load templates'); else setTemplates(templatePayload.templates ?? [])
    if (divisionResponse.ok) setDivisions((divisionPayload.divisions ?? []).map((division: Division) => ({ id: division.id, name: division.name })))
    setLoading(false)
  }, [])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function reset() { setEditing(null); setName(''); setChannel('WHATSAPP'); setBody(''); setDivisionId(''); setActive(true); setShowForm(false) }
  function edit(template: Template) { setEditing(template); setName(template.name); setChannel(template.channel); setBody(template.body); setDivisionId(divisions.find(division => division.name === template.division?.name)?.id ?? ''); setActive(template.active); setShowForm(true) }
  async function submit(event: FormEvent) {
    event.preventDefault(); setSaving(true)
    const payload = { name, channel, body, divisionId: divisionId || null, active }
    const response = await fetch(editing ? `/api/message-templates/${editing.id}` : '/api/message-templates', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const result = await response.json().catch(() => ({})); setSaving(false)
    if (!response.ok) { setError(result.error ?? 'Unable to save template'); return }
    reset(); notify(editing ? 'Message template updated' : 'Message template created'); await load()
  }
  async function remove(template: Template) { if (!window.confirm(`Delete the ${template.name} template?`)) return; const response = await fetch(`/api/message-templates/${template.id}`, { method: 'DELETE' }); if (!response.ok) { notify('Unable to delete template'); return }; notify('Message template deleted'); await load() }

  return <section className="panel templates-panel"><div className="panel-header"><div><div className="eyebrow">Administration</div><h2>Message templates</h2><p>Maintain reusable, division-aware copy for future customer communication actions.</p></div><div className="heading-actions"><button className="button secondary" onClick={() => void load()}><RefreshCw size={16} /> Refresh</button><button className="button primary" onClick={() => { reset(); setShowForm(true) }}><Plus size={16} /> Add template</button></div></div>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="template-grid">{loading ? <div className="empty">Loading templates…</div> : templates.length === 0 ? <div className="empty">No message templates yet. Add one to start a reusable library.</div> : templates.map(template => <article className={`template-card ${template.active ? '' : 'inactive'}`} key={template.id}><div className="template-card-head"><div><span className="template-channel">{template.channel}</span><h3>{template.name}</h3></div><span className={`division-pill ${template.division?.name === 'EdTech' ? 'edtech' : 'studio'}`}>{template.division?.name ?? 'All divisions'}</span></div><p>{template.body}</p><div className="template-card-foot"><span>{template.active ? 'Active' : 'Inactive'}{template.createdBy?.name ? ` · ${template.createdBy.name}` : ''}</span><div className="heading-actions"><button className="row-more" onClick={() => edit(template)} aria-label={`Edit ${template.name}`}><Pencil size={15} /></button><button className="row-more" onClick={() => void remove(template)} aria-label={`Delete ${template.name}`}><Trash2 size={15} /></button></div></div></article>)}</div>
    {showForm && <div className="modal-backdrop" onClick={reset}><form className="modal" onSubmit={submit} onClick={event => event.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">Administrator action</div><h2>{editing ? 'Edit template' : 'Create template'}</h2><p>Keep customer-facing copy short, clear, and division-appropriate.</p></div><button type="button" className="icon-btn" onClick={reset} aria-label="Close"><X size={19} /></button></div><div className="form-grid"><label>Template name<input value={name} onChange={event => setName(event.target.value)} required maxLength={120} /></label><label>Channel<select value={channel} onChange={event => setChannel(event.target.value)}><option value="WHATSAPP">WhatsApp</option><option value="EMAIL">Email</option><option value="CALL">Call note</option><option value="INSTAGRAM">Instagram</option></select></label><label>Division<select value={divisionId} onChange={event => setDivisionId(event.target.value)}><option value="">All divisions</option>{divisions.map(division => <option key={division.id} value={division.id}>{division.name}</option>)}</select></label><label>Status<select value={active ? 'ACTIVE' : 'INACTIVE'} onChange={event => setActive(event.target.value === 'ACTIVE')}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label><label className="wide">Message body<textarea value={body} onChange={event => setBody(event.target.value)} required maxLength={5000} rows={8} placeholder="Hi {{businessName}}, following up on our conversation…" /></label></div><div className="modal-foot"><button type="button" className="button secondary" onClick={reset}>Cancel</button><button type="submit" className="button primary" disabled={saving}>{saving ? 'Saving…' : <><Check size={16} /> Save template</>}</button></div></form></div>}
  </section>
}
