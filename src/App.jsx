import { useState, useEffect, useRef } from 'react'
import { X, Terminal } from 'lucide-react'
import ParticleCanvas from './components/ParticleCanvas'
import LeftNavRail from './components/LeftNavRail'
import TitleBar from './components/TitleBar'
import QuickStudioModal from './components/QuickStudioModal'
import InstanceSwitcherModal from './components/InstanceSwitcherModal'
import HomePage from './pages/HomePage'
import InstancesPage from './pages/InstancesPage'
import ModsPage from './pages/ModsPage'
import WardrobePage from './pages/WardrobePage'
import FriendsPage from './pages/FriendsPage'
import SettingsPage from './pages/SettingsPage'
import { ecoApi, connectEcoSocket, getEcoToken, setEcoToken } from './lib/abyssEcosystem'
import { WALLPAPER_PRESETS } from './data/presets'

const FALLBACK_CONFIG = {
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
    defaultRamMb: 4096,
    closeOnLaunch: false,
  },
  accounts: [{ id: 'offline-player', username: 'Player', type: 'offline', uuid: '00000000-0000-3000-8000-000000000000' }],
  activeAccountId: 'offline-player',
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
      fpsModsInstalled: false,
    },
  ],
  activeInstanceId: 'inst-1-21-4-fabric',
}

function getGreeting() {
  const now = new Date()
  if (now.getMonth() === 11 && now.getDate() >= 20 && now.getDate() <= 27) return 'Merry Christmas!'
  if (now.getMonth() === 0 && now.getDate() <= 3) return 'Happy New Year!'
  return 'Abyss Launcher'
}

