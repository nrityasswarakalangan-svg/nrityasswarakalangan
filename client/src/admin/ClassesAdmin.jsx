import React, { useState } from 'react'
import { useAdmin } from './AdminAuth'
import useAdminData from './useAdminData'

const empty = { dance: 'Bharatanatyam', title: '', level: '', timing: '', age: '' }

export default function ClassesAdmin() {
  const { call } = useAdmin()
  const { data, loading, error, reload } = useAdminData('/api/admin/classes')
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [msg, setMsg] = useState(null) // { type, text }
  const [busy, setBusy] = useState(false)

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  const reset = () => { setForm(empty); setEditingId(null) }

  const startEdit = (c) => {
    setEditingId(c.id)
    setForm({ dance: c.dance || '', title: c.title || '', level: c.level || '', timing: c.timing || '', age: c.age || '' })
    setMsg(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      if (editingId) await call(`/api/admin/classes/${editingId}`, { method: 'PUT', body: form })
      else await call('/api/admin/classes', { method: 'POST', body: form })
      setMsg({ type: 'success', text: editingId ? 'Class updated.' : 'Class added.' })
      reset()
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.title}"?`)) return
    try {
      await call(`/api/admin/classes/${c.id}`, { method: 'DELETE' })
      if (editingId === c.id) reset()
      setMsg({ type: 'success', text: 'Class deleted.' })
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <h1>Classes</h1>

      <form className="adm-card adm-form" onSubmit={onSubmit}>
        <h2>{editingId ? 'Edit class' : 'Add a class'}</h2>
        <div className="adm-grid">
          <div>
            <label htmlFor="dance">Dance form</label>
            <input id="dance" name="dance" list="dances" value={form.dance} onChange={onChange} maxLength={40} />
            <datalist id="dances"><option value="Bharatanatyam" /><option value="Bharatanatyam" /></datalist>
          </div>
          <div>
            <label htmlFor="title">Title *</label>
            <input id="title" name="title" required maxLength={100} placeholder="Bharatanatyam – Beginners" value={form.title} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="timing">Timing</label>
            <input id="timing" name="timing" maxLength={100} placeholder="Sat–Sun, 9:00–10:30 AM" value={form.timing} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="level">Level</label>
            <input id="level" name="level" maxLength={40} placeholder="Beginner / Advanced" value={form.level} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="age">Age</label>
            <input id="age" name="age" maxLength={20} placeholder="5+" value={form.age} onChange={onChange} />
          </div>
        </div>
        <div className="adm-actions">
          <button className="adm-btn primary" type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Add class'}</button>
          {editingId && <button className="adm-btn" type="button" onClick={reset}>Cancel</button>}
        </div>
        {msg && <p className={`adm-alert ${msg.type}`} role="status">{msg.text}</p>}
      </form>

      {loading && !data && <p className="adm-loading">Loading…</p>}
      {error && <p className="adm-alert error">{error}</p>}
      {data && (
        <div className="adm-card adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Dance</th><th>Title</th><th>Timing</th><th>Level</th><th>Age</th><th></th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={6} className="adm-muted">No classes yet.</td></tr>}
              {data.map((c) => (
                <tr key={c.id}>
                  <td>{c.dance}</td><td><strong>{c.title}</strong></td><td>{c.timing}</td><td>{c.level}</td><td>{c.age}</td>
                  <td className="adm-row-actions">
                    <button className="adm-btn small" type="button" onClick={() => startEdit(c)}>Edit</button>
                    <button className="adm-btn small danger" type="button" onClick={() => remove(c)}>Delete</button>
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
