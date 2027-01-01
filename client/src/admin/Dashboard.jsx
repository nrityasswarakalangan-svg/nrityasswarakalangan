import React from 'react'
import { Link } from 'react-router-dom'
import useAdminData from './useAdminData'

export default function Dashboard() {
  const { data: s, loading, error } = useAdminData('/api/admin/stats')

  const cards = s && [
    { to: '/admin/classes', title: 'Classes', big: s.classes, note: 'Add, edit or remove batches' },
    { to: '/admin/events', title: 'Events', big: s.upcomingEvents, note: `upcoming · ${s.events} in total` },
    { to: '/admin/gallery', title: 'Gallery', big: s.photos, note: 'Upload or remove photos' },
    { to: '/admin/contacts', title: 'Enquiries', big: s.unreadEnquiries, note: `unread · ${s.enquiries} in total`, hot: s.unreadEnquiries > 0 }
  ]

  return (
    <>
      <h1>Dashboard</h1>
      {loading && !s && <p className="adm-loading">Loading…</p>}
      {error && <p className="adm-alert error">{error}</p>}
      {s && !s.emailConfigured && (
        <p className="adm-alert warn">
          Email notifications are <strong>off</strong>. New enquiries are saved here, but no email is sent until you set
          SMTP_HOST, SMTP_USER and SMTP_PASS in <code>server/.env</code> and restart the server.
        </p>
      )}
      {cards && (
        <div className="adm-cards">
          {cards.map((c) => (
            <Link key={c.to} to={c.to} className={`adm-card adm-stat${c.hot ? ' hot' : ''}`}>
              <h2>{c.title}</h2>
              <div className="adm-big">{c.big}</div>
              <p>{c.note}</p>
              <span className="adm-open">Open →</span>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
