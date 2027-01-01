import React, { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAdmin } from './AdminAuth'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/classes', label: 'Classes' },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/gallery', label: 'Gallery' },
  { to: '/admin/contacts', label: 'Enquiries' }
]

export default function AdminLayout() {
  const { logout } = useAdmin()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <div className="adm">
      <aside className={`adm-side${open ? ' open' : ''}`}>
        <div className="adm-brand">
          <strong>Nrityasswara</strong>
          <span>Admin Panel</span>
        </div>
        <button className="adm-burger" type="button" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
          {open ? '✕' : '☰'}
        </button>
        <nav className="adm-nav" aria-label="Admin">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
          <a href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
          <button type="button" className="adm-logout" onClick={logout}>Log out</button>
        </nav>
      </aside>
      <main className="adm-main">
        <Outlet />
      </main>
    </div>
  )
}
