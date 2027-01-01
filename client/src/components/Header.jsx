import React, { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSiteMedia } from '../context/SiteMedia'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/classes', label: 'Classes' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/events', label: 'Events' },
  { to: '/contact', label: 'Contact' }
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { logo } = useSiteMedia()

  // Close the mobile menu whenever the page changes
  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link className="brand" to="/">
          <span
            className="brand-icon"
            aria-hidden="true"
            style={{ backgroundImage: `url(${logo || "/assets/images/logo/NRITYASSWARA_KALANGAN_logo.png"})` }}></span>
          <span className="brand-text">
            <span className="brand-title">Nrityasswara Kalangan</span>
            {/*<span className="brand-sub">Schl. of Daance</span>*/}
          </span>
        </Link>
        <nav id="primary-nav" className={`site-nav${open ? ' open' : ''}`} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button
            id="navToggle"
            className="icon-btn"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  )
}
