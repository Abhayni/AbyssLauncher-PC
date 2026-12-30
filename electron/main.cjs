const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const os = require('os')
const https = require('https')
const crypto = require('crypto')
const { execFile } = require('child_process')
const { Client, Authenticator } = require('minecraft-launcher-core')
const abyssToolkit = require('./abyss-toolkit.cjs')
const javaManager = require('./java-manager.cjs')
const wardrobeLibrary = require('./wardrobe-library.cjs')

const DATA_ROOT = path.join(os.homedir(), '.abysslauncher')
const INSTANCES_DIR = path.join(DATA_ROOT, 'instances')
const SHARED_ROOT = path.join(DATA_ROOT, 'shared')
const RUNTIMES_ROOT = path.join(DATA_ROOT, 'runtimes')
const SKINS_DIR = path.join(DATA_ROOT, 'skins')
const CONFIG_FILE = path.join(DATA_ROOT, 'config.json')
const SHARED_SESSION_FILE = path.join(DATA_ROOT, 'session.json')
const USER_AGENT = 'AbyssLauncherPC/3.0.0 (https://github.com/Abhayni/AbyssLauncher-PC)'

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
  for (const d of [DATA_ROOT, INSTANCES_DIR, SKINS_DIR, SHARED_ROOT, RUNTIMES_ROOT]) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true })
  }
}

