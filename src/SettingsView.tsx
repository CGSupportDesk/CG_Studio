'use client'

import { FormEvent, useState } from 'react'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import type { CurrentUser } from './server/auth'
import MessageTemplatesView from './MessageTemplatesView'

export default function SettingsView({ user, notify }: { user: CurrentUser; notify: (message: string) => void }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)

  async function changePassword(event: FormEvent) {
    event.preventDefault(); setError('')
    if (newPassword !== confirmPassword) { setError('New passwords do not match'); return }
    setSaving(true)
    const response = await fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newPassword }) })
    const payload = await response.json().catch(() => ({})); setSaving(false)
    if (!response.ok) { setError(payload.error ?? 'Unable to change password'); return }
    setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); notify('Password changed and active sessions rotated')
  }

  return <section className="panel settings-panel"><div className="panel-header"><div><div className="eyebrow">Workspace preferences</div><h2>Settings</h2><p>Manage your secure LeadAxis account and review the active workspace configuration.</p></div></div>
    <div className="settings-grid"><section className="settings-card"><div className="settings-card-head"><div className="settings-icon"><LockKeyhole size={18} /></div><div><h3>Change password</h3><p>Use a strong password of at least 12 characters. Existing sessions are revoked after a successful change.</p></div></div><form className="settings-form" onSubmit={changePassword}><label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required /></label><label>New password<input type="password" autoComplete="new-password" minLength={12} value={newPassword} onChange={event => setNewPassword(event.target.value)} required /></label><label>Confirm new password<input type="password" autoComplete="new-password" minLength={12} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} required /></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button primary" disabled={saving}>{saving ? 'Saving…' : 'Change password'}</button></form></section>
      <section className="settings-card"><div className="settings-card-head"><div className="settings-icon"><ShieldCheck size={18} /></div><div><h3>Account and workspace</h3><p>These values are controlled by your authenticated account and server-side permissions.</p></div></div><dl className="settings-facts"><div><dt>Account</dt><dd>{user.name} · {user.username}</dd></div><div><dt>Role</dt><dd>{user.role === 'ADMIN' ? 'Administrator' : 'Sales executive'}</dd></div><div><dt>Division</dt><dd>{user.division.name}</dd></div><div><dt>Application</dt><dd>LeadAxis</dd></div><div><dt>Data region</dt><dd>Neon PostgreSQL · private API access</dd></div></dl>{user.role === 'ADMIN' && <button className="button secondary settings-template-button" onClick={() => setShowTemplates(!showTemplates)}>{showTemplates ? 'Hide message templates' : 'Manage message templates'}</button>}</section></div>
    {showTemplates && user.role === 'ADMIN' && <div className="settings-templates"><MessageTemplatesView notify={notify} /></div>}
  </section>
}
