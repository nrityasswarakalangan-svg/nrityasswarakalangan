// Shrinks a photo in the browser BEFORE it is uploaded:
//   1. makes it smaller (the longest side is limited, e.g. 1920 px)
//   2. saves it as a JPEG with a good quality setting
// A 5 MB phone photo usually becomes 200-500 KB, so it uploads fast and the gallery loads fast.

export const PRESETS = {
  balanced: { label: 'Balanced (recommended)', maxSide: 1920, quality: 0.82 },
  high: { label: 'High quality (bigger files)', maxSide: 2560, quality: 0.9 },
  small: { label: 'Smallest files', maxSide: 1280, quality: 0.72 }
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Keeps the proportions; photos that are already small are not enlarged.
export function fitSize(width, height, maxSide) {
  const longest = Math.max(width, height)
  if (longest <= maxSide) return { width, height }
  const scale = maxSide / longest
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

// Reads the file into something we can draw on a canvas. Phone photos are turned the right way up automatically.
async function loadImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() }
    } catch (e) {
      // fall through to the <img> method below
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} }
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Returns { file, changed, width?, height? }. It never throws: if anything goes wrong, the original file is returned.
export async function compressImage(file, presetKey = 'balanced') {
  const preset = PRESETS[presetKey] || PRESETS.balanced
  const unchanged = { file, changed: false }

  // GIFs may be animated and would lose the animation, so they are uploaded as they are
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return unchanged

  let img
  try {
    img = await loadImage(file)
  } catch (e) {
    return unchanged
  }

  try {
    const { width, height } = fitSize(img.width, img.height, preset.maxSide)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff' // JPEG has no transparency: see-through areas become white
    ctx.fillRect(0, 0, width, height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img.source, 0, 0, width, height)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', preset.quality))
    if (!blob || blob.size >= file.size) return unchanged // not smaller, so keep the original

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo'
    const out = new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() })
    return { file: out, changed: true, width, height }
  } catch (e) {
    return unchanged
  } finally {
    img.close()
  }
}