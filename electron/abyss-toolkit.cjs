/*
 * Abyss Launcher PC — Toolkit: Crash Doctor, Auto-Tune GC, MurmurHash2, SHA-1 Updater, Dep Resolver & CurseForge
 * Created by Abhay (@Abhayni) — Inspired by millida/launcher (GPL-3.0)
 */

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const https = require('https')

const USER_AGENT = 'AbyssLauncherPC/1.3.0 (https://github.com/Abhayni/AbyssLauncher-PC)'
const MURMUR_M = 0x5bd1e995
const PASS_BUF = 256 * 1024

const GC_FLAGS = [
  '-XX:+UseG1GC',
  '-XX:+ParallelRefProcEnabled',
  '-XX:MaxGCPauseMillis=50',
  '-XX:+UnlockExperimentalVMOptions',
  '-XX:+DisableExplicitGC',
  '-XX:G1NewSizePercent=30',
  '-XX:G1MaxNewSizePercent=40',
  '-XX:G1HeapRegionSize=8M',
  '-XX:G1ReservePercent=20',
  '-XX:G1HeapWastePercent=5',
  '-XX:G1MixedGCCountTarget=4',
  '-XX:InitiatingHeapOccupancyPercent=15',
  '-XX:G1MixedGCLiveThresholdPercent=90',
  '-XX:G1RSetUpdatingPauseTimePercent=5',
  '-XX:SurvivorRatio=32',
  '-XX:+PerfDisableSharedMem',
  '-XX:MaxTenuringThreshold=1',
]

const HEAVY_MODS = [
  { title: 'Distant Horizons', keys: ['distanthorizons'], extraMb: 2048 },
  { title: 'GregTech', keys: ['gtceu', 'gregtech'], extraMb: 1024 },
  { title: 'Create', keys: ['create'], extraMb: 768 },
  { title: 'Mekanism', keys: ['mekanism'], extraMb: 512 },
  { title: 'Applied Energistics 2', keys: ['ae2', 'appliedenergistics2'], extraMb: 512 },
  { title: 'Twilight Forest', keys: ['twilightforest'], extraMb: 512 },
  { title: 'Alex\'s Mobs', keys: ['alexsmobs'], extraMb: 512 },
  { title: 'Terralith', keys: ['terralith'], extraMb: 512 },
  { title: 'Tectonic', keys: ['tectonic'], extraMb: 512 },
  { title: 'Biomes O\' Plenty', keys: ['biomesoplenty'], extraMb: 512 },
  { title: 'Iris', keys: ['iris'], extraMb: 512 },
  { title: 'Oculus', keys: ['oculus'], extraMb: 512 },
]

const LOADER_WORDS = new Set(['fabric', 'forge', 'neoforge', 'quilt', 'mc'])

const MOD_ALIAS_TO_SLUG = {
  'fabric-api': 'fabric-api',
  fabric: 'fabric-api',
  fabricapi: 'fabric-api',
  'cloth-config': 'cloth-config',
  'cloth-config2': 'cloth-config',
  yet_another_config_lib_v3: 'yacl',
  yacl: 'yacl',
  modmenu: 'modmenu',
  architectury: 'architectury-api',
  indigo: 'fabric-api',
  sodium: 'sodium',
  lithium: 'lithium',
  iris: 'iris',
}

function isSkippedByte(b) {
  return b === 9 || b === 10 || b === 13 || b === 32
}

/**
 * Exact CurseForge 32-bit MurmurHash2 (seed = 1) over whitespace-stripped bytes.
 */
