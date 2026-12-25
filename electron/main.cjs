const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const os = require('os')
const https = require('https')
const crypto = require('crypto')
const { execFile } = require('child_process')
const { Client, Authenticator } = require('minecraft-launcher-core')

const DATA_ROOT = path.join(os.homedir(), '.abysslauncher')
const INSTANCES_DIR = path.join(DATA_ROOT, 'instances')
const SKINS_DIR = path.join(DATA_ROOT, 'skins')
const CONFIG_FILE = path.join(DATA_ROOT, 'config.json')
const USER_AGENT = 'AbyssLauncherPC/1.0.0 (https://github.com/Abhayni/AbyssLauncher-PC)'

const CORE_FPS_SLUGS = [
  ['fabric-api', 'Fabric API'],
  ['sodium', 'Sodium'],
  ['lithium', 'Lithium'],
  ['ferrite-core', 'FerriteCore'],
  ['immediatelyfast', 'ImmediatelyFast'],
  ['entityculling', 'EntityCulling'],
  ['modernfix', 'ModernFix'],
  ['krypton', 'Krypton'],
  ['badoptimizations', 'BadOptimizations'],
  ['dynamic-fps', 'Dynamic FPS'],
  ['modmenu', 'Mod Menu'],
  ['cloth-config', 'Cloth Config'],
  ['yacl', 'YACL'],
  ['zoomify', 'Zoomify'],
  ['wavey-capes', 'WaveyCapes'],
]

function ensureDirs() {
  for (const d of [DATA_ROOT, INSTANCES_DIR, SKINS_DIR]) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true })
  }
}

function defaultConfig() {
  return {
    settings: {
      wallpaper: 'abyss_space',
      customWallpaperData: null,
      particleEffect: 'ABYSS_EMBERS',
      capePreset: 'abyss_void',
      customCapeData: null,
      customSkinData: null,
      showCape: true,
      characterAnim: true,
      capeAnim: true,
      javaPath: 'java',
      defaultRamMb: Math.min(4096, Math.max(2048, Math.floor((os.totalmem() / 1024 / 1024) * 0.45))),
      closeOnLaunch: false,
    },
    accounts: [
      {
        id: 'offline-abhay',
        username: 'Player',
        type: 'offline',
        uuid: offlineUuid('Player'),
      },
    ],
    activeAccountId: 'offline-abhay',
    instances: [
      {
        id: 'inst-1-21-4-fabric',
        name: '1.21.4 Fabric',
        mcVersion: '1.21.4',
        loader: 'fabric',
        loaderVersion: 'latest',
        fpsProfile: 'BALANCED',
        ramMb: 4096,
        jvmArgs: '-XX:+UseG1GC -XX:+DisableExplicitGC -XX:MaxGCPauseMillis=35',
        width: 1280,
        height: 720,
        fullscreen: false,
        playtimeMinutes: 0,
        lastPlayed: null,
        fpsModsInstalled: false,
      },
    ],
    activeInstanceId: 'inst-1-21-4-fabric',
  }
}

function offlineUuid(name) {
  const hash = crypto.createHash('md5').update(`OfflinePlayer:${name}`).digest()
  hash[6] = (hash[6] & 0x0f) | 0x30
  hash[8] = (hash[8] & 0x3f) | 0x80
  const hex = hash.toString('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function loadConfig() {
  ensureDirs()
  if (!fs.existsSync(CONFIG_FILE)) {
    const def = defaultConfig()
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(def, null, 2))
    return def
  }
  try {
    return { ...defaultConfig(), ...JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) }
  } catch {
    return defaultConfig()
  }
}

