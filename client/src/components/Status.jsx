import React from 'react'

export function Loading({ text = 'Loading…' }) {
  return <p className="muted" role="status">{text}</p>
}

export function ErrorMessage({ message }) {
  return <p className="form-status error" role="alert">{message}</p>
}