function computeMurmur2Fingerprint(filePath) {
  const buf = Buffer.allocUnsafe(PASS_BUF)
  const fd = fs.openSync(filePath, 'r')
  try {
    let kept = 0
    while (true) {
      const n = fs.readSync(fd, buf, 0, PASS_BUF, null)
      if (n === 0) break
      for (let i = 0; i < n; i++) {
        if (!isSkippedByte(buf[i])) kept++
      }
    }

    let h = (1 ^ (kept >>> 0)) >>> 0
    const chunk = Buffer.allocUnsafe(4)
    let filled = 0
    let pos = 0
    while (true) {
      const n = fs.readSync(fd, buf, 0, PASS_BUF, pos)
      if (n === 0) break
      pos += n
      for (let i = 0; i < n; i++) {
        const b = buf[i]
        if (isSkippedByte(b)) continue
        chunk[filled++] = b
        if (filled === 4) {
          let k = chunk.readUInt32LE(0)
          k = Math.imul(k, MURMUR_M) >>> 0
          k = (k ^ (k >>> 24)) >>> 0
          k = Math.imul(k, MURMUR_M) >>> 0
          h = Math.imul(h, MURMUR_M) >>> 0
          h = (h ^ k) >>> 0
          filled = 0
        }
      }
    }
    if (filled > 0) {
      if (filled >= 3) h = (h ^ (chunk[2] << 16)) >>> 0
      if (filled >= 2) h = (h ^ (chunk[1] << 8)) >>> 0
      h = (h ^ chunk[0]) >>> 0
      h = Math.imul(h, MURMUR_M) >>> 0
    }
    h = (h ^ (h >>> 13)) >>> 0
    h = Math.imul(h, MURMUR_M) >>> 0
    h = (h ^ (h >>> 15)) >>> 0
    return h >>> 0
  } finally {
    fs.closeSync(fd)
  }
}

function computeSha1(filePath) {
  const hash = crypto.createHash('sha1')
  const buf = Buffer.allocUnsafe(PASS_BUF)
  const fd = fs.openSync(filePath, 'r')
  try {
    while (true) {
      const n = fs.readSync(fd, buf, 0, PASS_BUF, null)
      if (n === 0) break
      hash.update(buf.subarray(0, n))
    }
    return hash.digest('hex')
  } finally {
    fs.closeSync(fd)
  }
}

function javaMajorFor(mcVersion) {
  const parts = String(mcVersion || '').split(/[.\- ]/).slice(0, 3)
  const leadStr = (parts[0] || '').match(/^\d+/)?.[0]
  const lead = leadStr ? Number(leadStr) : 0
  const major = /^\d+$/.test(parts[0] || '') ? Number(parts[0]) : null
  const minor = /^\d+$/.test(parts[1] || '') ? Number(parts[1]) : 0
  const patch = /^\d+$/.test(parts[2] || '') ? Number(parts[2]) : 0
  if (major === null) return lead >= 26 ? 25 : 21
  if (major !== 1) return major >= 26 ? 25 : 21
  if (minor >= 21) return 21
  if (minor === 20 && patch >= 5) return 21
  if (minor >= 17) return 17
  return 8
}

function jarStem(fileName) {
  const base = fileName.toLowerCase().replace(/\.jar$/, '')
  let stem = ''
  for (const tok of base.split(/[-_+ ]/)) {
    const versioned = /^\d/.test(tok) || /^v\d/.test(tok) || /^mc\d/.test(tok)
    if (versioned || LOADER_WORDS.has(tok)) break
    stem += tok.replace(/[^a-z0-9]/g, '')
  }
  return stem
}

function computeAutoTuning(instanceDir, totalRamMb) {
  const modsDir = path.join(instanceDir, 'mods')
  const shadersDir = path.join(instanceDir, 'shaderpacks')
  const enabledJars = fs.existsSync(modsDir)
    ? fs.readdirSync(modsDir).filter((n) => n.toLowerCase().endsWith('.jar'))
    : []
  const hasShaders = fs.existsSync(shadersDir)
    ? fs.readdirSync(shadersDir).some((n) => {
        const low = n.toLowerCase()
        return !low.endsWith('.disabled') && (low.endsWith('.zip') || low.endsWith('.jar'))
      })
    : false

  const stems = enabledJars.map(jarStem)
  const heavyHits = HEAVY_MODS.filter((h) => h.keys.some((k) => stems.some((s) => s === k || s.includes(k))))
  const heavyExtra = Math.min(4096, heavyHits.reduce((acc, h) => acc + h.extraMb, 0))
  const modCount = enabledJars.length

  const baseHeap =
    modCount === 0 ? 2048 :
    modCount <= 20 ? 3072 :
    modCount <= 80 ? 4096 :
    modCount <= 150 ? 6144 :
    modCount <= 250 ? 8192 : 10240
  const shaderExtra = hasShaders ? 1024 : 0
  const wanted = baseHeap + shaderExtra + heavyExtra

  // Safe ceiling adapted from millida/tuning.rs
  const total = Math.max(4096, totalRamMb || 8192)
  const safeCeiling = Math.max(
    2048,
    Math.min(12288, Math.max(Math.min(Math.floor(total / 2), 4096), Math.floor((total * 3) / 8), total - 10240))
  )

  const rec = Math.round(Math.max(2048, Math.min(wanted, safeCeiling)) / 256) * 256
  const flags = [...GC_FLAGS]
  if (rec >= 4096) flags.push('-XX:ReservedCodeCacheSize=400M')

  const reasons = [
    `System RAM: ${total} MB (safe ceiling: ${safeCeiling} MB)`,
    `Enabled mods: ${modCount} → base ${baseHeap} MB`,
  ]
  if (hasShaders) reasons.push('Shader packs detected → +1024 MB')
  if (heavyHits.length > 0) reasons.push(`Heavy mods (${heavyHits.map((h) => h.title).join(', ')}) → +${heavyExtra} MB`)
  reasons.push(`G1GC tuned (MaxGCPauseMillis=50)${rec >= 4096 ? ' + ReservedCodeCacheSize=400M' : ''}`)

  return {
    ramMb: rec,
    totalRamMb: total,
    safeCeilingMb: safeCeiling,
    modCount,
    hasShaders,
    heavyMods: heavyHits.map((h) => h.title),
    flags,
    reasons,
  }
}