function saveConfig(cfg) {
  ensureDirs()
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2))
  return cfg
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchJson(res.headers.location))
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`))
      }
      let data = ''
      res.on('data', (chunk) => (data += chunk))
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch (err) {
          reject(err)
        }
      })
    })
    req.on('error', reject)
    req.setTimeout(15000, () => {
      req.destroy(new Error('Request timeout'))
    })
  })
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    const file = fs.createWriteStream(dest)
    const req = https.get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close()
        fs.unlink(dest, () => {})
        return resolve(downloadFile(res.headers.location, dest))
      }
      if (res.statusCode !== 200) {
        file.close()
        fs.unlink(dest, () => {})
        return reject(new Error(`Download failed HTTP ${res.statusCode}`))
      }
      res.pipe(file)
      file.on('finish', () => file.close(() => resolve(dest)))
    })
    req.on('error', (err) => {
      file.close()
      fs.unlink(dest, () => {})
      reject(err)
    })
  })
}

let mainWindow = null
let activeLauncherProcess = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 700,
    minWidth: 980,
    minHeight: 590,
    frame: false,
    transparent: false,
    backgroundColor: '#050914',
    title: 'Abyss Launcher PC',
    icon: path.join(__dirname, '../dist/assets/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

function sendEvent(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload)
  }
}

app.whenReady().then(() => {
  ensureDirs()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Window Controls
ipcMain.on('win:minimize', () => mainWindow?.minimize())
ipcMain.on('win:maximize', () => {
  if (!mainWindow) return
  if (mainWindow.isMaximized()) mainWindow.unmaximize()
  else mainWindow.maximize()
})
ipcMain.on('win:close', () => mainWindow?.close())

// System & Config
ipcMain.handle('system:info', () => ({
  totalRamMb: Math.round(os.totalmem() / 1024 / 1024),
  freeRamMb: Math.round(os.freemem() / 1024 / 1024),
  platform: process.platform,
  arch: os.arch(),
  cpus: os.cpus().length,
  dataRoot: DATA_ROOT,
}))

ipcMain.handle('config:load', () => loadConfig())
ipcMain.handle('config:save', (_e, cfg) => {
  const saved = saveConfig(cfg)
  // Best-effort live sync to all instances when skin/cape changes in launcher
  if (Array.isArray(saved.instances)) {
    for (const inst of saved.instances) {
      syncWardrobeAndMod(inst, saved.settings || {}).catch(() => {})
    }
  }
  return saved
})
ipcMain.handle('account:offlineUuid', (_e, name) => offlineUuid(name))

// Detect Java version
ipcMain.handle('java:check', (_e, javaPath = 'java') => {
  return new Promise((resolve) => {
    execFile(javaPath, ['-version'], (err, stdout, stderr) => {
      if (err) return resolve({ found: false, version: null, error: err.message })
      const out = `${stdout}\n${stderr}`.trim()
      const line = out.split('\n')[0] || 'Java detected'
      resolve({ found: true, version: line })
    })
  })
})

// Folders & File Picker
ipcMain.handle('folder:open', async (_e, subpath = '') => {
  const target = subpath ? path.join(DATA_ROOT, subpath) : DATA_ROOT
  fs.mkdirSync(target, { recursive: true })
  return shell.openPath(target)
})

ipcMain.handle('instance:listMods', (_e, instanceId) => {
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  if (!fs.existsSync(modsDir)) return []
  return fs
    .readdirSync(modsDir)
    .filter((f) => f.endsWith('.jar') || f.endsWith('.jar.disabled'))
    .map((name) => {
      const stat = fs.statSync(path.join(modsDir, name))
      return { name, size: stat.size, enabled: name.endsWith('.jar') }
    })
})

ipcMain.handle('instance:toggleMod', (_e, { instanceId, fileName }) => {
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  const src = path.join(modsDir, fileName)
  if (!fs.existsSync(src)) return false
  const dst = fileName.endsWith('.disabled')
    ? path.join(modsDir, fileName.replace(/\.disabled$/, ''))
    : path.join(modsDir, `${fileName}.disabled`)
  fs.renameSync(src, dst)
  return true
})

ipcMain.handle('instance:deleteMod', (_e, { instanceId, fileName }) => {
  const target = path.join(INSTANCES_DIR, instanceId, 'mods', fileName)
  if (fs.existsSync(target)) fs.unlinkSync(target)
  return true
})

ipcMain.handle('dialog:pickImage', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
  })
  if (result.canceled || !result.filePaths[0]) return null
  const filePath = result.filePaths[0]
  const ext = path.extname(filePath).slice(1) || 'png'
  const b64 = fs.readFileSync(filePath).toString('base64')
  return { name: path.basename(filePath), dataUrl: `data:image/${ext};base64,${b64}` }
})

ipcMain.handle('external:open', (_e, url) => shell.openExternal(url))

// Mojang & Fabric Metadata
ipcMain.handle('mc:versions', async () => {
  const manifest = await fetchJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json')
  return {
    latest: manifest.latest,
    versions: manifest.versions.slice(0, 120).map((v) => ({
      id: v.id,
      type: v.type,
      releaseTime: v.releaseTime,
    })),
  }
})

ipcMain.handle('fabric:loaders', async (_e, mcVersion) => {
  try {
    const loaders = await fetchJson(`https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(mcVersion)}`)
    return loaders.slice(0, 15).map((l) => l.loader.version)
  } catch {
    return []
  }
})

// Modrinth Search & Install
ipcMain.handle('modrinth:search', async (_e, { query = '', mcVersion = '', loader = 'fabric', limit = 18 }) => {
  const facets = [['project_type:mod']]
  if (loader === 'fabric') facets.push(['categories:fabric'])
  if (mcVersion) facets.push([`versions:${mcVersion}`])
  const url = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(query)}&limit=${limit}&facets=${encodeURIComponent(JSON.stringify(facets))}`
  const res = await fetchJson(url)
  return res.hits || []
})

