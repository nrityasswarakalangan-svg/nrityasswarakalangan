import React, { useState } from 'react'
import { useAdmin } from './AdminAuth'
import useAdminData from './useAdminData'

const empty = { title: '', until: '', label: '', description: '' }

export default function EventsAdmin() {
  const { call } = useAdmin()
  const { data, loading, error, reload } = useAdminData('/api/admin/events')
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  const reset = () => { setForm(empty); setEditingId(null) }

  const startEdit = (ev) => {
    setEditingId(ev.id)
    setForm({ title: ev.title || '', until: ev.until || '', label: ev.label || '', description: ev.description || '' })
    setMsg(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      if (editingId) await call(`/api/admin/events/${editingId}`, { method: 'PUT', body: form })
      else await call('/api/admin/events', { method: 'POST', body: form })
      setMsg({ type: 'success', text: editingId ? 'Event updated.' : 'Event added.' })
      reset()
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"?`)) return
    try {
      await call(`/api/admin/events/${ev.id}`, { method: 'DELETE' })
      if (editingId === ev.id) reset()
      setMsg({ type: 'success', text: 'Event deleted.' })
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <h1>Events</h1>

      <form className="adm-card adm-form" onSubmit={onSubmit}>
        <h2>{editingId ? 'Edit event' : 'Add an event'}</h2>
        <div className="adm-grid">
          <div>
            <label htmlFor="title">Title *</label>
            <input id="title" name="title" required maxLength={120} value={form.title} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="until">Date *</label>
            <input id="until" name="until" type="date" required value={form.until} onChange={onChange} />
            <small className="adm-muted">Shown as "Upcoming" until the end of this day, then moves to "Previous" automatically.</small>
          </div>
          <div>
            <label htmlFor="label">Date text (optional)</label>
            <input id="label" name="label" maxLength={40} placeholder="Leave empty, e.g. Jan 12, 2026" value={form.label} onChange={onChange} />
            <small className="adm-muted">Use this only to show something different, like "2026" or "Every Sunday".</small>
          </div>
        </div>
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={3} maxLength={500} value={form.description} onChange={onChange} />
        <div className="adm-actions">
          <button className="adm-btn primary" type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Add event'}</button>
          {editingId && <button className="adm-btn" type="button" onClick={reset}>Cancel</button>}
        </div>
        {msg && <p className={`adm-alert ${msg.type}`} role="status">{msg.text}</p>}
      </form>

      {loading && !data && <p className="adm-loading">Loading…</p>}
      {error && <p className="adm-alert error">{error}</p>}
      {data && (
        <div className="adm-card adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Status</th><th>Title</th><th>Date</th><th>Description</th><th></th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={5} className="adm-muted">No events yet.</td></tr>}
              {data.map((ev) => (
                <tr key={ev.id}>
                  <td><span className={`adm-badge ${ev.isUpcoming ? 'green' : 'grey'}`}>{ev.isUpcoming ? 'Upcoming' : 'Previous'}</span></td>
                  <td><strong>{ev.title}</strong></td>
                  <td>{ev.label}<br /><small className="adm-muted">{ev.until}</small></td>
                  <td className="adm-wrap">{ev.description}</td>
                  <td className="adm-row-actions">
                    <button className="adm-btn small" type="button" onClick={() => startEdit(ev)}>Edit</button>
                    <button className="adm-btn small danger" type="button" onClick={() => remove(ev)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
