'use client'

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { BarChart3, RefreshCw } from 'lucide-react'

type Performance = { user: { id: string; employeeId: string; name: string; division: string }; leads: number; hot: number; converted: number; conversionRate: number; revenue: string; followUpsDue: number }
type Target = { month: string; leadTarget: number | null; conversionTarget: number | null; revenueTarget: string | number | null; user: { name: string; employeeId: string } | null; division: { name: string } }

export default function ReportsView({ notify }: { notify: (message: string) => void }) {
  const [from, setFrom] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10))
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10))
  const [performance, setPerformance] = useState<Performance[]>([])
  const [targets, setTargets] = useState<Target[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const [performanceResponse, targetResponse] = await Promise.all([fetch(`/api/reports/performance?from=${new Date(`${from}T00:00:00`).toISOString()}&to=${new Date(`${to}T23:59:59`).toISOString()}`), fetch('/api/targets')])
    const performancePayload = await performanceResponse.json().catch(() => ({})); const targetPayload = await targetResponse.json().catch(() => ({}))
    if (!performanceResponse.ok) setError(performancePayload.error ?? 'Unable to load performance report')
    else setPerformance(performancePayload.performance ?? [])
    if (targetResponse.ok) setTargets(targetPayload.targets ?? [])
    setLoading(false)
  }, [from, to])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const totals = useMemo(() => performance.reduce((total, row) => ({ leads: total.leads + row.leads, hot: total.hot + row.hot, converted: total.converted + row.converted, revenue: total.revenue + Number(row.revenue) }), { leads: 0, hot: 0, converted: 0, revenue: 0 }), [performance])
  function submit(event: FormEvent) { event.preventDefault(); if (from > to) { notify('Report start date must be before the end date'); return }; void load() }
  function exportReport() { if (from > to) { notify('Report start date must be before the end date'); return }; window.location.assign(`/api/reports/performance/export?from=${new Date(`${from}T00:00:00`).toISOString()}&to=${new Date(`${to}T23:59:59`).toISOString()}`) }
  function targetFor(row: Performance) { return targets.find(target => target.user?.employeeId === row.user.employeeId && target.month.slice(0, 7) === from.slice(0, 7)) }

  return <section className="panel reports-panel"><div className="panel-header"><div><div className="eyebrow">Performance</div><h2>Team performance report</h2><p>Metrics are calculated from the authorized PostgreSQL scope for the selected period.</p></div><div className="heading-actions"><button className="button secondary" onClick={() => void load()}><RefreshCw size={16} /> Refresh</button><button className="button secondary" onClick={exportReport}>Export CSV</button></div></div>
    <form className="report-filters" onSubmit={submit}><label>From<input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label>To<input type="date" value={to} onChange={event => setTo(event.target.value)} /></label><button className="button primary" type="submit"><BarChart3 size={16} /> Run report</button></form>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="report-summary"><div><span>Total leads</span><strong>{totals.leads}</strong></div><div><span>Hot leads</span><strong>{totals.hot}</strong></div><div><span>Converted</span><strong>{totals.converted}</strong></div><div><span>Revenue</span><strong>₹{totals.revenue.toLocaleString('en-IN')}</strong></div></div>
    <div className="table-wrap">{loading ? <div className="empty">Loading performance…</div> : performance.length === 0 ? <div className="empty">No performance data in this period.</div> : <table><thead><tr><th>Employee</th><th>Division</th><th>Leads</th><th>Hot</th><th>Converted</th><th>Conversion</th><th>Revenue</th><th>Target</th></tr></thead><tbody>{performance.map(row => { const target = targetFor(row); return <tr key={row.user.id}><td><strong>{row.user.name}</strong><span className="table-subtext">{row.user.employeeId}</span></td><td><span className={`division-pill ${row.user.division.toLowerCase()}`}>{row.user.division}</span></td><td>{row.leads}</td><td>{row.hot}</td><td>{row.converted}</td><td>{row.conversionRate}%</td><td>₹{Number(row.revenue).toLocaleString('en-IN')}</td><td>{target?.leadTarget ?? '—'} leads / {target?.conversionTarget ?? '—'} conversions</td></tr>})}</tbody></table>}</div>
  </section>
}
