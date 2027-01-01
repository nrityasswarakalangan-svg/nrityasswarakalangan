import React from 'react'
import useApi from '../hooks/useApi'
import usePageTitle from '../hooks/usePageTitle'
import { Loading, ErrorMessage } from '../components/Status'

function EventList({ title, items }) {
  return (
    <section className="event-section fade-up">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="muted">Nothing here right now. Please check back soon.</p>
      ) : (
        <div className="event-grid">
          {items.map((e) => (
            <article className="event-card" key={e.id}>
              <h3>{e.title} <small>— {e.label}</small></h3>
              <p>{e.description}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default function Events() {
  usePageTitle('Events')
  const { data, loading, error } = useApi('/api/events')

  return (
    <section className="section container">
      <h1 className="mainHeadline">Events</h1>
      {loading && <Loading />}
      {error && <ErrorMessage message={error} />}
      {data && (
        <>
          <EventList title="Upcoming Events" items={data.upcoming} />
          <EventList title="Previous Events" items={data.previous} />
        </>
      )}
    </section>
  )
}
