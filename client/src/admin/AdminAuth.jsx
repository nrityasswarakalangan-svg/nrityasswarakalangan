import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api'

const AdminContext = createContext(null)
export const useAdmin = () => useContext(AdminContext)

export function AdminAuthProvider({ children }) {
  // status: 'loading' | 'in' | 'out' | 'disabled'
  const [status, setStatus] = useState('loading')
  const [disabledMessage, setDisabledMessage] = useState('')

  useEffect(() => {
    api('/api/admin/me')
      .then(() => setStatus('in'))
      .catch((err) => {
        if (err.status === 503) {
          setDisabledMessage(err.message)
          setStatus('disabled')
        } else {
          setStatus('out')
        }
      })
  }, [])

  const login = useCallback(async (password) => {
    await api('/api/admin/login', { method: 'POST', body: { password } })
    setStatus('in')
  }, [])

  const logout = useCallback(async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {})
    setStatus('out')
  }, [])

  // Use this for every admin request: if the session expired (401) we go back to the login page.
  const call = useCallback(async (path, options) => {
    try {
      return await api(path, options)
    } catch (err) {
      if (err.status === 401) setStatus('out')
      throw err
    }
  }, [])

  return (
    <AdminContext.Provider value={{ status, disabledMessage, login, logout, call }}>
      {children}
    </AdminContext.Provider>
  )
}

export function RequireAdmin({ children }) {
  const { status } = useAdmin()
  if (status === 'loading') return <p className="adm-loading">Loading…</p>
  if (status !== 'in') return <Navigate to="/admin/login" replace />
  return children
}