function defaultConfig() {
  return {
    settings: {
      wallpaper: 'abyss_magma',
      customWallpaperData: null,
      particleEffect: 'ABYSS_EMBERS',
      capePreset: 'abyss_void',
      customCapeData: null,
      customSkinData: null,
      activeSkinId: null,
      activeCapeId: null,
      skinModel: 'auto-detect',
      showCape: true,
      characterAnim: true,
      capeAnim: true,
      javaPath: 'java',
      ignoreJavaEnvVars: true,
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
        ramMb: 3584,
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
    saveConfig(def)
    return def
  }
  try {
    const def = defaultConfig()
    const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
    const merged = {
      ...def,
      ...parsed,
      settings: {
        ...def.settings,
        ...(parsed.settings || {}),
      },
    }
    if (!Array.isArray(merged.instances) || merged.instances.length === 0) merged.instances = def.instances
    if (!Array.isArray(merged.accounts) || merged.accounts.length === 0) merged.accounts = def.accounts
    return merged
  } catch {
    return defaultConfig()
  }
}

function saveConfig(cfg) {
  ensureDirs()
  const tmp = `${CONFIG_FILE}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2))
  fs.renameSync(tmp, CONFIG_FILE)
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

function resolveAppIcon() {
  const candidates =
    process.platform === 'win32'
      ? [
          path.join(__dirname, '../build/icon.ico'),
          path.join(__dirname, '../dist/assets/icon.png'),
          path.join(__dirname, '../public/assets/icon.png'),
        ]
      : [
          path.join(__dirname, '../build/icon.png'),
          path.join(__dirname, '../dist/assets/icon.png'),
          path.join(__dirname, '../public/assets/icon.png'),
        ]
  return candidates.find((p) => fs.existsSync(p))
}

function createWindow() {
  const iconPath = resolveAppIcon()
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 740,
    minWidth: 1000,
    minHeight: 620,
    frame: false,
    transparent: false,
    autoHideMenuBar: true,
    show: false,
    backgroundColor: '#0c0708',
    title: 'Abyss Launcher',
    ...(iconPath ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.show()
  })
  mainWindow.on('maximize', () => sendEvent('win:maximized', true))
  mainWindow.on('unmaximize', () => sendEvent('win:maximized', false))
  mainWindow.on('enter-full-screen', () => sendEvent('win:maximized', true))
  mainWindow.on('leave-full-screen', () => sendEvent('win:maximized', mainWindow.isMaximized()))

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

// Behave like a real desktop application: taskbar identity + single instance lock
if (process.platform === 'win32') {
  app.setAppUserModelId('com.abhayni.abysslauncher')
}

const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    ensureDirs()
    createWindow()
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Window Controls
ipcMain.on('win:minimize', () => mainWindow?.minimize())
ipcMain.on('win:maximize', () => {
  if (!mainWindow) return
  if (mainWindow.isFullScreen()) {
    mainWindow.setFullScreen(false)
  } else if (mainWindow.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow.maximize()
  }
})
ipcMain.handle('win:isMaximized', () => Boolean(mainWindow && (mainWindow.isMaximized() || mainWindow.isFullScreen())))
ipcMain.on('win:close', () => mainWindow?.close())

// System & Config
ipcMain.handle('system:info', () => ({
  totalRamMb: Math.round(os.totalmem() / 1024 / 1024),
  freeRamMb: Math.round(os.freemem() / 1024 / 1024),
  platform: process.platform,
  arch: os.arch(),
  cpus: os.cpus().length,
  dataRoot: DATA_ROOT,
  execPath: process.execPath,
  isPackaged: app.isPackaged,
  javaEnvOverrides: {
    _JAVA_OPTIONS: process.env._JAVA_OPTIONS || '',
    JAVA_TOOL_OPTIONS: process.env.JAVA_TOOL_OPTIONS || '',
    JDK_JAVA_OPTIONS: process.env.JDK_JAVA_OPTIONS || '',
  },
}))

// Create Desktop + Start Menu / Applications shortcuts so launcher opens like a native app
ipcMain.handle('app:createShortcuts', () => {
  try {
    const exePath = app.getPath('exe')
    const desktopDir = app.getPath('desktop')
    const created = []
    if (process.platform === 'win32') {
      const iconPath = app.isPackaged ? exePath : (resolveAppIcon() || exePath)
      const opts = {
        target: exePath,
        cwd: path.dirname(exePath),
        description: 'Abyss Launcher — High-FPS Minecraft: Java Edition Launcher',
        icon: iconPath,
        iconIndex: 0,
        appUserModelId: 'com.abhayni.abysslauncher',
      }
      const desktopLnk = path.join(desktopDir, 'Abyss Launcher.lnk')
      if (shell.writeShortcutLink(desktopLnk, 'create', opts)) created.push('Desktop')

      const startPrograms = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs')
      fs.mkdirSync(startPrograms, { recursive: true })
      const startLnk = path.join(startPrograms, 'Abyss Launcher.lnk')
      if (shell.writeShortcutLink(startLnk, 'create', opts)) created.push('Start Menu')
      return { ok: created.length > 0, created, exePath }
    }
    if (process.platform === 'linux') {
      const appImagePath = process.env.APPIMAGE || exePath
      const iconDir = path.join(os.homedir(), '.local', 'share', 'icons')
      fs.mkdirSync(iconDir, { recursive: true })
      const srcIcon = resolveAppIcon()
      const dstIcon = path.join(iconDir, 'abyss-launcher.png')
      if (srcIcon && srcIcon.endsWith('.png')) fs.copyFileSync(srcIcon, dstIcon)
      const desktopEntry = [
        '[Desktop Entry]',
        'Type=Application',
        'Name=Abyss Launcher',
        'Comment=Cosmic High-FPS Minecraft: Java Edition Launcher',
        `Exec="${appImagePath}"`,
        `Icon=${fs.existsSync(dstIcon) ? dstIcon : 'games'}`,
        'Terminal=false',
        'Categories=Game;',
        'StartupWMClass=Abyss Launcher',
      ].join('\n') + '\n'
      const appsDir = path.join(os.homedir(), '.local', 'share', 'applications')
      fs.mkdirSync(appsDir, { recursive: true })
      const appDesktop = path.join(appsDir, 'abyss-launcher.desktop')
      fs.writeFileSync(appDesktop, desktopEntry, { mode: 0o755 })
      created.push('Applications Menu')
      if (fs.existsSync(desktopDir)) {
        const deskFile = path.join(desktopDir, 'Abyss Launcher.desktop')
        fs.writeFileSync(deskFile, desktopEntry, { mode: 0o755 })
        created.push('Desktop')
      }
      return { ok: true, created, exePath: appImagePath }
    }
    return { ok: false, error: 'Shortcut creation is supported on Windows and Linux.' }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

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
ipcMain.handle('java:check', async (_e, javaPath = 'java') => {
  const probe = await javaManager.probeJava(javaPath)
  if (!probe.ok) return { found: false, version: null, major: null, error: probe.error || 'Java not found' }
  return { found: true, version: probe.version || `Java ${probe.major}`, major: probe.major, path: probe.path }
})

ipcMain.handle('java:listAll', async () => {
  const cfg = loadConfig()
  const majors = [8, 17, 21, 25]
  const results = {}
  await Promise.all(
    majors.map(async (m) => {
      const info = await javaManager.autoFindJava(m, cfg.settings?.javaPath, RUNTIMES_ROOT)
      results[m] = info.ok ? { ok: true, major: info.major, path: info.path, version: info.version } : { ok: false, major: m }
    })
  )
  return results
})

ipcMain.handle('instance:stats', (_e, instanceId) => {
  const instDir = path.join(INSTANCES_DIR, instanceId)
  const count = (sub, fn) => {
    const dir = path.join(instDir, sub)
    if (!fs.existsSync(dir)) return 0
    try { return fs.readdirSync(dir).filter(fn).length } catch { return 0 }
  }
  return {
    mods: count('mods', (f) => f.endsWith('.jar')),
    disabledMods: count('mods', (f) => f.endsWith('.jar.disabled')),
    shaders: count('shaderpacks', (f) => f.endsWith('.zip') || f.endsWith('.jar')),
    resourcepacks: count('resourcepacks', (f) => f.endsWith('.zip') || !f.startsWith('.')),
    worlds: count('saves', (f) => {
      try { return fs.statSync(path.join(instDir, 'saves', f)).isDirectory() } catch { return false }
    }),
    crashes: count('crash-reports', (f) => f.endsWith('.txt')),
  }
})

ipcMain.handle('instance:duplicate', (_e, { sourceId, newId }) => {
  const src = path.join(INSTANCES_DIR, sourceId)
  const dst = path.join(INSTANCES_DIR, newId)
  if (!fs.existsSync(src)) {
    fs.mkdirSync(dst, { recursive: true })
    return { ok: true, empty: true }
  }
  fs.cpSync(src, dst, { recursive: true })
  return { ok: true }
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

// ===== Missing Wardrobe Library IPC Handlers (FIXES Upload Skin & Upload Cape!) =====
function listAllWardrobe() {
  return {
    skins: wardrobeLibrary.listAssets(DATA_ROOT, 'skin'),
    capes: wardrobeLibrary.listAssets(DATA_ROOT, 'cape'),
  }
}

ipcMain.handle('wardrobe:listAssets', () => {
  try {
    const cfg = loadConfig()
    const mig = wardrobeLibrary.migrateLegacySettings(DATA_ROOT, cfg.settings || {})
    if (mig.changed) {
      cfg.settings = { ...(cfg.settings || {}), activeSkinId: mig.activeSkinId, activeCapeId: mig.activeCapeId }
      saveConfig(cfg)
    }
    return { ok: true, ...listAllWardrobe() }
  } catch (err) {
    return { ok: false, error: err.message, skins: [], capes: [] }
  }
})

ipcMain.handle('wardrobe:uploadAsset', async (_e, type = 'skin') => {
  try {
    const safeType = type === 'cape' ? 'cape' : 'skin'
    const result = await dialog.showOpenDialog(mainWindow || undefined, {
      title: safeType === 'cape' ? 'Select Minecraft Cape PNG(s)' : 'Select Minecraft Skin PNG(s)',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Skin / Cape Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
    })
    if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
      return { ok: false, canceled: true }
    }
    let latest = null
    let addedCount = 0
    for (const filePath of result.filePaths) {
      try {
        const buf = fs.readFileSync(filePath)
        const ext = path.extname(filePath).slice(1).toLowerCase() || 'png'
        const saved = wardrobeLibrary.saveBufferAsset(DATA_ROOT, safeType, buf, {
          originalFileName: path.basename(filePath),
          ext: ext === 'jpeg' ? 'jpg' : ext,
        })
        if (saved?.item) {
          latest = saved.item
          addedCount++
        }
      } catch {}
    }
    const all = listAllWardrobe()
    return { ok: addedCount > 0, addedCount, latest, ...all }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('wardrobe:saveAsset', (_e, { type = 'skin', dataUrl, name, model } = {}) => {
  try {
    const safeType = type === 'cape' ? 'cape' : 'skin'
    const saved = wardrobeLibrary.saveDataUrlAsset(DATA_ROOT, safeType, dataUrl, { name, model })
    return { ok: Boolean(saved?.item), item: saved?.item || null, ...listAllWardrobe() }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('wardrobe:renameAsset', (_e, { type = 'skin', id, name } = {}) => {
  try {
    wardrobeLibrary.renameAsset(DATA_ROOT, type, id, name)
    return { ok: true, ...listAllWardrobe() }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('wardrobe:setSkinModel', (_e, { id, model } = {}) => {
  try {
    wardrobeLibrary.updateAssetModel(DATA_ROOT, id, model)
    return { ok: true, ...listAllWardrobe() }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('wardrobe:touchAsset', (_e, { type = 'skin', id } = {}) => {
  try {
    const item = wardrobeLibrary.touchAsset(DATA_ROOT, type, id)
    return { ok: Boolean(item), item, ...listAllWardrobe() }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('wardrobe:deleteAsset', (_e, { type = 'skin', id } = {}) => {
  try {
    wardrobeLibrary.deleteAsset(DATA_ROOT, type, id)
    return { ok: true, ...listAllWardrobe() }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

// ===== Generic Instance File Browser & Direct Upload (Mods, Resource Packs, Shaders) =====
function sanitizeInstanceFolder(folder) {
  return ['mods', 'resourcepacks', 'shaderpacks'].includes(folder) ? folder : 'mods'
}

ipcMain.handle('instance:listFiles', (_e, { instanceId, folder = 'mods' }) => {
  const safeFolder = sanitizeInstanceFolder(folder)
  const dir = path.join(INSTANCES_DIR, instanceId, safeFolder)
  if (!fs.existsSync(dir)) return []
  const allowedExts = safeFolder === 'mods' ? ['.jar', '.jar.disabled'] : ['.zip', '.zip.disabled', '.jar', '.jar.disabled']
  return fs
    .readdirSync(dir)
    .filter((f) => allowedExts.some((ext) => f.toLowerCase().endsWith(ext)))
    .map((name) => {
      const stat = fs.statSync(path.join(dir, name))
      return { name, size: stat.size, enabled: !name.toLowerCase().endsWith('.disabled'), modifiedAt: stat.mtimeMs }
    })
    .sort((a, b) => (b.modifiedAt || 0) - (a.modifiedAt || 0))
})

ipcMain.handle('instance:toggleFile', (_e, { instanceId, folder = 'mods', fileName }) => {
  const safeFolder = sanitizeInstanceFolder(folder)
  const dir = path.join(INSTANCES_DIR, instanceId, safeFolder)
  const src = path.join(dir, path.basename(fileName))
  if (!fs.existsSync(src)) return false
  const dst = fileName.endsWith('.disabled')
    ? path.join(dir, path.basename(fileName.replace(/\.disabled$/, '')))
    : path.join(dir, `${path.basename(fileName)}.disabled`)
  fs.renameSync(src, dst)
  return true
})

ipcMain.handle('instance:deleteFile', (_e, { instanceId, folder = 'mods', fileName }) => {
  const safeFolder = sanitizeInstanceFolder(folder)
  const target = path.join(INSTANCES_DIR, instanceId, safeFolder, path.basename(fileName))
  if (fs.existsSync(target)) fs.unlinkSync(target)
  return true
})

ipcMain.handle('instance:uploadFiles', async (_e, { instanceId, folder = 'mods' }) => {
  try {
    const safeFolder = sanitizeInstanceFolder(folder)
    const dir = path.join(INSTANCES_DIR, instanceId, safeFolder)
    fs.mkdirSync(dir, { recursive: true })
    const filter =
      safeFolder === 'mods'
        ? [{ name: 'Minecraft Mod JARs', extensions: ['jar'] }]
        : safeFolder === 'shaders' || safeFolder === 'shaderpacks'
        ? [{ name: 'Shader Packs (.zip)', extensions: ['zip'] }]
        : [{ name: 'Resource Packs (.zip)', extensions: ['zip'] }]
    const result = await dialog.showOpenDialog(mainWindow || undefined, {
      title: `Add ${safeFolder} file(s)`,
      properties: ['openFile', 'multiSelections'],
      filters: [...filter, { name: 'All Supported', extensions: ['jar', 'zip'] }],
    })
    if (result.canceled || !result.filePaths?.length) return { ok: false, canceled: true, added: [] }
    const added = []
    for (const fp of result.filePaths) {
      const base = path.basename(fp)
      fs.copyFileSync(fp, path.join(dir, base))
      added.push(base)
    }
    return { ok: true, added }
  } catch (err) {
    return { ok: false, error: err.message, added: [] }
  }
})

ipcMain.handle('dialog:pickImage', async () => {
  const result = await dialog.showOpenDialog(mainWindow || undefined, {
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
ipcMain.handle('mc:versions', async (_e, includeSnapshots = false) => {
  const manifest = await fetchJson('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json')
  const filtered = (manifest.versions || []).filter((v) => includeSnapshots || v.type === 'release')
  return {
    latest: manifest.latest,
    versions: filtered.slice(0, 220).map((v) => ({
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

// Modrinth Search & Install (supports Mods, Resource Packs & Shaders!)
ipcMain.handle('modrinth:search', async (_e, { query = '', mcVersion = '', loader = 'fabric', projectType = 'mod', limit = 20 }) => {
  const safeType = ['mod', 'resourcepack', 'shader', 'modpack'].includes(projectType) ? projectType : 'mod'
  const facets = [[`project_type:${safeType}`]]
  if (safeType === 'mod' && loader && loader !== 'vanilla') facets.push([`categories:${loader}`])
  if (mcVersion) facets.push([`versions:${mcVersion}`])
  const url = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(query)}&limit=${limit}&facets=${encodeURIComponent(JSON.stringify(facets))}`
  const res = await fetchJson(url)
  return res.hits || []
})

