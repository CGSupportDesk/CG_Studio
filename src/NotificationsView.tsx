'use client'

import { useCallback, useEffect, useState } from 'react'
import { Bell, CheckCheck, RefreshCw } from 'lucide-react'

type Notification = { id: string; title: string; body: string; readAt: string | null; createdAt: string }

export default function NotificationsView({ notify }: { notify: (message: string) => void }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const response = await fetch('/api/notifications')
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) setError(payload.error ?? 'Unable to load notifications')
    else setNotifications(payload.notifications ?? [])
    setLoading(false)
  }, [])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function markAllRead() {
    const response = await fetch('/api/notifications', { method: 'PATCH' })
    if (!response.ok) { notify('Unable to mark notifications as read'); return }
    notify('All notifications marked as read'); await load()
  }

  const unread = notifications.filter(notification => !notification.readAt).length
  return <section className="panel notifications-panel"><div className="panel-header"><div><div className="eyebrow">Workspace alerts</div><h2>Notifications</h2><p>{unread} unread notification{unread === 1 ? '' : 's'} for your account.</p></div><div className="heading-actions"><button className="button secondary" onClick={() => void load()}><RefreshCw size={16} /> Refresh</button><button className="button primary" onClick={() => void markAllRead()} disabled={!unread}><CheckCheck size={16} /> Mark all read</button></div></div>{error && <div className="form-error" role="alert">{error}</div>}<div className="notification-list">{loading ? <div className="empty">Loading notifications…</div> : notifications.length === 0 ? <div className="empty"><Bell size={20} />No notifications yet.</div> : notifications.map(notification => <article className={`notification-card ${notification.readAt ? 'read' : 'unread'}`} key={notification.id}><div className="notification-icon"><Bell size={16} /></div><div><strong>{notification.title}</strong><p>{notification.body}</p><small>{new Date(notification.createdAt).toLocaleString('en-IN')}</small></div></article>)}</div></section>
}
