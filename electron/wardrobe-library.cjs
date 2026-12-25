// Disk-backed persistent Skin & Cape Library for Abyss Launcher PC.
// Stores uploaded PNGs in ~/.abysslauncher/wardrobe_library/{skins,capes}/ so
// config.json stays fast & small and previously uploaded skins/capes are NEVER lost.

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

function sanitizeType(type) {
  return type === 'cape' ? 'cape' : 'skin'
}

function getPaths(dataRoot, type) {
  const safeType = sanitizeType(type)
  const dir = path.join(dataRoot, 'wardrobe_library', safeType === 'cape' ? 'capes' : 'skins')
  const indexFile = path.join(dir, 'index.json')
  return { dir, indexFile, safeType }
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function readIndex(dataRoot, type) {
  const { dir, indexFile } = getPaths(dataRoot, type)
  ensureDir(dir)
  if (!fs.existsSync(indexFile)) return []
  try {
    const parsed = JSON.parse(fs.readFileSync(indexFile, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeIndex(dataRoot, type, list) {
  const { dir, indexFile } = getPaths(dataRoot, type)
  ensureDir(dir)
  const tmp = `${indexFile}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2))
  fs.renameSync(tmp, indexFile)
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex')
}

function detectMime(extOrDataUrl) {
  const s = String(extOrDataUrl || '').toLowerCase()
  if (s.includes('image/jpeg') || s.endsWith('.jpg') || s.endsWith('.jpeg')) return { ext: 'jpg', mime: 'image/jpeg' }
  if (s.includes('image/webp') || s.endsWith('.webp')) return { ext: 'webp', mime: 'image/webp' }
  return { ext: 'png', mime: 'image/png' }
}

function cleanLabel(rawName, fallback) {
  const base = path.basename(String(rawName || ''), path.extname(String(rawName || '')))
  const clean = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40)
  return clean || fallback
}

function parseDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null
  const idx = dataUrl.indexOf(',')
  if (idx === -1) return null
  const header = dataUrl.slice(0, idx)
  const buf = Buffer.from(dataUrl.slice(idx + 1), 'base64')
  if (!buf.length) return null
  const { ext, mime } = detectMime(header)
  return { buf, ext, mime }
}

function readItemWithDataUrl(dataRoot, type, item) {
  const { dir } = getPaths(dataRoot, type)
  const filePath = path.join(dir, item.fileName || `${item.id}.png`)
  if (!fs.existsSync(filePath)) return null
  try {
    const buf = fs.readFileSync(filePath)
    const { mime } = detectMime(filePath)
    return {
      ...item,
      size: buf.length,
      dataUrl: `data:${mime};base64,${buf.toString('base64')}`,
    }
  } catch {
    return null
  }
}

function saveBufferAsset(dataRoot, type, buf, { name, originalFileName = 'upload.png', ext = 'png', model = 'auto-detect' } = {}) {
  const { dir, safeType } = getPaths(dataRoot, type)
  ensureDir(dir)
  if (!Buffer.isBuffer(buf) || buf.length === 0) {
    throw new Error('Empty image file')
  }
  const hash = sha256Hex(buf)
  const index = readIndex(dataRoot, safeType)
  const now = new Date().toISOString()

  // Deduplicate by SHA-256: reuse existing item and bump lastUsedAt
  const existing = index.find((e) => e.hash === hash)
  if (existing && fs.existsSync(path.join(dir, existing.fileName))) {
    existing.lastUsedAt = now
    writeIndex(dataRoot, safeType, index)
    return { item: readItemWithDataUrl(dataRoot, safeType, existing), deduplicated: true }
  }

  const id = `${safeType}-${Date.now()}-${hash.slice(0, 6)}`
  const safeExt = ['png', 'jpg', 'webp'].includes(ext) ? ext : 'png'
  const fileName = `${id}.${safeExt}`
  fs.writeFileSync(path.join(dir, fileName), buf)

  const entry = {
    id,
    type: safeType,
    name: cleanLabel(name || originalFileName, safeType === 'cape' ? 'Uploaded Cape' : 'Uploaded Skin'),
    originalFileName: path.basename(originalFileName || fileName),
    fileName,
    hash,
    ...(safeType === 'skin' ? { model } : {}),
    createdAt: now,
    lastUsedAt: now,
  }
  index.unshift(entry)
  writeIndex(dataRoot, safeType, index)
  return { item: readItemWithDataUrl(dataRoot, safeType, entry), deduplicated: false }
}

function saveDataUrlAsset(dataRoot, type, dataUrl, opts = {}) {
  const parsed = parseDataUrl(dataUrl)
  if (!parsed) return null
  return saveBufferAsset(dataRoot, type, parsed.buf, {
    ...opts,
    ext: parsed.ext,
  })
}

function migrateLegacySettings(dataRoot, settings = {}) {
  let migratedSkinId = settings.activeSkinId || null
  let migratedCapeId = settings.activeCapeId || null
  let changed = false

  if (settings.customSkinData && !migratedSkinId) {
    const res = saveDataUrlAsset(dataRoot, 'skin', settings.customSkinData, {
      name: 'Previous Skin',
      model: settings.skinModel || 'auto-detect',
    })
    if (res?.item?.id) {
      migratedSkinId = res.item.id
      changed = true
    }
  }
  if (settings.customCapeData && !migratedCapeId) {
    const res = saveDataUrlAsset(dataRoot, 'cape', settings.customCapeData, {
      name: 'Previous Cape',
    })
    if (res?.item?.id) {
      migratedCapeId = res.item.id
      changed = true
    }
  }
  return { changed, activeSkinId: migratedSkinId, activeCapeId: migratedCapeId }
}

function listAssets(dataRoot, type) {
  const { safeType } = getPaths(dataRoot, type)
  const index = readIndex(dataRoot, safeType)
  const alive = []
  const withData = []
  let pruned = false

  for (const item of index) {
    const full = readItemWithDataUrl(dataRoot, safeType, item)
    if (full) {
      alive.push(item)
      withData.push(full)
    } else {
      pruned = true
    }
  }
  if (pruned) writeIndex(dataRoot, safeType, alive)

  withData.sort((a, b) => {
    const ta = new Date(a.lastUsedAt || a.createdAt || 0).getTime()
    const tb = new Date(b.lastUsedAt || b.createdAt || 0).getTime()
    return tb - ta
  })
  return withData
}

function touchAsset(dataRoot, type, id) {
  const { safeType } = getPaths(dataRoot, type)
  const index = readIndex(dataRoot, safeType)
  const hit = index.find((e) => e.id === id)
  if (!hit) return null
  hit.lastUsedAt = new Date().toISOString()
  writeIndex(dataRoot, safeType, index)
  return readItemWithDataUrl(dataRoot, safeType, hit)
}

function renameAsset(dataRoot, type, id, name) {
  const { safeType } = getPaths(dataRoot, type)
  const index = readIndex(dataRoot, safeType)
  const hit = index.find((e) => e.id === id)
  if (!hit) return false
  hit.name = cleanLabel(name, hit.name)
  writeIndex(dataRoot, safeType, index)
  return true
}

function updateAssetModel(dataRoot, id, model) {
  const allowed = ['auto-detect', 'default', 'slim']
  const safeModel = allowed.includes(model) ? model : 'auto-detect'
  const index = readIndex(dataRoot, 'skin')
  const hit = index.find((e) => e.id === id)
  if (!hit) return false
  hit.model = safeModel
  writeIndex(dataRoot, 'skin', index)
  return true
}

function deleteAsset(dataRoot, type, id) {
  const { dir, safeType } = getPaths(dataRoot, type)
  const index = readIndex(dataRoot, safeType)
  const hit = index.find((e) => e.id === id)
  if (!hit) return false
  const filePath = path.join(dir, hit.fileName)
  if (fs.existsSync(filePath)) {
    try { fs.unlinkSync(filePath) } catch {}
  }
  const next = index.filter((e) => e.id !== id)
  writeIndex(dataRoot, safeType, next)
  return true
}

module.exports = {
  saveBufferAsset,
  saveDataUrlAsset,
  migrateLegacySettings,
  listAssets,
  touchAsset,
  renameAsset,
  updateAssetModel,
  deleteAsset,
}
