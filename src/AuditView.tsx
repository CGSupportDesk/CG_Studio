'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw, ShieldCheck } from 'lucide-react'

type AuditItem = { id: string; action: string; entityType: string; entityId: string; before: unknown; after: unknown; ipAddress: string | null; createdAt: string; user: { name: string; username: string } }

export default function AuditView({ notify }: { notify: (message: string) => void }) {
  const [items, setItems] = useState<AuditItem[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const pageSize = 50
  const load = useCallback(async () => {
    setLoading(true); setError('')
    const response = await fetch(`/api/audit-logs?page=${page}&pageSize=${pageSize}`)
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) setError(payload.error ?? 'Unable to load audit log')
    else { setItems(payload.items ?? []); setTotal(payload.total ?? 0) }
    setLoading(false)
  }, [page])
  useEffect(() => { void Promise.resolve().then(load) }, [load])
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  return <section className="panel audit-panel"><div className="panel-header"><div><div className="eyebrow">Security and accountability</div><h2>Audit log</h2><p>Immutable application events visible to administrators only.</p></div><div className="heading-actions"><button className="button secondary" onClick={() => { notify('Refreshing audit log'); void load() }}><RefreshCw size={16} /> Refresh</button><span className="audit-count"><ShieldCheck size={15} /> {total} events</span></div></div>{error && <div className="form-error" role="alert">{error}</div>}<div className="table-wrap">{loading ? <div className="empty">Loading audit events…</div> : items.length === 0 ? <div className="empty">No audit events recorded yet.</div> : <table><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>{new Date(item.createdAt).toLocaleString('en-IN')}</td><td><strong>{item.user.name}</strong><span className="table-subtext">@{item.user.username}</span></td><td><span className="audit-action">{item.action.replaceAll('_', ' ')}</span></td><td>{item.entityType}<span className="table-subtext">{item.entityId}</span></td><td><code>{JSON.stringify(item.after ?? item.before ?? {})}</code></td></tr>)}</tbody></table>}</div><div className="table-footer"><span>Page {page} of {totalPages}</span><div><button className="page-btn" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={14} /></button><button className="page-btn" onClick={() => setPage(value => Math.min(totalPages, value + 1))} disabled={page >= totalPages} aria-label="Next page"><ChevronRight size={14} /></button></div></div></section>
}