ipcMain.handle('modrinth:installAsset', async (_e, { instanceId, slugOrId, mcVersion, projectType = 'resourcepack' }) => {
  const folder = projectType === 'shader' ? 'shaderpacks' : 'resourcepacks'
  const destDir = path.join(INSTANCES_DIR, instanceId, folder)
  fs.mkdirSync(destDir, { recursive: true })
  const versParam = mcVersion ? `?game_versions=${encodeURIComponent(JSON.stringify([mcVersion]))}` : ''
  let versions = await fetchJson(`https://api.modrinth.com/v2/project/${encodeURIComponent(slugOrId)}/version${versParam}`)
  if (!versions || !versions.length) {
    // Fallback to latest available pack version (most shaders/resourcepacks work across versions!)
    versions = await fetchJson(`https://api.modrinth.com/v2/project/${encodeURIComponent(slugOrId)}/version`)
  }
  if (!versions || !versions.length) throw new Error(`No downloadable file found for ${slugOrId}`)
  const primary = versions[0].files.find((f) => f.primary) || versions[0].files[0]
  if (!primary?.url) throw new Error(`Missing download URL for ${slugOrId}`)
  const dest = path.join(destDir, primary.filename)
  await downloadFile(primary.url, dest)
  return { ok: true, filename: primary.filename, folder }
})

