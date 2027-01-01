import React, { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAdmin } from './AdminAuth'

export default function AdminLogin() {
  const { status, disabledMessage, login } = useAdmin()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (status === 'in') return <Navigate to="/admin" replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="adm-login-wrap">
      <form className="adm-card adm-login" onSubmit={onSubmit}>
        <h1>Admin Login</h1>
        <p className="adm-muted">Nrityasswara Kalangan Schl. of Daance</p>
        {status === 'disabled' && <p className="adm-alert error">{disabledMessage}</p>}
        <label htmlFor="pw">Password</label>
        <input id="pw" type="password" autoComplete="current-password" autoFocus required
          value={password} onChange={(e) => setPassword(e.target.value)} disabled={status === 'disabled'} />
        {error && <p className="adm-alert error" role="alert">{error}</p>}
        <button className="adm-btn primary" type="submit" disabled={busy || status === 'disabled'}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
