import { useEffect, useState } from 'react'
import { api } from '../api'

const cache = new Map()      // path -> data
const inflight = new Map()   // path -> promise

function load(path) {
  if (cache.has(path)) return Promise.resolve(cache.get(path))
  if (!inflight.has(path)) {
    const p = api(path)
      .then((data) => { cache.set(path, data); return data })
      .finally(() => inflight.delete(path))
    inflight.set(path, p)
  }
  return inflight.get(path)
}

export default function useApi(path) {
  const [state, setState] = useState(() =>
    cache.has(path)
      ? { data: cache.get(path), loading: false, error: '' }
      : { data: null, loading: true, error: '' }
  )

  useEffect(() => {
    let active = true
    if (!cache.has(path)) setState({ data: null, loading: true, error: '' })
    load(path)
      .then((data) => active && setState({ data, loading: false, error: '' }))
      .catch((err) => active && setState({ data: null, loading: false, error: err.message }))
    return () => { active = false }
  }, [path])

  return state
}