ipcMain.handle('modrinth:install', async (_e, { instanceId, slugOrId, mcVersion, loader = 'fabric' }) => {
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  const added = await abyssToolkit.resolveWithDependencies(slugOrId, mcVersion, loader, modsDir, downloadFile)
  if (!added.length) {
    const loadersParam = encodeURIComponent(JSON.stringify([loader]))
    const versParam = encodeURIComponent(JSON.stringify([mcVersion]))
    const versions = await fetchJson(
      `https://api.modrinth.com/v2/project/${encodeURIComponent(slugOrId)}/version?loaders=${loadersParam}&game_versions=${versParam}`
    )
    if (!versions || versions.length === 0) {
      throw new Error(`No ${loader} build found for ${slugOrId} on ${mcVersion}`)
    }
    const primary = versions[0].files.find((f) => f.primary) || versions[0].files[0]
    return { filename: primary?.filename || slugOrId, addedCount: 0 }
  }
  return { filename: added[0], addedCount: added.length }
})

// Install Abyss Core 15-Mod FPS Pack + required deps + Wardrobe v1.2.1 dynamically for ANY Fabric MC version
ipcMain.handle('abyss:installFpsMods', async (_e, { instanceId, mcVersion }) => {
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  fs.mkdirSync(modsDir, { recursive: true })
  const installed = []
  const skipped = []
  const visitedDeps = new Set()

  for (let i = 0; i < CORE_FPS_SLUGS.length; i++) {
    const [slug, label] = CORE_FPS_SLUGS[i]
    sendEvent('fpsmods:progress', {
      current: i + 1,
      total: CORE_FPS_SLUGS.length + 1,
      label,
      status: `Installing ${label} + deps for MC ${mcVersion}...`,
    })
    try {
      const added = await abyssToolkit.resolveWithDependencies(slug, mcVersion, 'fabric', modsDir, downloadFile, visitedDeps)
      if (added.length > 0) installed.push(...added)
      else skipped.push(label)
    } catch {
      skipped.push(label)
    }
  }

  // Also install bundled/release Abyss Wardrobe v1.2.1 mod & sync active Skin/Cape
  sendEvent('fpsmods:progress', {
    current: CORE_FPS_SLUGS.length + 1,
    total: CORE_FPS_SLUGS.length + 1,
    label: 'Abyss Wardrobe',
    status: `Installing Abyss Wardrobe v1.8.0 (72 FREE 3D Cosmetics + Essentials UI) for MC ${mcVersion}...`,
  })
  await syncWardrobeAndMod({ id: instanceId, mcVersion, loader: 'fabric' }, loadConfig().settings || {}, true)
  installed.push('Abyss Wardrobe')

  return { installed, skipped }
})

// ===== Abyss Toolkit IPC (inspired by millida/launcher GPL-3.0) =====
ipcMain.handle('abyss:autoTune', async (_e, { instanceId }) => {
  const instDir = path.join(INSTANCES_DIR, instanceId)
  const totalRamMb = Math.floor(os.totalmem() / (1024 * 1024))
  return abyssToolkit.computeAutoTuning(instDir, totalRamMb)
})

ipcMain.handle('abyss:applyAutoTune', async (_e, { instanceId, ramMb, flags }) => {
  const cfg = loadConfig()
  const idx = (cfg.instances || []).findIndex((i) => i.id === instanceId)
  if (idx !== -1) {
    cfg.instances[idx].ramMb = ramMb
    cfg.instances[idx].jvmArgs = Array.isArray(flags) ? flags.join(' ') : String(flags || '')
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2))
  }
  return { ok: true, ramMb }
})

ipcMain.handle('abyss:fingerprintMods', async (_e, instanceId) => {
  const instDir = path.join(INSTANCES_DIR, instanceId)
  return abyssToolkit.fingerprintMods(instDir)
})

ipcMain.handle('abyss:checkModUpdates', async (_e, { instanceId, mcVersion, loader = 'fabric' }) => {
  const instDir = path.join(INSTANCES_DIR, instanceId)
  return abyssToolkit.checkModUpdates(instDir, mcVersion, loader)
})

ipcMain.handle('abyss:updateMod', async (_e, { instanceId, update }) => {
  const modsDir = path.join(INSTANCES_DIR, instanceId, 'mods')
  const dest = path.join(modsDir, update.newFilename)
  await downloadFile(update.url, dest)
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    const oldPath = path.join(modsDir, update.fileName)
    if (update.fileName !== update.newFilename && fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath)
    }
    return { ok: true }
  }
  return { ok: false }
})