function fingerprintMods(instanceDir) {
  const modsDir = path.join(instanceDir, 'mods')
  if (!fs.existsSync(modsDir)) return []
  return fs.readdirSync(modsDir)
    .filter((f) => f.toLowerCase().endsWith('.jar'))
    .map((name) => {
      const full = path.join(modsDir, name)
      try {
        return {
          name,
          size: fs.statSync(full).size,
          sha1: computeSha1(full),
          murmur2: computeMurmur2Fingerprint(full),
        }
      } catch {
        return null
      }
    })
    .filter(Boolean)
}

function httpRequestJson(url, options = {}, bodyStr = null) {
  return new Promise((resolve, reject) => {
    const u = new URL(url)
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: options.method || 'GET',
        headers: {
          'User-Agent': USER_AGENT,
          ...(bodyStr ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bodyStr) } : {}),
          ...(options.headers || {}),
        },
        timeout: options.timeout || 12000,
      },
      (res) => {
        let raw = ''
        res.on('data', (c) => (raw += c))
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(raw))
            } catch (e) {
              reject(e)
            }
          } else {
            reject(new Error(`HTTP ${res.statusCode}`))
          }
        })
      }
    )
    req.on('error', reject)
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')) })
    if (bodyStr) req.write(bodyStr)
    req.end()
  })
}

async function checkModUpdates(instanceDir, mcVersion, loader = 'fabric') {
  const modsDir = path.join(instanceDir, 'mods')
  const scanned = fingerprintMods(instanceDir).filter((m) => !m.name.toLowerCase().startsWith('abyss-wardrobe-'))
  if (scanned.length === 0) return { scannedCount: 0, updates: [] }

  const byHash = new Map(scanned.map((m) => [m.sha1, m]))
  const body = JSON.stringify({
    hashes: Array.from(byHash.keys()),
    algorithm: 'sha1',
    loaders: [loader.toLowerCase()],
    game_versions: [mcVersion],
  })

  const data = await httpRequestJson('https://api.modrinth.com/v2/version_files/update', { method: 'POST' }, body)
  const updates = []
  for (const [oldHash, latest] of Object.entries(data || {})) {
    const local = byHash.get(oldHash)
    if (!local || !latest?.files?.length) continue
    const primary = latest.files.find((f) => f.primary) || latest.files[0]
    const newHash = primary?.hashes?.sha1 || ''
    if (!newHash || newHash.toLowerCase() === oldHash.toLowerCase()) continue
    updates.push({
      fileName: local.name,
      currentSha1: oldHash,
      newFilename: primary.filename,
      newVersion: latest.version_number || 'latest',
      url: primary.url,
      projectId: latest.project_id,
    })
  }
  return { scannedCount: scanned.length, updates, fingerprints: scanned }
}

