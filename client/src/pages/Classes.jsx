import React from 'react'
import { Link } from 'react-router-dom'
import useApi from '../hooks/useApi'
import usePageTitle from '../hooks/usePageTitle'
import { Loading, ErrorMessage } from '../components/Status'

export default function Classes() {
  usePageTitle('Classes')
  const { data, loading, error } = useApi('/api/classes')

  // accept [...] or { classes: [...] }
  const list = Array.isArray(data) ? data : data?.classes || []

  // group by dance (falls back to one group if there is no "dance" field)
  const groups = list.reduce((acc, c) => {
    const key = c.dance || 'Classes'
    ;(acc[key] = acc[key] || []).push(c)
    return acc
  }, {})

  return (
    <section className="section container">
      <h1 className="mainHeadline">Classes</h1>
      <p>Structured batches for beginners to advanced students.</p>

      {loading && <Loading />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && list.length === 0 && (
        <p className="muted">No classes found.</p>
      )}

      {Object.entries(groups).map(([dance, items]) => (
        <div key={dance} className="fade-up">
          {Object.keys(groups).length > 1 && <h2>{dance}</h2>}
          <div className="class-grid">
            {items.map((c, i) => (
              <article className="class-card" key={c.id ?? i}>
                <h2>{c.title}</h2>
                <table className="class-details">
                  <tbody>
                    {c.timing && <tr><td>Timing:</td><td>{c.timing || ''}</td></tr>}
                    {c.level && <tr><td>Level:</td><td>{c.level || ''}</td></tr>}
                    {c.age && <tr><td>Age:</td><td>{c.age || ''}</td></tr>}
                  </tbody>
                </table>
                <Link className="btn btn-gold" to={`/contact?class=${encodeURIComponent(c.title)}`}>Enroll</Link>
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}