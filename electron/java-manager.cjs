/*
 * Abyss Launcher PC — Java Auto-Detection, Adoptium Installer, Mojang JAR Fetcher & JVM Sanitizer
 * Fixes Fabric custom.jar launch crash, missing Java ENOENT, wrong Java major, and duplicate heap flags.
 * Inspired by millida/launcher (GPL-3.0).
 */

const fs = require('fs')
const path = require('path')
const os = require('os')
const https = require('https')
const { execFile } = require('child_process')

const USER_AGENT = 'AbyssLauncherPC/1.5.0 (https://github.com/Abhayni/AbyssLauncher-PC)'

function javaMajorForMc(mcVersion) {
  const parts = String(mcVersion || '').split(/[.\- ]/).slice(0, 3)
  const lead = Number((parts[0] || '').match(/^\d+/)?.[0] || 0)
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

function parseJavaMajor(versionText) {
  const m = String(versionText || '').match(/version\s+"(\d+)(?:\.(\d+))?/i)
  if (!m) return 0
  const first = Number(m[1])
  if (first === 1 && m[2]) return Number(m[2]) // "1.8.0_xxx" -> 8
  return first
}

function probeJava(javaPath) {
  return new Promise((resolve) => {
    if (!javaPath) return resolve({ ok: false, path: javaPath, major: 0, version: '', error: 'Empty path' })
    execFile(javaPath, ['-version'], { timeout: 6000 }, (err, stdout, stderr) => {
      if (err) return resolve({ ok: false, path: javaPath, major: 0, version: '', error: err.message })
      const text = `${stderr || ''}\n${stdout || ''}`
      const firstLine = text.split(/\r?\n/).find((l) => /version/i.test(l)) || text.split(/\r?\n/)[0] || 'java'
      const major = parseJavaMajor(text)
      resolve({ ok: true, path: javaPath, major, version: firstLine.trim() })
    })
  })
}

function candidateJavaBins(runtimesRoot) {
  const exe = process.platform === 'win32' ? 'java.exe' : 'java'
  const found = []
  const pushIfFile = (p) => {
    if (p && fs.existsSync(p)) found.push(p)
  }

  // 1. Abyss managed runtimes (highest priority!)
  if (runtimesRoot && fs.existsSync(runtimesRoot)) {
    for (const dir of fs.readdirSync(runtimesRoot)) {
      const base = path.join(runtimesRoot, dir)
      pushIfFile(path.join(base, 'bin', exe))
      if (fs.existsSync(base) && fs.statSync(base).isDirectory()) {
        for (const sub of fs.readdirSync(base)) {
          pushIfFile(path.join(base, sub, 'bin', exe))
          pushIfFile(path.join(base, sub, 'Contents', 'Home', 'bin', exe))
        }
      }
    }
  }

  // 2. JAVA_HOME
  if (process.env.JAVA_HOME) pushIfFile(path.join(process.env.JAVA_HOME, 'bin', exe))

  // 3. OS standard JDK directories
  const scanRoots = []
  if (process.platform === 'win32') {
    const pf = process.env.ProgramFiles || 'C:\\Program Files'
    const pfx86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)'
    const appData = process.env.APPDATA || ''
    const localAppData = process.env.LOCALAPPDATA || ''
    for (const vendor of ['Eclipse Adoptium', 'Java', 'Zulu', 'Microsoft', 'BellSoft', 'Amazon Corretto', 'Semeru']) {
      scanRoots.push(path.join(pf, vendor), path.join(pfx86, vendor))
    }
    if (appData) scanRoots.push(path.join(appData, '.minecraft', 'runtime'))
    if (localAppData) scanRoots.push(path.join(localAppData, 'Programs', 'Eclipse Adoptium'))
  } else if (process.platform === 'darwin') {
    scanRoots.push('/Library/Java/JavaVirtualMachines', path.join(os.homedir(), 'Library', 'Java', 'JavaVirtualMachines'))
  } else {
    scanRoots.push('/usr/lib/jvm', '/usr/local/lib/jvm', path.join(os.homedir(), '.sdkman', 'candidates', 'java'))
  }

  for (const root of scanRoots) {
    if (!fs.existsSync(root)) continue
    try {
      for (const entry of fs.readdirSync(root)) {
        const p = path.join(root, entry)
        pushIfFile(path.join(p, 'bin', exe))
        pushIfFile(path.join(p, 'Contents', 'Home', 'bin', exe))
        if (fs.existsSync(p) && fs.statSync(p).isDirectory()) {
          // Handle Mojang runtime/<kind>/windows-x64/<kind>/bin/java.exe
          try {
            for (const sub of fs.readdirSync(p)) {
              pushIfFile(path.join(p, sub, 'bin', exe))
              const subP = path.join(p, sub)
              if (fs.existsSync(subP) && fs.statSync(subP).isDirectory()) {
                for (const sub2 of fs.readdirSync(subP)) {
                  pushIfFile(path.join(subP, sub2, 'bin', exe))
                }
              }
            }
          } catch {}
        }
      }
    } catch {}
  }

  // 4. PATH fallback
  found.push('java')
  return Array.from(new Set(found))
}

async function autoFindJava(requiredMajor, preferredPath, runtimesRoot) {
  const results = []
  if (preferredPath && preferredPath !== 'java' && fs.existsSync(preferredPath)) {
    const info = await probeJava(preferredPath)
    if (info.ok && info.major >= requiredMajor) return info
    if (info.ok) results.push(info)
  }

  const candidates = candidateJavaBins(runtimesRoot)
  for (const bin of candidates) {
    const info = await probeJava(bin)
    if (!info.ok) continue
    if (requiredMajor === 8 && info.major === 8) return info
    if (requiredMajor >= 17 && info.major >= requiredMajor && info.major <= requiredMajor + 4) return info
    results.push(info)
  }

  // Exact fallback: any compatible >= requiredMajor (even newer)
  const higher = results.find((r) => r.major >= requiredMajor)
  if (higher) return higher
  return results[0] || { ok: false, path: preferredPath || 'java', major: 0, version: '', error: `Java ${requiredMajor} not found` }
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    const doReq = (target, depth = 0) => {
      if (depth > 5) return reject(new Error('Too many redirects'))
      https.get(target, { headers: { 'User-Agent': USER_AGENT }, timeout: 15000 }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return doReq(res.headers.location, depth + 1)
        }
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`))
        let raw = ''
        res.on('data', (c) => (raw += c))
        res.on('end', () => {
          try { resolve(JSON.parse(raw)) } catch (e) { reject(e) }
        })
      }).on('error', reject).on('timeout', function () { this.destroy(); reject(new Error('timeout')) })
    }
    doReq(url)
  })
}

function httpDownload(url, dest, onProgress) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    const doReq = (target, depth = 0) => {
      if (depth > 6) return reject(new Error('Too many redirects'))
      https.get(target, { headers: { 'User-Agent': USER_AGENT }, timeout: 30000 }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return doReq(res.headers.location, depth + 1)
        }
        if (res.statusCode !== 200) return reject(new Error(`Download HTTP ${res.statusCode}`))
        const total = Number(res.headers['content-length'] || 0)
        let got = 0
        const tmp = `${dest}.part`
        const out = fs.createWriteStream(tmp)
        res.on('data', (c) => {
          got += c.length
          if (total > 0) onProgress?.(Math.min(99, Math.round((got / total) * 100)))
        })
        res.pipe(out)
        out.on('finish', () => {
          out.close(() => {
            fs.renameSync(tmp, dest)
            onProgress?.(100)
            resolve(dest)
          })
        })
        out.on('error', (e) => {
          try { fs.unlinkSync(tmp) } catch {}
          reject(e)
        })
      }).on('error', reject)
    }
    doReq(url)
  })
}

function findJavaBinaryInside(dir) {
  const exe = process.platform === 'win32' ? 'java.exe' : 'java'
  const stack = [dir]
  while (stack.length) {
    const cur = stack.pop()
    if (!fs.existsSync(cur)) continue
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name)
      if (entry.isFile() && entry.name === exe && cur.endsWith('bin')) return full
      if (entry.isDirectory()) stack.push(full)
    }
  }
  return null
}

async function installAdoptiumJava(major, runtimesRoot, onStatus) {
  const osName = process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'mac' : 'linux'
  const arch = process.arch === 'arm64' ? 'aarch64' : 'x64'
  const ext = osName === 'windows' ? 'zip' : 'tar.gz'
  const targetDir = path.join(runtimesRoot, `temurin-${major}`)
  const archivePath = path.join(runtimesRoot, `temurin-${major}.${ext}`)
  const url = `https://api.adoptium.net/v3/binary/latest/${major}/ga/${osName}/${arch}/jdk/hotspot/normal/eclipse`

  onStatus?.(`Downloading Adoptium Java ${major} (${osName}/${arch})...`, 10)
  fs.mkdirSync(targetDir, { recursive: true })
  await httpDownload(url, archivePath, (pct) => {
    onStatus?.(`Downloading Java ${major}... ${pct}%`, Math.round(10 + pct * 0.7))
  })

  onStatus?.(`Extracting Java ${major}...`, 85)
  await new Promise((resolve, reject) => {
    if (osName === 'windows') {
      execFile('powershell', ['-NoProfile', '-Command', `Expand-Archive -Path '${archivePath}' -DestinationPath '${targetDir}' -Force`], (err) => {
        if (err) reject(err); else resolve()
      })
    } else {
      execFile('tar', ['-xzf', archivePath, '-C', targetDir], (err) => {
        if (err) reject(err); else resolve()
      })
    }
  })
  try { fs.unlinkSync(archivePath) } catch {}

  const bin = findJavaBinaryInside(targetDir)
  if (!bin) throw new Error(`Extracted Java ${major} but could not locate java binary`)
  if (process.platform !== 'win32') {
    try { fs.chmodSync(bin, 0o755) } catch {}
  }
  onStatus?.(`Java ${major} ready!`, 100)
  return probeJava(bin)
}

/**
 * Ensures BOTH vanilla `<mcVersion>.json` AND `<mcVersion>.jar` exist locally.
 * Fixes the classic `minecraft-launcher-core` Fabric crash where `versions/<custom>/<custom>.jar` is missing!
 */
async function ensureVanillaFiles(mcVersion, versionsRoot, customId = null, onStatus = null) {
  const vanillaDir = path.join(versionsRoot, mcVersion)
  const vanillaJsonPath = path.join(vanillaDir, `${mcVersion}.json`)
  const vanillaJarPath = path.join(vanillaDir, `${mcVersion}.jar`)

  if (!fs.existsSync(vanillaJsonPath) || !fs.existsSync(vanillaJarPath)) {
    onStatus?.(`Fetching Mojang manifest for ${mcVersion}...`, 15)
    const manifest = await httpGetJson('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json')
    const entry = (manifest.versions || []).find((v) => v.id === mcVersion)
    if (!entry) throw new Error(`Minecraft version ${mcVersion} not found in Mojang manifest`)

    fs.mkdirSync(vanillaDir, { recursive: true })
    const meta = await httpGetJson(entry.url)
    fs.writeFileSync(vanillaJsonPath, JSON.stringify(meta, null, 2))

    const clientUrl = meta.downloads?.client?.url
    if (!clientUrl) throw new Error(`Mojang metadata for ${mcVersion} is missing client JAR URL`)
    if (!fs.existsSync(vanillaJarPath)) {
      onStatus?.(`Downloading Minecraft ${mcVersion} client JAR...`, 22)
      await httpDownload(clientUrl, vanillaJarPath, (pct) => {
        onStatus?.(`Downloading MC ${mcVersion}.jar... ${pct}%`, 22 + Math.round(pct * 0.18))
      })
    }
  }

  // Copy vanilla JAR into Fabric custom version dir so MCLC never hits ENOENT!
  if (customId) {
    const customDir = path.join(versionsRoot, customId)
    const customJarPath = path.join(customDir, `${customId}.jar`)
    fs.mkdirSync(customDir, { recursive: true })
    if (!fs.existsSync(customJarPath)) {
      fs.copyFileSync(vanillaJarPath, customJarPath)
    }
    return customJarPath
  }
  return vanillaJarPath
}

function sanitizeJvmArgs(rawArgs) {
  const tokens = String(rawArgs || '').trim().split(/\s+/).filter(Boolean)
  const cleaned = tokens.filter((t) => !/^-{1,2}[Xx][Mm][SsXx]/.test(t))
  const hasOtherGc = cleaned.some((t) => /^-XX:\+Use(Z|Shenandoah|Parallel|Serial|Epsilon)GC$/.test(t))
  const hasMaxPause = cleaned.some((t) => /^-XX:MaxGCPauseMillis=/.test(t))
  if (!hasOtherGc) {
    const required = [
      '-XX:+UseG1GC',
      '-XX:+UnlockExperimentalVMOptions',
      '-XX:+DisableExplicitGC',
    ]
    if (!hasMaxPause) required.push('-XX:MaxGCPauseMillis=35')
    for (const flag of required) {
      if (!cleaned.includes(flag)) cleaned.push(flag)
    }
  }
  return cleaned
}

module.exports = {
  javaMajorForMc,
  probeJava,
  autoFindJava,
  installAdoptiumJava,
  ensureVanillaFiles,
  sanitizeJvmArgs,
}