ipcMain.handle('abyss:analyzeCrash', async (_e, { instanceId, mcVersion }) => {
  const instDir = path.join(INSTANCES_DIR, instanceId)
  const totalRamMb = Math.floor(os.totalmem() / (1024 * 1024))
  return abyssToolkit.analyzeCrashLogs(instDir, mcVersion, totalRamMb)
})

ipcMain.handle('abyss:applyCrashFix', async (_e, { instanceId, mcVersion, action }) => {
  const instDir = path.join(INSTANCES_DIR, instanceId)
  const modsDir = path.join(instDir, 'mods')
  fs.mkdirSync(modsDir, { recursive: true })
  if (action.kind === 'upgrade-wardrobe') {
    for (const f of fs.readdirSync(modsDir)) {
      if (f.startsWith(`abyss-wardrobe-${mcVersion}`) && f.endsWith('.jar') && !f.includes('-1.8.0.jar')) {
        try { fs.unlinkSync(path.join(modsDir, f)) } catch {}
      }
    }
    await syncWardrobeAndMod({ id: instanceId, mcVersion, loader: 'fabric' }, loadConfig().settings || {}, true)
    return { ok: true, message: 'Upgraded Abyss Wardrobe to v1.8.0!' }
  }
  if (action.kind === 'install-dep') {
    const added = await abyssToolkit.resolveWithDependencies(action.arg, mcVersion, 'fabric', modsDir, downloadFile)
    return { ok: added.length > 0, message: added.length ? `Installed ${action.arg} (+${added.length} files)!` : 'Already installed or unsupported.' }
  }
  if (action.kind === 'auto-tune') {
    const totalRamMb = Math.floor(os.totalmem() / (1024 * 1024))
    const tuned = abyssToolkit.computeAutoTuning(instDir, totalRamMb)
    const cfg = loadConfig()
    const idx = (cfg.instances || []).findIndex((i) => i.id === instanceId)
    if (idx !== -1) {
      cfg.instances[idx].ramMb = tuned.ramMb
      cfg.instances[idx].jvmArgs = tuned.flags.join(' ')
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2))
    }
    return { ok: true, message: `Applied ${tuned.ramMb} MB RAM + G1GC tuning!` }
  }
  if (action.kind === 'disable-mod') {
    const src = path.join(modsDir, action.arg)
    if (fs.existsSync(src)) {
      fs.renameSync(src, `${src}.disabled`)
      return { ok: true, message: `Disabled ${action.arg} (reversible).` }
    }
    return { ok: false, message: `File not found: ${action.arg}` }
  }
  return { ok: false, message: 'No automatic action for this entry.' }
})

ipcMain.handle('curseforge:search', async (_e, params) => {
  const apiKey = process.env.CURSEFORGE_API_KEY || (loadConfig().settings || {}).curseforgeApiKey || ''
  return abyssToolkit.searchCurseForge({ ...params, apiKey })
})

const WARDROBE_MOD_RELEASE_BASE = 'https://github.com/Abhayni/AbyssWardrobeMod/releases/download/v1.8.0'
const DEFAULT_PORTAL_URL = 'https://pxevwfkhrlesfsllsoqm.supabase.co/functions/v1/abyss-api'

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

function writeCosmeticsManifest(wardrobeDir, manifest) {
  if (!manifest || !manifest.equipped) return
  try {
    fs.mkdirSync(wardrobeDir, { recursive: true })
    const payload = {
      abyssId: manifest.abyssId || '',
      abyss_id: manifest.abyssId || '',
      username: manifest.username || '',
      portalUrl: manifest.portalUrl || DEFAULT_PORTAL_URL,
      backend_url: manifest.portalUrl || DEFAULT_PORTAL_URL,
      equipped: manifest.equipped || {},
      updatedAt: new Date().toISOString(),
    }
    const json = JSON.stringify(payload, null, 2)
    fs.writeFileSync(path.join(wardrobeDir, 'cosmetics_manifest.json'), json)
    fs.writeFileSync(path.join(wardrobeDir, 'cosmetics.json'), json)
  } catch {}
}

