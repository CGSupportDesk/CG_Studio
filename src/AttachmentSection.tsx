'use client'

import { ChangeEvent, useCallback, useEffect, useState } from 'react'
import { Download, FileText, Paperclip, Trash2 } from 'lucide-react'

type Attachment = { id: string; fileName: string; contentType: string; size: number; createdAt: string }

export default function AttachmentSection({ leadId, notify }: { leadId: string; notify: (message: string) => void }) {
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const load = useCallback(async () => {
    const response = await fetch(`/api/leads/${leadId}/attachments`); const payload = await response.json().catch(() => ({}))
    if (!response.ok) setError(payload.error ?? 'Unable to load attachments'); else { setError(''); setAttachments(payload.attachments ?? []) }
  }, [leadId])
  useEffect(() => { void Promise.resolve().then(load) }, [load])
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setUploading(true); setError('')
    const form = new FormData(); form.set('file', file)
    const response = await fetch(`/api/leads/${leadId}/attachments`, { method: 'POST', body: form }); const payload = await response.json().catch(() => ({})); setUploading(false)
    if (!response.ok) { setError(payload.error ?? 'Unable to upload attachment'); return }
    notify('Attachment uploaded privately'); await load()
  }
  async function remove(attachment: Attachment) {
    const response = await fetch(`/api/attachments/${attachment.id}`, { method: 'DELETE' }); const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setError(payload.error ?? 'Unable to remove attachment'); return }; notify('Attachment removed'); await load()
  }
  return <section className="attachment-section"><div className="panel-header"><div><h3>Private attachments</h3><p>Only permitted users can download these files.</p></div><label className="button secondary attachment-upload"><Paperclip size={16} />{uploading ? 'Uploading…' : 'Add file'}<input hidden type="file" accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" onChange={upload} disabled={uploading} /></label></div>{error && <div className="form-error" role="alert">{error}</div>}{attachments.length === 0 ? <div className="empty">No attachments uploaded.</div> : <div className="attachment-list">{attachments.map(attachment => <div className="attachment-row" key={attachment.id}><FileText size={17} /><div><strong>{attachment.fileName}</strong><small>{formatBytes(attachment.size)} · {new Date(attachment.createdAt).toLocaleDateString('en-IN')}</small></div><a className="icon-btn" href={`/api/attachments/${attachment.id}`} aria-label={`Download ${attachment.fileName}`} title="Download"><Download size={15} /></a><button className="icon-btn" onClick={() => void remove(attachment)} aria-label={`Remove ${attachment.fileName}`} title="Remove"><Trash2 size={15} /></button></div>)}</div>}</section>
}

function formatBytes(value: number) { if (value < 1024) return `${value} B`; if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`; return `${(value / (1024 * 1024)).toFixed(1)} MB` }