ipcMain.handle('modrinth:install', async (_e, { instanceId, slugOrId, mcVersion, loader = 'fabric' }) => {
  const loadersParam = encodeURIComponent(JSON.stringify([loader]))
  const versParam = encodeURIComponent(JSON.stringify([mcVersion]))
  const versions = await fetchJson(
    `https://api.modrinth.com/v2/project/${encodeURIComponent(slugOrId)}/version?loaders=${loadersParam}&game_versions=${versParam}`
  )
  if (!versions || versions.length === 0) {
    throw new Error(`No ${loader} build found for ${slugOrId} on ${mcVersion}`)
  }
  const latest = versions[0]
  const primary = latest.files.find((f) => f.primary) || latest.files[0]
  if (!primary) throw new Error(`No downloadable JAR for ${slugOrId}`)
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  const dest = path.join(modsDir, primary.filename)
  await downloadFile(primary.url, dest)
  return { filename: primary.filename, version: latest.version_number }
})

// Install Abyss Core 15-Mod FPS Pack dynamically for ANY Fabric MC version
ipcMain.handle('abyss:installFpsMods', async (_e, { instanceId, mcVersion }) => {
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  fs.mkdirSync(modsDir, { recursive: true })
  const installed = []
  const skipped = []

  for (let i = 0; i < CORE_FPS_SLUGS.length; i++) {
    const [slug, label] = CORE_FPS_SLUGS[i]
    sendEvent('fpsmods:progress', {
      current: i + 1,
      total: CORE_FPS_SLUGS.length,
      label,
      status: `Checking ${label} for MC ${mcVersion}...`,
    })
    try {
      const loadersParam = encodeURIComponent(JSON.stringify(['fabric']))
      const versParam = encodeURIComponent(JSON.stringify([mcVersion]))
      const versions = await fetchJson(
        `https://api.modrinth.com/v2/project/${encodeURIComponent(slug)}/version?loaders=${loadersParam}&game_versions=${versParam}`
      )
      if (!versions || versions.length === 0) {
        skipped.push(label)
        continue
      }
      const primary = versions[0].files.find((f) => f.primary) || versions[0].files[0]
      if (!primary) {
        skipped.push(label)
        continue
      }
      await downloadFile(primary.url, path.join(modsDir, primary.filename))
      installed.push(label)
    } catch {
      skipped.push(label)
    }
  }

  // Also install bundled/release Abyss Wardrobe v1.2.1 mod & sync active Skin/Cape
  sendEvent('fpsmods:progress', {
    current: CORE_FPS_SLUGS.length + 1,
    total: CORE_FPS_SLUGS.length + 1,
    label: 'Abyss Wardrobe',
    status: `Installing Abyss Wardrobe v1.2.1 for MC ${mcVersion}...`,
  })
  await syncWardrobeAndMod({ id: instanceId, mcVersion, loader: 'fabric' }, loadConfig().settings || {}, true)
  installed.push('Abyss Wardrobe')

  return { installed, skipped }
})

const WARDROBE_MOD_RELEASE_BASE = 'https://github.com/Abhayni/AbyssWardrobeMod/releases/download/v1.2.1'

