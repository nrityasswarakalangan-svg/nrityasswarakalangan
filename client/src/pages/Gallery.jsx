import React, { useCallback, useEffect, useState } from 'react'
import useApi from '../hooks/useApi'
import usePageTitle from '../hooks/usePageTitle'
import { Loading, ErrorMessage } from '../components/Status'

export default function Gallery() {
  usePageTitle('Gallery')
  const { data, loading, error } = useApi('/api/gallery')
  const images = data || []
  const count = images.length

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count])

  useEffect(() => {
    if (count < 2 || paused) return undefined
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 4000)
    return () => clearInterval(t)
  }, [count, paused])

  return (
    <section className="section container">
      <h1 className="mainHeadline">Gallery</h1>
      {loading && <Loading />}
      {error && <ErrorMessage message={error} />}
      {data && count === 0 && <p className="muted">Photos coming soon.</p>}

      {count > 0 && (
        <div
          className="slider crossfade"
          role="region"
          aria-label="Performance Photos"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="slides">
            {images.map((img, i) => (
              <figure key={img.id} className={i === index ? 'active' : ''} aria-hidden={i !== index}>
                <img src={img.url} alt={`Performance photo ${i + 1} of ${count}`} loading={i === 0 ? 'eager' : 'lazy'} />
              </figure>
            ))}
            {count > 1 && (
              <>
                <button type="button" className="slide-arrow prev" aria-label="Previous photo" onClick={() => go(index - 1)}>‹</button>
                <button type="button" className="slide-arrow next" aria-label="Next photo" onClick={() => go(index + 1)}>›</button>
              </>
            )}
          </div>
          {count > 1 && (
            <div className="dots" aria-label="Slide indicators">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  className={i === index ? 'active' : ''}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