ipcMain.handle('wardrobe:syncCosmetics', async (_e, manifest) => {
  try {
    if (!fs.existsSync(INSTANCES_DIR)) return { ok: true, count: 0 }
    const entries = fs.readdirSync(INSTANCES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory())
    let count = 0
    for (const d of entries) {
      const wardrobeDir = path.join(INSTANCES_DIR, d.name, 'abyss_wardrobe')
      writeCosmeticsManifest(wardrobeDir, manifest)
      // Also mirror equipped cape PNG into active_cape.png if user equipped a portal vortex/void cape
      const eqCape = manifest?.equipped?.cape
      if (eqCape === 'cape_abyss_vortex' || eqCape === 'cape_abyss_void') {
        const src = getCapeSourcePath(eqCape === 'cape_abyss_vortex' ? 'abyss_vortex' : 'abyss_void')
        if (src) {
          try { fs.copyFileSync(src, path.join(wardrobeDir, 'active_cape.png')) } catch {}
        }
      }
      count++
    }
    return { ok: true, count }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

async function syncWardrobeAndMod(instance, settings, includeModJar = false, cosmeticsManifest = null) {
  try {
    const instRoot = path.join(INSTANCES_DIR, instance.id)
    const wardrobeDir = path.join(instRoot, 'abyss_wardrobe')
    fs.mkdirSync(path.join(wardrobeDir, 'skins'), { recursive: true })
    fs.mkdirSync(path.join(wardrobeDir, 'capes'), { recursive: true })

    // 0. Write 3D cosmetics manifest for AbyssWardrobeMod v1.3.0
    if (cosmeticsManifest) {
      writeCosmeticsManifest(wardrobeDir, cosmeticsManifest)
    }

    // 1. Export active skin PNG (or clear stale file if reset to default)
    const skinDest = path.join(wardrobeDir, 'active_skin.png')
    let hasSkin = false
    if (settings.customSkinData) {
      hasSkin = writeDataUrlToFile(settings.customSkinData, skinDest)
    } else if (fs.existsSync(skinDest)) {
      try { fs.unlinkSync(skinDest) } catch {}
    }

    // 2. Export active cape PNG (or clear stale file if disabled/none)
    const capeDest = path.join(wardrobeDir, 'active_cape.png')
    let hasCape = false
    if (settings.showCape !== false) {
      if (settings.customCapeData) {
        hasCape = writeDataUrlToFile(settings.customCapeData, capeDest)
      } else {
        const eqCape = cosmeticsManifest?.equipped?.cape
        const presetId = eqCape === 'cape_abyss_vortex' ? 'abyss_vortex'
          : (eqCape === 'cape_abyss_void' && !settings.capePreset ? 'abyss_void' : settings.capePreset)
        const src = getCapeSourcePath(presetId)
        if (src) {
          fs.copyFileSync(src, capeDest)
          hasCape = true
        } else if (fs.existsSync(capeDest)) {
          try { fs.unlinkSync(capeDest) } catch {}
        }
      }
    } else if (fs.existsSync(capeDest)) {
      try { fs.unlinkSync(capeDest) } catch {}
    }

    // 3. Write config.json (enable all 3D cosmetics by default!)
    const cfgPath = path.join(wardrobeDir, 'config.json')
    let existing = null
    if (fs.existsSync(cfgPath)) {
      try { existing = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) } catch {}
    }
    const autoSync = existing ? existing.autoSyncLauncher !== false : true
    const nextCfg = existing || {}
    nextCfg.autoSyncLauncher = autoSync
    if (nextCfg.wingsEnabled === undefined) nextCfg.wingsEnabled = true
    if (nextCfg.headCosmeticsEnabled === undefined) nextCfg.headCosmeticsEnabled = true
    if (nextCfg.petEnabled === undefined) nextCfg.petEnabled = true
    if (nextCfg.backEnabled === undefined) nextCfg.backEnabled = true
    if (nextCfg.particlesEnabled === undefined) nextCfg.particlesEnabled = true
    const modModel = settings.skinModel === 'slim' ? 'slim' : settings.skinModel === 'default' ? 'classic' : 'auto'
    if (autoSync || !existing) {
      nextCfg.skinEnabled = Boolean(hasSkin)
      nextCfg.capeEnabled = Boolean(settings.showCape !== false && hasCape)
      nextCfg.selectedSkin = hasSkin ? 'launcher' : 'default'
      nextCfg.selectedCape = (settings.showCape !== false && hasCape) ? 'launcher' : 'none'
      nextCfg.skinModel = modModel
    }
    fs.writeFileSync(cfgPath, JSON.stringify(nextCfg, null, 2))

    // 4. Only install Abyss Wardrobe Fabric mod JAR when explicitly requested via Abyss Core button
    if (includeModJar && instance.loader === 'fabric') {
      const modsDir = path.join(instRoot, 'mods')
      fs.mkdirSync(modsDir, { recursive: true })
      const jarName = `abyss-wardrobe-${instance.mcVersion}-1.8.0.jar`
      const existingJars = fs.readdirSync(modsDir).filter((f) => f.startsWith(`abyss-wardrobe-${instance.mcVersion}`) && f.endsWith('.jar'))
      const hasLatest = existingJars.includes(jarName)
      if (!hasLatest) {
        const localAsset = path.join(__dirname, `../dist/assets/mods/${jarName}`)
        const destJar = path.join(modsDir, jarName)
        try {
          if (fs.existsSync(localAsset)) {
            fs.copyFileSync(localAsset, destJar)
          } else {
            sendEvent('launch:log', `[Abyss] Downloading Abyss Wardrobe v1.8.0 (${jarName})...`)
            await downloadFile(`${WARDROBE_MOD_RELEASE_BASE}/${jarName}`, destJar)
          }
          // Replace older wardrobe jar cleanly once new version downloaded successfully
          for (const old of existingJars) {
            try { fs.unlinkSync(path.join(modsDir, old)) } catch {}
          }
          sendEvent('launch:log', `[Abyss] Installed ${jarName} — 72 FREE 3D Cosmetics & Essentials UI ready! Press [K] in-game.`)
        } catch (err) {
          sendEvent('launch:log', `[Abyss] Wardrobe v1.8.0 download skipped: ${err.message}`)
        }
      }
    }
  } catch (err) {
    sendEvent('launch:log', `[Abyss] Wardrobe sync warning: ${err.message}`)
  }
}

// Auto-find compatible Java for any MC version
ipcMain.handle('java:autoFind', async (_e, mcVersion = '1.21.4') => {
  const needed = javaManager.javaMajorForMc(mcVersion)
  const cfg = loadConfig()
  const info = await javaManager.autoFindJava(needed, cfg.settings?.javaPath, RUNTIMES_ROOT)
  return { ...info, requiredMajor: needed }
})

// One-click Adoptium Temurin JDK installer
ipcMain.handle('java:install', async (_e, major = 21) => {
  try {
    const info = await javaManager.installAdoptiumJava(Number(major), RUNTIMES_ROOT, (msg, pct) => {
      sendEvent('launch:log', `[Java] ${msg}`)
      sendEvent('launch:status', { phase: 'preparing', message: msg, percent: pct })
    })
    sendEvent('launch:status', { phase: 'idle', message: `Java ${major} installed!`, percent: 0 })
    const cfg = loadConfig()
    cfg.settings = { ...(cfg.settings || {}), javaPath: info.path }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2))
    return { ok: true, ...info }
  } catch (err) {
    sendEvent('launch:log', `[ERROR] Java ${major} install failed: ${err.message}`)
    sendEvent('launch:status', { phase: 'error', message: err.message, percent: 0 })
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('game:stop', async () => {
  if (activeLauncherProcess) {
    try { activeLauncherProcess.kill() } catch {}
    activeLauncherProcess = null
    sendEvent('launch:status', { phase: 'idle', message: 'Game stopped', percent: 0 })
    sendEvent('launch:log', '[Abyss] Stopped running Minecraft process.')
    return { ok: true }
  }
  return { ok: false }
})

function writeEssentialsSession(instRoot, portalSession) {
  try {
    const rawUrl = String(portalSession?.portalUrl || '').trim().replace(/\/+$/, '')
    const rawTok = String(portalSession?.token || '').trim()
    if (!rawUrl || !rawUrl.startsWith('https://') || !rawTok || rawTok.length > 8192) return false
    const payload = JSON.stringify({ portalUrl: rawUrl, token: rawTok }, null, 2)
    // Shared launcher session across all instances (~/.abysslauncher/session.json)
    fs.mkdirSync(DATA_ROOT, { recursive: true })
    fs.writeFileSync(SHARED_SESSION_FILE, payload, { mode: 0o600 })
    try { fs.chmodSync(SHARED_SESSION_FILE, 0o600) } catch {}
    // Instance-local session (<instance>/abyss_essentials/session.json)
    if (instRoot) {
      const instEssDir = path.join(instRoot, 'abyss_essentials')
      const instSessFile = path.join(instEssDir, 'session.json')
      fs.mkdirSync(instEssDir, { recursive: true })
      fs.writeFileSync(instSessFile, payload, { mode: 0o600 })
      try { fs.chmodSync(instSessFile, 0o600) } catch {}
    }
    return true
  } catch (err) {
    sendEvent('launch:log', `[Abyss] Session handoff warning: ${err.message}`)
    return false
  }
}

ipcMain.handle('session:clear', async () => {
  try {
    if (fs.existsSync(SHARED_SESSION_FILE)) fs.unlinkSync(SHARED_SESSION_FILE)
    if (fs.existsSync(INSTANCES_DIR)) {
      for (const id of fs.readdirSync(INSTANCES_DIR)) {
        const f = path.join(INSTANCES_DIR, id, 'abyss_essentials', 'session.json')
        try { if (fs.existsSync(f)) fs.unlinkSync(f) } catch {}
      }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

// Launch Minecraft Java (Vanilla & Fabric) with real Java auto-detection, JAR verification & shared cache
ipcMain.handle('game:launch', async (_e, { instance, account, settings, cosmeticsManifest, portalSession }) => {
  try {
    if (!instance || !instance.mcVersion) {
      throw new Error('No Minecraft instance selected')
    }
    const instRoot = path.join(INSTANCES_DIR, instance.id)
    fs.mkdirSync(instRoot, { recursive: true })
    fs.mkdirSync(SHARED_ROOT, { recursive: true })
    const versionsRoot = path.join(SHARED_ROOT, 'versions')
    fs.mkdirSync(versionsRoot, { recursive: true })

    sendEvent('launch:log', `[Abyss] Preparing ${instance.name} (MC ${instance.mcVersion} • ${instance.loader})...`)
    sendEvent('launch:status', { phase: 'preparing', message: 'Checking Java runtime...', percent: 5 })

    // 1. Auto-detect compatible Java major (8 / 17 / 21 / 25)
    const requiredMajor = javaManager.javaMajorForMc(instance.mcVersion)
    const javaInfo = await javaManager.autoFindJava(requiredMajor, settings?.javaPath, RUNTIMES_ROOT)
    if (!javaInfo.ok) {
      throw new Error(
        `Java ${requiredMajor} not found for MC ${instance.mcVersion}. Open Settings → Click "Install Java ${requiredMajor}"!`
      )
    }
    if (requiredMajor >= 17 && javaInfo.major > 0 && javaInfo.major < requiredMajor) {
      throw new Error(
        `MC ${instance.mcVersion} needs Java ${requiredMajor}+ (found Java ${javaInfo.major}). Open Settings → "Install Java ${requiredMajor}"!`
      )
    }
    sendEvent('launch:log', `[Abyss] Using Java ${javaInfo.major}: ${javaInfo.path} (${javaInfo.version})`)

    // 2. Sync active Skin, Abyss Cape PNG & 3D cosmetics manifest cleanly
    await syncWardrobeAndMod(instance, settings || {}, false, cosmeticsManifest || null)

    // 2b. Hand off launcher portal session (URL + token ONLY, never password) to AbyssEssentials
    if (portalSession?.token) {
      const ok = writeEssentialsSession(instRoot, portalSession)
      if (ok) sendEvent('launch:log', '[Abyss] Synced launcher login session to Abyss Essentials (single-login handoff).')
    }

    // 3. Resolve Fabric profile JSON (if Fabric)
    let versionObj = { number: instance.mcVersion, type: 'release' }
    let customId = null
    if (instance.loader === 'fabric') {
      sendEvent('launch:status', { phase: 'fabric', message: `Resolving Fabric loader for ${instance.mcVersion}...`, percent: 10 })
      let loaderVer = instance.loaderVersion
      if (!loaderVer || loaderVer === 'latest') {
        const loaders = await fetchJson(
          `https://meta.fabricmc.net/v2/versions/loader/${encodeURIComponent(instance.mcVersion)}`
        )
        if (!loaders || !loaders.length) throw new Error(`No Fabric loader available for MC ${instance.mcVersion}`)
        const stable = loaders.find((l) => l.loader?.stable) || loaders[0]
        loaderVer = stable.loader.version
      }
      customId = `fabric-loader-${loaderVer}-${instance.mcVersion}`
      const versionJsonDir = path.join(versionsRoot, customId)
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

    // 4. CRITICAL FIX: Ensure Mojang vanilla JSON + client JAR exist (AND copied to Fabric customId.jar!)
    const mcJarPath = await javaManager.ensureVanillaFiles(
      instance.mcVersion,
      versionsRoot,
      customId,
      (msg, pct) => {
        sendEvent('launch:log', `[Abyss] ${msg}`)
        sendEvent('launch:status', { phase: 'downloading', message: msg, percent: pct })
      }
    )

    // 5. Sanitize JVM arguments so duplicate/typo -Xmx/-Xms never collide with memory.max
    //    AND ensure Minecraft multiplayer networking works reliably on dual-stack IPv4/IPv6 ISPs (e.g. Jio/Airtel)
    const rawCustomArgs = javaManager.sanitizeJvmArgs(instance.jvmArgs)
      .filter((arg) => arg !== '--disableMultiplayer' && arg !== '--disableChat' && arg !== '--demo')
    const hasArgPrefix = (prefix) => rawCustomArgs.some((a) => String(a).startsWith(prefix))
    const networkArgs = []
    if (!hasArgPrefix('-Djava.net.preferIPv4Stack=')) networkArgs.push('-Djava.net.preferIPv4Stack=true')
    if (!hasArgPrefix('-Djava.net.preferIPv6Addresses=')) networkArgs.push('-Djava.net.preferIPv6Addresses=false')
    if (!hasArgPrefix('-Djava.net.useSystemProxies=')) networkArgs.push('-Djava.net.useSystemProxies=false')
    // Ensure Mojang/Yggdrasil session check never hangs offline DNS lookups unnecessarily
    const customArgs = [...networkArgs, ...rawCustomArgs]
    const maxRamMb = Math.max(1536, Math.min(12288, Number(instance.ramMb) || 3584))
    const minRamMb = Math.min(512, maxRamMb)

    // 6. CRITICAL FIX: Strip Windows global _JAVA_OPTIONS / JAVA_TOOL_OPTIONS / JDK_JAVA_OPTIONS
    //    (e.g. `_JAVA_OPTIONS=-Xmx512M` crashes Minecraft immediately with exit code 1!)
    const ignoreJavaEnv = settings?.ignoreJavaEnvVars !== false
    const envBackup = {}
    if (ignoreJavaEnv) {
      for (const key of ['_JAVA_OPTIONS', 'JAVA_TOOL_OPTIONS', 'JDK_JAVA_OPTIONS']) {
        if (process.env[key]) {
          envBackup[key] = process.env[key]
          sendEvent('launch:log', `[Abyss] Bypassed conflicting ${key}="${process.env[key]}" so your instance RAM (${maxRamMb} MB) applies properly!`)
          delete process.env[key]
        }
      }
    }

    // 7. CRITICAL FIX: Replace broken MCLC Authenticator.getAuth() (which cached a DNS v3 UUID
    //    and sent meta.type='mojang' + fake session token) with Mojang-spec OfflinePlayer UUID
    //    so LAN & online-mode=false multiplayer servers connect cleanly with consistent player data!
    const playerName = String(account?.username || 'Player').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Player'
    const playerUuid = offlineUuid(playerName)
    const auth = {
      access_token: '0',
      client_token: '0',
      uuid: playerUuid,
      name: playerName,
      user_properties: '{}',
      meta: {
        type: 'legacy',
        xuid: '0',
        clientId: '0',
        demo: false,
      },
    }
    sendEvent('launch:log', `[Abyss] Multiplayer networking ready (IPv4 forced, system proxy bypass, player=${playerName}, uuid=${playerUuid})`)
    sendEvent('launch:log', `[Abyss] Tip: Offline/Abyss accounts join LAN & online-mode=false servers. If a server times out, allow Java (${javaInfo.path}) in Windows Firewall.`)
    const launcher = new Client()
    const opts = {
      authorization: auth,
      root: SHARED_ROOT,
      version: versionObj,
      javaPath: javaInfo.path,
      memory: {
        max: `${maxRamMb}M`,
        min: `${minRamMb}M`,
      },
      window: {
        width: Number(instance.width) || 1280,
        height: Number(instance.height) || 720,
        fullscreen: Boolean(instance.fullscreen),
      },
      customArgs,
      overrides: {
        detached: false,
        gameDirectory: instRoot,
        minecraftJar: mcJarPath,
        maxSockets: 16,
      },
    }

    launcher.on('debug', (e) => sendEvent('launch:log', `[DEBUG] ${e}`))
    launcher.on('data', (e) => sendEvent('launch:log', String(e).trim()))
    launcher.on('progress', (p) => {
      const pct = p.total > 0 ? Math.min(98, Math.round((p.task / p.total) * 100)) : 50
      sendEvent('launch:status', {
        phase: 'downloading',
        message: `Downloading ${p.type || 'assets'} (${p.task}/${p.total})`,
        percent: pct,
      })
    })
    launcher.on('close', (code) => {
      activeLauncherProcess = null
      if (code && code !== 0) {
        sendEvent('launch:status', { phase: 'error', message: `Minecraft exited with error code ${code}. Open Console or Crash Doctor.`, percent: 0 })
      } else {
        sendEvent('launch:status', { phase: 'idle', message: 'Ready', percent: 0 })
      }
      sendEvent('launch:log', `[Abyss] Minecraft exited with code ${code}`)
    })

    sendEvent('launch:status', { phase: 'starting', message: `Launching MC ${instance.mcVersion}...`, percent: 94 })
    let proc = null
    try {
      proc = await launcher.launch(opts)
    } finally {
      // Restore original process env inside Electron only after child process has spawned (or failed)
      for (const [k, v] of Object.entries(envBackup)) {
        process.env[k] = v
      }
    }
    if (!proc) {
      throw new Error('Minecraft process did not start — check Java & Live Console logs.')
    }
    proc.on?.('error', (err) => {
      sendEvent('launch:log', `[ERROR] Process spawn error: ${err.message}`)
      sendEvent('launch:status', { phase: 'error', message: `Failed to start Java: ${err.message}`, percent: 0 })
    })
    activeLauncherProcess = proc
    sendEvent('launch:status', { phase: 'running', message: `Running ${instance.name}`, percent: 100 })
    if (settings?.closeOnLaunch && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.minimize()
    }
    return { ok: true, javaPath: javaInfo.path, javaMajor: javaInfo.major, bypassedEnv: Object.keys(envBackup) }
  } catch (err) {
    sendEvent('launch:log', `[ERROR] ${err.message}`)
    sendEvent('launch:status', { phase: 'error', message: err.message, percent: 0 })
    return { ok: false, error: err.message }
  }
})
