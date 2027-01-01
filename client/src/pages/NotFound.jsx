import React from 'react'
import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <section className="section container" style={{ textAlign: 'center' }}>
      <h1 className="mainHeadline">Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link className="btn btn-gold" to="/">Back to Home</Link>
    </section>
  )
}
