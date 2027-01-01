import React, { useRef, useState } from 'react'
import { useAdmin } from './AdminAuth'
import useAdminData from './useAdminData'
import { PRESETS, compressImage, formatBytes } from '../utils/compressImage'

const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MB = 1024 * 1024
const SERVER_MAX_MB = 10      // the server refuses files bigger than this
const ORIGINAL_MAX_MB = 40    // biggest original we accept when compression is ON

export default function GalleryAdmin() {
  const { call } = useAdmin()
  const { data, loading, error, reload } = useAdminData('/api/admin/gallery')
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [results, setResults] = useState([]) // [{ name, ok, text }]
  const [msg, setMsg] = useState(null)
  const [compress, setCompress] = useState(true)
  const [preset, setPreset] = useState('balanced')

  const onPick = async (e) => {
    const picked = Array.from(e.target.files || [])
    e.target.value = '' // allow picking the same file again later
    if (!picked.length) return
    setBusy(true)
    setMsg(null)
    setResults([])
    const out = []

    for (let i = 0; i < picked.length; i++) {
      const file = picked[i]
      setProgress(`Photo ${i + 1} of ${picked.length}: ${file.name}`)

      if (!OK_TYPES.includes(file.type)) {
        out.push({ name: file.name, ok: false, text: 'Only JPG, PNG, WEBP or GIF.' })
        continue
      }

      let toSend = file
      let sizeText = formatBytes(file.size)

      if (compress) {
        if (file.size > ORIGINAL_MAX_MB * MB) {
          out.push({ name: file.name, ok: false, text: `Larger than ${ORIGINAL_MAX_MB} MB.` })
          continue
        }
        const r = await compressImage(file, preset)
        toSend = r.file
        sizeText = r.changed
          ? `${formatBytes(file.size)} → ${formatBytes(r.file.size)}`
          : `${formatBytes(file.size)}, already small`
      } else if (file.size > SERVER_MAX_MB * MB) {
        out.push({ name: file.name, ok: false, text: `Larger than ${SERVER_MAX_MB} MB. Turn on compression.` })
        continue
      }

      if (toSend.size > SERVER_MAX_MB * MB) {
        out.push({ name: file.name, ok: false, text: `Still larger than ${SERVER_MAX_MB} MB. Choose "Smallest files".` })
        continue
      }

      try {
        setProgress(`Uploading ${i + 1} of ${picked.length}: ${file.name}`)
        await call(`/api/admin/gallery?name=${encodeURIComponent(toSend.name)}`, { method: 'POST', body: toSend })
        out.push({ name: file.name, ok: true, text: `Uploaded (${sizeText})` })
      } catch (err) {
        out.push({ name: file.name, ok: false, text: err.message })
      }
    }

    setResults(out)
    setProgress('')
    setBusy(false)
    reload()
  }

  const remove = async (img) => {
    if (!window.confirm(`Delete "${img.name}" from the gallery?`)) return
    try {
      await call(`/api/admin/gallery/${encodeURIComponent(img.name)}`, { method: 'DELETE' })
      setMsg({ type: 'success', text: 'Photo deleted.' })
      reload()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <h1>Gallery</h1>

      <div className="adm-card adm-form">
        <h2>Upload photos</h2>
        <p className="adm-muted">
          JPG, PNG, WEBP or GIF. You can select several at once. Photos appear on the website in file-name order
          (1.jpg, 2.jpg, 10.jpg…).
        </p>

        <div className="adm-options">
          <label className="adm-check">
            <input type="checkbox" checked={compress} disabled={busy} onChange={(e) => setCompress(e.target.checked)} />
            Compress photos before uploading
          </label>
          {compress && (
            <select value={preset} disabled={busy} onChange={(e) => setPreset(e.target.value)} aria-label="Compression level">
              {Object.entries(PRESETS).map(([key, p]) => (
                <option key={key} value={key}>{p.label}</option>
              ))}
            </select>
          )}
        </div>
        <small className="adm-muted">
          {compress
            ? 'Photos are resized (longest side ' + PRESETS[preset].maxSide + ' px) and saved as JPG on your computer, then uploaded. Transparent PNG areas become white. GIFs are not changed.'
            : `Compression is off: files are uploaded exactly as they are (maximum ${SERVER_MAX_MB} MB each).`}
        </small>

        <input ref={inputRef} type="file" accept={OK_TYPES.join(',')} multiple hidden onChange={onPick} />
        <div className="adm-actions">
          <button className="adm-btn primary" type="button" disabled={busy} onClick={() => inputRef.current.click()}>
            {busy ? 'Working…' : 'Choose photos'}
          </button>
          {busy && progress && <span className="adm-muted" role="status">{progress}</span>}
        </div>

        {results.length > 0 && (
          <ul className="adm-results">
            {results.map((r, i) => (
              <li key={i} className={r.ok ? 'ok' : 'bad'}>{r.ok ? '✓' : '✕'} {r.name}: {r.text}</li>
            ))}
          </ul>
        )}
        {msg && <p className={`adm-alert ${msg.type}`} role="status">{msg.text}</p>}
      </div>

      {loading && !data && <p className="adm-loading">Loading…</p>}
      {error && <p className="adm-alert error">{error}</p>}
      {data && data.length === 0 && <p className="adm-muted">No photos yet.</p>}
      {data && data.length > 0 && (
        <div className="adm-photos">
          {data.map((img) => (
            <figure key={img.name} className="adm-photo">
              <img src={img.url} alt={img.name} loading="lazy" />
              <figcaption>
                <span title={img.name}>{img.name}</span>
                <button className="adm-btn small danger" type="button" onClick={() => remove(img)}>Delete</button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  )
}