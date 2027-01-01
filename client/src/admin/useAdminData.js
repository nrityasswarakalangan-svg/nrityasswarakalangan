import { useCallback, useEffect, useState } from 'react'
import { useAdmin } from './AdminAuth'

// const { data, loading, error, reload } = useAdminData('/api/admin/classes')
export default function useAdminData(path) {
  const { call } = useAdmin()
  const [state, setState] = useState({ data: null, loading: true, error: '' })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    setState((s) => ({ ...s, loading: true, error: '' }))
    call(path)
      .then((data) => active && setState({ data, loading: false, error: '' }))
      .catch((err) => active && setState((s) => ({ data: s.data, loading: false, error: err.message })))
    return () => { active = false }
  }, [path, call, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { ...state, reload }
}