function writeDataUrlToFile(dataUrl, dest) {
  if (!dataUrl || typeof dataUrl !== 'string') return false
  const idx = dataUrl.indexOf(',')
  if (idx === -1) return false
  const buf = Buffer.from(dataUrl.slice(idx + 1), 'base64')
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, buf)
  return true
}

function getCapeSourcePath(capePreset) {
  if (!capePreset || capePreset === 'none' || capePreset === 'custom') return null
  const distPath = path.join(__dirname, `../dist/assets/capes/${capePreset}.png`)
  if (fs.existsSync(distPath)) return distPath
  const pubPath = path.join(__dirname, `../public/assets/capes/${capePreset}.png`)
  if (fs.existsSync(pubPath)) return pubPath
  return null
}

async function syncWardrobeAndMod(instance, settings, includeModJar = false) {
  try {
    const instRoot = path.join(INSTANCES_DIR, instance.id)
    const wardrobeDir = path.join(instRoot, 'abyss_wardrobe')
    fs.mkdirSync(path.join(wardrobeDir, 'skins'), { recursive: true })
    fs.mkdirSync(path.join(wardrobeDir, 'capes'), { recursive: true })

    // 1. Export active skin PNG
    const skinDest = path.join(wardrobeDir, 'active_skin.png')
    const hasSkin = settings.customSkinData
      ? writeDataUrlToFile(settings.customSkinData, skinDest)
      : fs.existsSync(skinDest)

    // 2. Export active cape PNG
    const capeDest = path.join(wardrobeDir, 'active_cape.png')
    let hasCape = false
    if (settings.showCape !== false) {
      if (settings.customCapeData) {
        hasCape = writeDataUrlToFile(settings.customCapeData, capeDest)
      } else {
        const src = getCapeSourcePath(settings.capePreset)
        if (src) {
          fs.copyFileSync(src, capeDest)
          hasCape = true
        }
      }
    }

    // 3. Write config.json
    const cfgPath = path.join(wardrobeDir, 'config.json')
    let existing = null
    if (fs.existsSync(cfgPath)) {
      try { existing = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) } catch {}
    }
    const autoSync = existing ? existing.autoSyncLauncher !== false : true
    const nextCfg = existing || {}
    nextCfg.autoSyncLauncher = autoSync
    if (autoSync || !existing) {
      nextCfg.skinEnabled = Boolean(hasSkin)
      nextCfg.capeEnabled = Boolean(settings.showCape !== false && hasCape)
      nextCfg.selectedSkin = hasSkin ? 'launcher' : 'default'
      nextCfg.selectedCape = (settings.showCape !== false && hasCape) ? 'launcher' : 'none'
      nextCfg.skinModel = nextCfg.skinModel || 'auto'
    }
    fs.writeFileSync(cfgPath, JSON.stringify(nextCfg, null, 2))

    // 4. Only install Abyss Wardrobe Fabric mod JAR when explicitly requested via Abyss Core button
    if (includeModJar && instance.loader === 'fabric') {
      const modsDir = path.join(instRoot, 'mods')
      fs.mkdirSync(modsDir, { recursive: true })
      const jarName = `abyss-wardrobe-${instance.mcVersion}-1.2.1.jar`
      const already = fs.readdirSync(modsDir).some((f) => f.startsWith(`abyss-wardrobe-${instance.mcVersion}`) && f.endsWith('.jar'))
      if (!already) {
        const localAsset = path.join(__dirname, `../dist/assets/mods/${jarName}`)
        const destJar = path.join(modsDir, jarName)
        if (fs.existsSync(localAsset)) {
          fs.copyFileSync(localAsset, destJar)
          sendEvent('launch:log', `[Abyss] Installed bundled ${jarName}`)
        } else {
          sendEvent('launch:log', `[Abyss] Downloading Abyss Wardrobe mod (${jarName})...`)
          try {
            await downloadFile(`${WARDROBE_MOD_RELEASE_BASE}/${jarName}`, destJar)
            sendEvent('launch:log', `[Abyss] Installed ${jarName} (press K in-game for Wardrobe!)`)
          } catch (err) {
            sendEvent('launch:log', `[Abyss] Wardrobe mod download skipped: ${err.message}`)
          }
        }
      }
    }
  } catch (err) {
    sendEvent('launch:log', `[Abyss] Wardrobe sync warning: ${err.message}`)
  }
}

