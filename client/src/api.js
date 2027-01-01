// One place for every request to the server.
// Always use relative URLs (/api/...): Vite proxies them in dev, Express serves them in production.
// - plain object body  -> sent as JSON
// - File/Blob body     -> sent as the raw file (used for gallery uploads)
export async function api(path, { method = 'GET', body, signal } = {}) {
  const options = { method, signal, headers: {} }
  if (body !== undefined) {
    if (typeof Blob !== 'undefined' && body instanceof Blob) {
      options.headers['Content-Type'] = body.type || 'application/octet-stream'
      options.body = body
    } else {
      options.headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(body)
    }
  }

  let res
  try {
    res = await fetch(path, options)
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('Could not reach the server. Please check your connection and try again.')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}