async function resolveWithDependencies(slugOrId, mcVersion, loader, modsDir, downloadFn, visited = new Set(), depth = 0) {
  if (depth > 3) return []
  const key = String(slugOrId).toLowerCase()
  if (visited.has(key)) return []
  visited.add(key)
  fs.mkdirSync(modsDir, { recursive: true })

  const loadersParam = encodeURIComponent(JSON.stringify([loader]))
  const versParam = encodeURIComponent(JSON.stringify([mcVersion]))
  const versions = await httpRequestJson(
    `https://api.modrinth.com/v2/project/${encodeURIComponent(slugOrId)}/version?loaders=${loadersParam}&game_versions=${versParam}`
  )
  if (!versions?.length) return []
  const chosen = versions.find((v) => v.version_type === 'release') || versions[0]
  const primary = chosen.files.find((f) => f.primary) || chosen.files[0]
  if (!primary) return []

  const added = []
  const dest = path.join(modsDir, primary.filename)
  if (!fs.existsSync(dest) || fs.statSync(dest).size !== primary.size) {
    await downloadFn(primary.url, dest)
    added.push(primary.filename)
  }

  for (const dep of chosen.dependencies || []) {
    if (dep.dependency_type === 'required' && dep.project_id) {
      try {
        const sub = await resolveWithDependencies(dep.project_id, mcVersion, loader, modsDir, downloadFn, visited, depth + 1)
        added.push(...sub)
      } catch {}
    }
  }
  return added
}