export default function App() {
  const [config, setConfig] = useState(FALLBACK_CONFIG)
  const [systemInfo, setSystemInfo] = useState(null)
  const [activePage, setActivePage] = useState('home')
  const [selectedEditId, setSelectedEditId] = useState(null)
  const [showQuickStudio, setShowQuickStudio] = useState(false)
  const [showInstanceSwitcher, setShowInstanceSwitcher] = useState(false)
  const [consoleOpen, setConsoleOpen] = useState(false)
  const [logs, setLogs] = useState(['[Abyss] Ready. Select an instance and hit PLAY.'])
  const [launchStatus, setLaunchStatus] = useState({ phase: 'idle', message: 'Ready', percent: 0 })
  const [fpsProgress, setFpsProgress] = useState(null)
  const logEndRef = useRef(null)

  // Built-in Abyss Ecosystem live state (shared by Wardrobe & Friends pages)
  const [ecoUser, setEcoUser] = useState(null)
  const [ecoWs, setEcoWs] = useState(false)
  const [ecoCatalog, setEcoCatalog] = useState([])
  const [ecoFriends, setEcoFriends] = useState([])
  const [ecoIncoming, setEcoIncoming] = useState([])
  const [ecoOutgoing, setEcoOutgoing] = useState([])
  const [ecoMsgs, setEcoMsgs] = useState({})
  const [ecoNotifs, setEcoNotifs] = useState([])
  const [ecoUnreadNotifs, setEcoUnreadNotifs] = useState(0)
  const ecoSockRef = useRef(null)
  const ecoUserIdRef = useRef(null)
  useEffect(() => { ecoUserIdRef.current = ecoUser?.id || null }, [ecoUser?.id])

  const ecoRefresh = async () => {
    try {
      const cat = await ecoApi.catalog()
      setEcoCatalog(cat.items || [])
    } catch {}
    if (!getEcoToken()) return
    try {
      const [meRes, inv, fr, rq, nt] = await Promise.all([
        ecoApi.me(),
        ecoApi.inventory(),
        ecoApi.friends(),
        ecoApi.requests(),
        ecoApi.notifications(),
      ])
      setEcoUser({ ...meRes.user, coins: inv.coins, ownedCosmetics: inv.ownedCosmetics, equipped: inv.equipped, favorites: inv.favorites, loadouts: inv.loadouts })
      setEcoCatalog(inv.catalog || [])
      setEcoFriends(fr.friends || [])
      setEcoIncoming(rq.incoming || [])
      setEcoOutgoing(rq.outgoing || [])
      setEcoNotifs(nt.notifications || [])
      setEcoUnreadNotifs(nt.unread || 0)
    } catch {}
  }

  const ecoAttach = (tok) => {
    ecoSockRef.current?.()
    ecoSockRef.current = connectEcoSocket(
      tok,
      (env) => {
        if (env.event === 'message:new' && env.data?.message) {
          const m = env.data.message
          const meId = ecoUserIdRef.current
          const peerId = meId && m.fromId === meId ? m.toId : m.fromId
          setEcoMsgs((prev) => {
            const list = prev[peerId] || []
            if (list.some((x) => x.id === m.id)) return prev
            return { ...prev, [peerId]: [...list, m] }
          })
          ecoRefresh()
        } else if (['friend:request', 'friend:accepted', 'friend:removed', 'presence:update', 'cosmetics:equipped', 'cosmetics:inventory', 'cosmetics:favorites', 'cosmetics:gifted', 'notification:new', 'message:read'].includes(env.event)) {
          ecoRefresh()
        }
      },
      (ok) => setEcoWs(ok)
    )
  }

  useEffect(() => {
    ecoRefresh()
    const tok = getEcoToken()
    if (tok) ecoAttach(tok)
    return () => ecoSockRef.current?.()
  }, [])

  const eco = {
    user: ecoUser,
    wsConnected: ecoWs,
    catalog: ecoCatalog,
    friends: ecoFriends,
    incoming: ecoIncoming,
    outgoing: ecoOutgoing,
    messagesByPeer: ecoMsgs,
    notifications: ecoNotifs,
    unreadNotifs: ecoUnreadNotifs,
    refresh: ecoRefresh,
    login: async (u, p) => {
      const res = await ecoApi.login(u, p)
      setEcoToken(res.token)
      setEcoUser(res.user)
      ecoAttach(res.token)
      await ecoRefresh()
    },
    register: async (u, p) => {
      const res = await ecoApi.register(u, p)
      setEcoToken(res.token)
      setEcoUser(res.user)
      ecoAttach(res.token)
      await ecoRefresh()
    },
    logout: async () => {
      try { await ecoApi.logout() } catch {}
      ecoSockRef.current?.()
      setEcoToken(null)
      setEcoUser(null)
      setEcoWs(false)
      setEcoFriends([])
      setEcoIncoming([])
      setEcoOutgoing([])
      setEcoMsgs({})
      setEcoNotifs([])
      setEcoUnreadNotifs(0)
    },
    openChat: async (peerId) => {
      const res = await ecoApi.messages(peerId)
      setEcoMsgs((prev) => ({ ...prev, [peerId]: res.messages || [] }))
      await ecoApi.markRead(peerId).catch(() => {})
      await ecoRefresh()
    },
    sendMessage: async (peerId, body) => {
      const res = await ecoApi.sendMessage(peerId, body)
      setEcoMsgs((prev) => {
        const list = prev[peerId] || []
        if (list.some((x) => x.id === res.message.id)) return prev
        return { ...prev, [peerId]: [...list, res.message] }
      })
    },
    buyCosmetic: async (id) => { await ecoApi.buy(id); await ecoRefresh() },
    equipCosmetic: async (slot, id) => { await ecoApi.equip(slot, id); await ecoRefresh() },
    toggleFavorite: async (id) => { await ecoApi.favorite(id); await ecoRefresh() },
    giftCosmetic: async (uid, id) => { await ecoApi.gift(uid, id); await ecoRefresh() },
  }
  const socialBadge = ecoIncoming.length + ecoFriends.reduce((s, f) => s + (f.unreadCount || 0), 0)

  useEffect(() => {
    const api = window.abyssAPI
    if (!api) return
    api.loadConfig().then((c) => { if (c) setConfig(c) })
    api.getSystemInfo().then((s) => { if (s) setSystemInfo(s) })
    const offLog = api.onLaunchLog((line) => {
      setLogs((prev) => [...prev.slice(-240), line])
    })
    const offStatus = api.onLaunchStatus((st) => setLaunchStatus(st))
    const offFps = api.onFpsModsProgress((p) => setFpsProgress(p))
    return () => { offLog?.(); offStatus?.(); offFps?.() }
  }, [])

  useEffect(() => {
    if (consoleOpen) logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs, consoleOpen])

  const persist = (next) => {
    setConfig(next)
    window.abyssAPI?.saveConfig?.(next)
  }

  const updateSettings = (patch) => {
    persist({ ...config, settings: { ...config.settings, ...patch } })
  }

  const activeInstance = config.instances.find((i) => i.id === config.activeInstanceId) || config.instances[0]
  const activeAccount = config.accounts.find((a) => a.id === config.activeAccountId) || config.accounts[0]

  const handleCreateInstance = (inst) => {
    persist({ ...config, instances: [...config.instances, inst], activeInstanceId: inst.id })
  }

  const handleUpdateInstance = (id, patch) => {
    persist({
      ...config,
      instances: config.instances.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    })
  }

  const handleDeleteInstance = (id) => {
    const nextList = config.instances.filter((i) => i.id !== id)
    persist({
      ...config,
      instances: nextList,
      activeInstanceId: config.activeInstanceId === id ? (nextList[0]?.id || null) : config.activeInstanceId,
    })
  }

  const handleAddAccount = async (username) => {
    const uuid = (await window.abyssAPI?.offlineUuid?.(username)) || `00000000-0000-3000-8000-${Date.now().toString().slice(-12)}`
    const acc = { id: `offline-${Date.now()}`, username, type: 'offline', uuid }
    persist({ ...config, accounts: [...config.accounts, acc], activeAccountId: acc.id })
  }

  const handleDeleteAccount = (id) => {
    const next = config.accounts.filter((a) => a.id !== id)
    persist({ ...config, accounts: next, activeAccountId: config.activeAccountId === id ? next[0]?.id : config.activeAccountId })
  }

  const handleInstallFpsMods = async (inst) => {
    if (!window.abyssAPI?.installFpsMods) {
      setLogs((prev) => [...prev, `[Abyss] Preview mode: would install 15 FPS mods for ${inst.mcVersion}.`])
      setConsoleOpen(true)
      return
    }
    setConsoleOpen(true)
    setLogs((prev) => [...prev, `[Abyss] Installing 15 Modrinth Fabric FPS mods for ${inst.mcVersion}...`])
    const res = await window.abyssAPI.installFpsMods({ instanceId: inst.id, mcVersion: inst.mcVersion })
    setFpsProgress(null)
    setLogs((prev) => [
      ...prev,
      `[Abyss] Installed ${res.installed.length} mods (${res.installed.join(', ')})` +
        (res.skipped.length ? ` | Skipped: ${res.skipped.join(', ')}` : ''),
    ])
    if (res.installed.length > 0) handleUpdateInstance(inst.id, { fpsModsInstalled: true })
  }

  const handleLaunch = async (inst = activeInstance) => {
    if (!inst) return
    if (!window.abyssAPI?.launchGame) {
      setConsoleOpen(true)
      setLogs((prev) => [...prev, `[Abyss] Web preview mode — download the PC executable (.exe / .AppImage) to launch Minecraft ${inst.mcVersion}.`])
      return
    }
    setLogs((prev) => [...prev, `[Abyss] Launching ${inst.name} as ${activeAccount?.username || 'Player'}...`])
    try {
      const res = await window.abyssAPI.launchGame({
        instance: inst,
        account: activeAccount,
        settings: config.settings,
      })
      if (!res?.ok) {
        if (res?.error) {
          setLaunchStatus({ phase: 'error', message: res.error, percent: 0 })
        }
        setConsoleOpen(true)
      }
    } catch (err) {
      const msg = err?.message || String(err)
      setLaunchStatus({ phase: 'error', message: msg, percent: 0 })
      setLogs((prev) => [...prev, `[ERROR] ${msg}`])
      setConsoleOpen(true)
    }
  }

  const wp = WALLPAPER_PRESETS.find((w) => w.id === config.settings.wallpaper) || WALLPAPER_PRESETS[0]
  const bgStyle = config.settings.customWallpaperData
    ? { backgroundImage: `url(${config.settings.customWallpaperData})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : wp.image
    ? { backgroundImage: `url(${wp.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: wp.gradient }

  const pageTitle =
    activePage === 'home' ? getGreeting() :
    activePage === 'instances' ? 'Instances' :
    activePage === 'mods' ? 'Mods & Abyss Pack' :
    activePage === 'wardrobe' ? 'Cosmetics & Wardrobe' :
    activePage === 'friends' ? 'Friends & Chat' :
    'Settings'

  return (
    <div className="relative h-screen w-screen overflow-hidden flex text-slate-100" style={bgStyle}>
      {/* Subtle dark vignette for crisp legibility */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            activePage === 'home'
              ? 'linear-gradient(180deg, rgba(4,8,18,0.42) 0%, rgba(4,8,18,0) 20%, rgba(4,8,18,0) 70%, rgba(4,8,18,0.62) 100%)'
              : 'rgba(5, 9, 20, 0.72)',
          backdropFilter: activePage === 'home' ? 'none' : 'blur(6px)',
        }}
      />

      {/* Live Particle Animation Layer */}
      <ParticleCanvas effect={config.settings.particleEffect} />

      {/* Slim Frosted-Glass Left Navigation Rail */}
      <LeftNavRail
        activePage={activePage}
        onNavigate={setActivePage}
        onOpenFiles={() => window.abyssAPI?.openFolder?.('')}
        socialBadge={socialBadge}
      />

      {/* Main Content Column */}
      <div className="relative z-20 flex-1 flex flex-col min-w-0 overflow-hidden">
        <TitleBar
          title={pageTitle}
          onOpenFiles={() => window.abyssAPI?.openFolder?.('')}
          onOpenQuickStudio={() => setShowQuickStudio(true)}
          onToggleConsole={() => setConsoleOpen((v) => !v)}
          consoleOpen={consoleOpen}
        />

        {activePage === 'home' && (
          <HomePage
            activeInstance={activeInstance}
            activeAccount={activeAccount}
            settings={config.settings}
            launchStatus={launchStatus}
            onOpenInstanceSwitcher={() => setShowInstanceSwitcher(true)}
            onOpenInstanceSettings={(id) => { setSelectedEditId(id); setActivePage('instances') }}
            onPlay={() => handleLaunch(activeInstance)}
            onStop={() => window.abyssAPI?.stopGame?.()}
            onOpenWardrobe={() => setActivePage('wardrobe')}
            onOpenMods={() => setActivePage('mods')}
            onOpenFriends={() => setActivePage('friends')}
            onOpenConsole={() => setConsoleOpen(true)}
            onOpenSettings={() => setActivePage('settings')}
          />
        )}

        {activePage === 'instances' && (
          <InstancesPage
            instances={config.instances}
            activeInstanceId={config.activeInstanceId}
            selectedEditId={selectedEditId}
            systemRamMb={systemInfo?.totalRamMb || 8192}
            onSelectActive={(id) => persist({ ...config, activeInstanceId: id })}
            onCreateInstance={handleCreateInstance}
            onUpdateInstance={handleUpdateInstance}
            onDeleteInstance={handleDeleteInstance}
            onLaunch={handleLaunch}
            onInstallFpsMods={handleInstallFpsMods}
            onOpenFolder={(sub) => window.abyssAPI?.openFolder?.(sub)}
          />
        )}

        {activePage === 'mods' && (
          <ModsPage
            activeInstance={activeInstance}
            fpsProgress={fpsProgress}
            onInstallFpsMods={handleInstallFpsMods}
          />
        )}

        {activePage === 'wardrobe' && (
          <WardrobePage
            settings={config.settings}
            accounts={config.accounts}
            activeAccountId={config.activeAccountId}
            onUpdateSettings={updateSettings}
            onAddAccount={handleAddAccount}
            onSelectAccount={(id) => persist({ ...config, activeAccountId: id })}
            onDeleteAccount={handleDeleteAccount}
            eco={eco}
            onOpenFriends={() => setActivePage('friends')}
          />
        )}

        {activePage === 'friends' && (
          <FriendsPage eco={eco} />
        )}

        {activePage === 'settings' && (
          <SettingsPage
            settings={config.settings}
            systemInfo={systemInfo}
            onUpdateSettings={updateSettings}
          />
        )}

        {/* Collapsible Live Console Drawer */}
        {consoleOpen && (
          <div className="mx-5 mb-4 glass-panel rounded-2xl p-3 h-44 flex flex-col shrink-0 page-enter">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                <Terminal className="w-3.5 h-3.5" />
                Live Console & Installer Log
                {fpsProgress && (
                  <span className="text-[10px] font-semibold text-emerald-300">
                    • {fpsProgress.status} ({fpsProgress.current}/{fpsProgress.total})
                  </span>
                )}
              </div>
              <button onClick={() => setConsoleOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-0.5 bg-black/40 rounded-lg p-2">
              {logs.map((l, idx) => (
                <div key={idx} className={l.includes('[ERROR]') ? 'text-rose-400' : l.includes('[Abyss]') ? 'text-cyan-300' : ''}>
                  {l}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showQuickStudio && (
        <QuickStudioModal
          settings={config.settings}
          onUpdateSettings={updateSettings}
          onInstallFpsPack={() => activeInstance && handleInstallFpsMods(activeInstance)}
          onOpenFullSettings={() => setActivePage('settings')}
          onClose={() => setShowQuickStudio(false)}
        />
      )}

      {showInstanceSwitcher && (
        <InstanceSwitcherModal
          instances={config.instances}
          activeInstanceId={config.activeInstanceId}
          onSelect={(id) => persist({ ...config, activeInstanceId: id })}
          onPlay={handleLaunch}
          onConfigure={(id) => { setSelectedEditId(id); setActivePage('instances') }}
          onManageAll={() => setActivePage('instances')}
          onNewInstance={() => setActivePage('instances')}
          onClose={() => setShowInstanceSwitcher(false)}
        />
      )}
    </div>
  )
}
