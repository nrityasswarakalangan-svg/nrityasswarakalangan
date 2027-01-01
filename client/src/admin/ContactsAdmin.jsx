import React, { useMemo, useState } from 'react'
import { useAdmin } from './AdminAuth'
import useAdminData from './useAdminData'

const mailLabel = { sent: ['Emailed', 'green'], failed: ['Email failed', 'red'], 'not-configured': ['Email off', 'grey'], pending: ['Sending…', 'grey'] }
const fmt = (iso) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export default function ContactsAdmin() {
  const { call } = useAdmin()
  const { data, loading, error, reload } = useAdminData('/api/admin/contacts')
  const [openId, setOpenId] = useState(null)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [msg, setMsg] = useState(null)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (data || []).filter((c) =>
      (!unreadOnly || !c.read) &&
      (!q || [c.name, c.email, c.phone, c.message].some((v) => (v || '').toLowerCase().includes(q)))
    )
  }, [data, unreadOnly, search])

  const setRead = async (c, read) => {
    try {
      await call(`/api/admin/contacts/${c.id}`, { method: 'PATCH', body: { read } })
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  const toggleOpen = (c) => {
    const next = openId === c.id ? null : c.id
    setOpenId(next)
    if (next && !c.read) setRead(c, true) // opening an enquiry marks it as read
  }

  const remove = async (c) => {
    if (!window.confirm(`Delete the enquiry from ${c.name}?`)) return
    try {
      await call(`/api/admin/contacts/${c.id}`, { method: 'DELETE' })
      setMsg({ type: 'success', text: 'Enquiry deleted.' })
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <h1>Enquiries</h1>
      <div className="adm-toolbar">
        <input type="search" placeholder="Search name, email, phone, message…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="adm-check"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> Unread only</label>
        <button className="adm-btn" type="button" onClick={reload}>Refresh</button>
      </div>
      {msg && <p className={`adm-alert ${msg.type}`} role="status">{msg.text}</p>}
      {loading && !data && <p className="adm-loading">Loading…</p>}
      {error && <p className="adm-alert error">{error}</p>}

      {data && (
        <div className="adm-card adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Received</th><th>Name</th><th>Email</th><th>Phone</th><th>Message</th><th>Email sent</th><th></th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={7} className="adm-muted">{data.length === 0 ? 'No enquiries yet.' : 'No matching enquiries.'}</td></tr>}
              {rows.map((c) => {
                const [label, color] = mailLabel[c.emailStatus] || mailLabel.pending
                const open = openId === c.id
                return (
                  <React.Fragment key={c.id}>
                    <tr className={`${c.read ? '' : 'adm-unread'} adm-click`} onClick={() => toggleOpen(c)}>
                      <td>{fmt(c.receivedAt)}</td>
                      <td><strong>{c.name}</strong>{!c.read && <span className="adm-badge blue">New</span>}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '–'}</td>
                      <td className="adm-wrap">{open ? '' : (c.message.length > 70 ? c.message.slice(0, 70) + '…' : c.message)}</td>
                      <td><span className={`adm-badge ${color}`}>{label}</span></td>
                      <td className="adm-row-actions" onClick={(e) => e.stopPropagation()}>
                        <button className="adm-btn small" type="button" onClick={() => setRead(c, !c.read)}>{c.read ? 'Mark unread' : 'Mark read'}</button>
                        <button className="adm-btn small danger" type="button" onClick={() => remove(c)}>Delete</button>
                      </td>
                    </tr>
                    {open && (
                      <tr className="adm-detail">
                        <td colSpan={7}>
                          <p className="adm-message">{c.message}</p>
                          <div className="adm-actions">
                            <a className="adm-btn primary" href={`mailto:${c.email}?subject=${encodeURIComponent('Re: your enquiry – Nrityasswara Kalangan')}`}>Reply by email</a>
                            {c.phone && <a className="adm-btn" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>Call {c.phone}</a>}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