function analyzeCrashLogs(instanceDir, mcVersion, totalRamMb) {
  const recommendedJava = javaMajorFor(mcVersion)
  const candidates = []
  const crashDir = path.join(instanceDir, 'crash-reports')
  if (fs.existsSync(crashDir)) {
    const newest = fs.readdirSync(crashDir)
      .filter((f) => f.endsWith('.txt'))
      .map((f) => ({ f, p: path.join(crashDir, f), m: fs.statSync(path.join(crashDir, f)).mtimeMs }))
      .sort((a, b) => b.m - a.m)[0]
    if (newest) candidates.push({ name: newest.f, path: newest.p })
  }
  const latestLog = path.join(instanceDir, 'logs', 'latest.log')
  if (fs.existsSync(latestLog)) candidates.push({ name: 'latest.log', path: latestLog })
  if (fs.existsSync(instanceDir)) {
    const hsErr = fs.readdirSync(instanceDir)
      .filter((f) => f.startsWith('hs_err_pid') && f.endsWith('.log'))
      .map((f) => ({ f, p: path.join(instanceDir, f), m: fs.statSync(path.join(instanceDir, f)).mtimeMs }))
      .sort((a, b) => b.m - a.m)[0]
    if (hsErr) candidates.push({ name: hsErr.f, path: hsErr.p })
  }

  if (candidates.length === 0) {
    return {
      kind: 'no_log',
      title: 'No crash logs found',
      cause: 'Instance looks clean! No crash-reports or latest.log errors yet.',
      logSource: null,
      recommendedJava,
      actions: [{ kind: 'auto-tune', label: 'Auto-Tune RAM & G1GC', hint: 'Apply optimal G1GC flags & RAM' }],
    }
  }

  const combined = candidates
    .map((c) => {
      try { return fs.readFileSync(c.path, 'utf8').slice(-60000) } catch { return '' }
    })
    .join('\n')

  const actions = []
  let kind = 'unknown'
  let title = 'No critical issue detected'
  let cause = `Scanned ${candidates[0].name}. Recommended Java for MC ${mcVersion}: Java ${recommendedJava}.`

  if (/Can only blur once per frame/i.test(combined)) {
    kind = 'blur_twice'
    title = 'Wardrobe Blur Crash (Fixed in v1.2.1)'
    cause = 'IllegalStateException: Can only blur once per frame in older Abyss Wardrobe.'
    actions.push({ kind: 'upgrade-wardrobe', label: 'Upgrade Wardrobe → v1.2.1', arg: mcVersion })
  }

  if (/Mod resolution failed|Incompatible mods found|Missing required dependencies/i.test(combined)) {
    const missing = new Set()
    const re = /Install\s+([a-z0-9_-]+)|requires\s+([a-z0-9_\-\s]+?)\s+(?:\(|any|version|\d)/gi
    let m
    while ((m = re.exec(combined)) !== null) {
      const raw = (m[1] || m[2] || '').trim().toLowerCase()
      const slug = MOD_ALIAS_TO_SLUG[raw] || MOD_ALIAS_TO_SLUG[raw.replace(/ /g, '-')]
      if (slug) missing.add(slug)
    }
    if (missing.size === 0 && /fabric-api/i.test(combined)) missing.add('fabric-api')
    if (missing.size > 0) {
      if (kind === 'unknown') {
        kind = 'missing_deps'
        title = 'Missing Mod Dependencies'
        cause = `Missing Fabric dependency: ${Array.from(missing).join(', ')}`
      }
      for (const slug of Array.from(missing).slice(0, 4)) {
        actions.push({ kind: 'install-dep', label: `Install ${slug}`, arg: slug })
      }
    }
  }

  if (/OutOfMemoryError|GC overhead limit exceeded/i.test(combined)) {
    const tuned = computeAutoTuning(instanceDir, totalRamMb)
    if (kind === 'unknown') {
      kind = 'oom'
      title = 'Out of Memory (RAM)'
      cause = `JVM exhausted memory. Recommended safe heap: ${tuned.ramMb} MB.`
    }
    actions.push({ kind: 'auto-tune', label: `Auto-Tune to ${tuned.ramMb} MB + G1GC`, arg: String(tuned.ramMb) })
  }

  if (/Initial heap size set to a larger value|Picked up _JAVA_OPTIONS|JAVA_TOOL_OPTIONS/i.test(combined)) {
    kind = 'java_options_override'
    title = 'Global _JAVA_OPTIONS Override Detected'
    cause = 'Windows environment variable _JAVA_OPTIONS (e.g. -Xmx512M) is overriding Minecraft RAM. Abyss Launcher v1.6+ automatically strips it on launch!'
    actions.push({ kind: 'auto-tune', label: 'Apply Optimal RAM & G1GC', hint: 'Uses clean heap without _JAVA_OPTIONS' })
  }

  const clsMatch = combined.match(/class file version (\d+)/i)
  if (clsMatch) {
    const needJava = Number(clsMatch[1]) - 44
    if (kind === 'unknown') {
      kind = 'java_version'
      title = `Wrong Java Version (Need Java ${needJava})`
      cause = `Compiled for class file version ${clsMatch[1]} (Java ${needJava}).`
    }
  }

  if (/MixinApplyError|Critical injection failure/i.test(combined)) {
    const modsDir = path.join(instanceDir, 'mods')
    const jars = fs.existsSync(modsDir) ? fs.readdirSync(modsDir).filter((f) => f.endsWith('.jar')) : []
    const re = /from mod ([a-z0-9_-]+)|([a-zA-Z0-9_\-+]+\.jar)/gi
    let m
    while ((m = re.exec(combined)) !== null) {
      const tok = (m[1] || m[2] || '').toLowerCase()
      const hit = jars.find((j) => j.toLowerCase() === tok || (tok.length > 3 && j.toLowerCase().includes(tok)))
      if (hit) {
        if (kind === 'unknown') {
          kind = 'mixin'
          title = 'Mixin Conflict Detected'
          cause = `Culprit mod JAR: ${hit}`
        }
        actions.push({ kind: 'disable-mod', label: `Disable ${hit}`, arg: hit })
        break
      }
    }
  }

  return { kind, title, cause, logSource: candidates[0].name, recommendedJava, actions }
}

async function searchCurseForge({ query = '', mcVersion = '', loader = 'fabric', apiKey = '' }) {
  if (!apiKey) {
    return { requiresKey: true, hits: [], message: 'Set optional CURSEFORGE_API_KEY env var or use Modrinth (zero-key).' }
  }
  const modLoaderType = loader === 'fabric' ? 4 : loader === 'forge' ? 1 : loader === 'neoforge' ? 6 : 0
  const params = new URLSearchParams({
    gameId: '432',
    classId: '6',
    searchFilter: query,
    pageSize: '18',
  })
  if (mcVersion) params.set('gameVersion', mcVersion)
  if (modLoaderType) params.set('modLoaderType', String(modLoaderType))
  const res = await httpRequestJson(
    `https://api.curseforge.com/v1/mods/search?${params.toString()}`,
    { headers: { 'x-api-key': apiKey } }
  )
  return {
    requiresKey: false,
    hits: (res.data || []).map((m) => ({
      project_id: `cf-${m.id}`,
      slug: m.slug,
      title: m.name,
      description: m.summary,
      icon_url: m.logo?.thumbnailUrl || '',
      source: 'curseforge',
      websiteUrl: m.links?.websiteUrl,
    })),
  }
}

module.exports = {
  GC_FLAGS,
  computeMurmur2Fingerprint,
  computeSha1,
  javaMajorFor,
  computeAutoTuning,
  fingerprintMods,
  checkModUpdates,
  resolveWithDependencies,
  analyzeCrashLogs,
  searchCurseForge,
}