// Launch Minecraft Java with optional Fabric profile installation
ipcMain.handle('game:launch', async (_e, { instance, account, settings }) => {
  try {
    const instRoot = path.join(INSTANCES_DIR, instance.id)
    fs.mkdirSync(instRoot, { recursive: true })

    sendEvent('launch:log', `[Abyss] Preparing ${instance.name} (${instance.mcVersion} ${instance.loader})...`)
    sendEvent('launch:status', { phase: 'preparing', message: 'Preparing launch environment...', percent: 5 })

    // Sync Skin & Abyss Cape + auto-install Abyss Wardrobe mod JAR
    await syncWardrobeAndMod(instance, settings || {})

    let versionObj = { number: instance.mcVersion, type: 'release' }

    if (instance.loader === 'fabric') {
      sendEvent('launch:status', { phase: 'fabric', message: `Resolving Fabric loader for ${instance.mcVersion}...`, percent: 12 })
      let loaderVer = instance.loaderVersion
      if (!loaderVer || loaderVer === 'latest') {
        const loaders = await fetchJson(
          `https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(instance.mcVersion)}`
        )
        if (!loaders.length) throw new Error(`No Fabric loader available for ${instance.mcVersion}`)
        loaderVer = loaders[0].loader.version
      }
      const customId = `fabric-loader-${loaderVer}-${instance.mcVersion}`
      const versionJsonDir = path.join(instRoot, 'versions', customId)
      const versionJsonPath = path.join(versionJsonDir, `${customId}.json`)
      if (!fs.existsSync(versionJsonPath)) {
        fs.mkdirSync(versionJsonDir, { recursive: true })
        const profile = await fetchJson(
          `https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(instance.mcVersion)}/${encodeURIComponent(loaderVer)}/profile/json`
        )
        fs.writeFileSync(versionJsonPath, JSON.stringify(profile, null, 2))
        sendEvent('launch:log', `[Abyss] Installed Fabric profile: ${customId}`)
      }
      versionObj = { number: instance.mcVersion, type: 'release', custom: customId }
    }

    const auth = Authenticator.getAuth(account.username || 'Player')
    const launcher = new Client()
    const customArgs = (instance.jvmArgs || '')
      .split(/\s+/)
      .filter(Boolean)

    const opts = {
      authorization: auth,
      root: instRoot,
      version: versionObj,
      javaPath: settings.javaPath || 'java',
      memory: {
        max: `${instance.ramMb || 4096}M`,
        min: '1024M',
      },
      window: {
        width: instance.width || 1280,
        height: instance.height || 720,
        fullscreen: Boolean(instance.fullscreen),
      },
      customArgs,
      overrides: {
        detached: false,
      },
    }

    launcher.on('debug', (e) => sendEvent('launch:log', `[DEBUG] ${e}`))
    launcher.on('data', (e) => sendEvent('launch:log', e.toString().trim()))
    launcher.on('progress', (p) => {
      const pct = p.total > 0 ? Math.min(99, Math.round((p.task / p.total) * 100)) : 50
      sendEvent('launch:status', {
        phase: 'downloading',
        message: `Downloading ${p.type || 'assets'} (${p.task}/${p.total})`,
        percent: pct,
      })
    })
    launcher.on('close', (code) => {
      activeLauncherProcess = null
      sendEvent('launch:status', { phase: 'idle', message: `Game exited (code ${code})`, percent: 0 })
      sendEvent('launch:log', `[Abyss] Minecraft exited with code ${code}`)
    })

    sendEvent('launch:status', { phase: 'starting', message: 'Launching Minecraft Java...', percent: 95 })
    activeLauncherProcess = await launcher.launch(opts)
    sendEvent('launch:status', { phase: 'running', message: `Running ${instance.name}`, percent: 100 })
    return { ok: true }
  } catch (err) {
    sendEvent('launch:log', `[ERROR] ${err.message}`)
    sendEvent('launch:status', { phase: 'error', message: err.message, percent: 0 })
    return { ok: false, error: err.message }
  }
})
