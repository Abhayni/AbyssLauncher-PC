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
import { LOCAL_COSMETICS_CATALOG, loadLocalProfile, saveLocalProfile, createLocalProfile } from './lib/localAbyssCatalog'
import { abyssSupabase, isSupabaseConfigured } from './lib/abyssSupabase'
import { WALLPAPER_PRESETS } from './data/presets'

const FALLBACK_CONFIG = {
  settings: {
    wallpaper: 'abyss_space',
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
      ramMb: 3584,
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

  // Built-in Abyss Ecosystem live state (Local Gmail / Supabase Cloud / Custom Backend)
  const [ecoUser, setEcoUser] = useState(() => loadLocalProfile())
  const [ecoWs, setEcoWs] = useState(false)
  const [ecoCatalog, setEcoCatalog] = useState(LOCAL_COSMETICS_CATALOG)
  const [ecoFriends, setEcoFriends] = useState([])
  const [ecoIncoming, setEcoIncoming] = useState([])
  const [ecoOutgoing, setEcoOutgoing] = useState([])
  const [ecoMsgs, setEcoMsgs] = useState({})
  const [ecoNotifs, setEcoNotifs] = useState([])
  const [ecoUnreadNotifs, setEcoUnreadNotifs] = useState(0)
  const ecoSockRef = useRef(null)
  const ecoUserIdRef = useRef(null)
  useEffect(() => { ecoUserIdRef.current = ecoUser?.id || null }, [ecoUser?.id])

  const loadSupabaseProfileIntoState = async () => {
    const prof = await abyssSupabase.getMyProfile()
    if (!prof) return null
    let cat = LOCAL_COSMETICS_CATALOG
    try {
      const remoteCat = await abyssSupabase.getCatalog()
      if (Array.isArray(remoteCat) && remoteCat.length) {
        cat = remoteCat.map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          slot: c.slot,
          rarity: c.rarity,
          priceCoins: c.price_coins ?? c.priceCoins ?? 0,
          animated: Boolean(c.animated),
          inGameSupported: Boolean(c.in_game_supported ?? c.inGameSupported),
          colors: c.colors || ['#a855f7', '#00e5ff'],
          description: c.description || '',
        }))
      }
    } catch {}
    setEcoCatalog(cat)
    const userObj = {
      id: prof.id,
      username: prof.username || prof.display_name || prof.email?.split('@')[0] || 'Player',
      email: prof.email || '',
      abyssId: prof.abyss_id || 'ABY-CLOUD',
      mode: 'supabase',
      coins: prof.coins ?? 1000,
      ownedCosmetics: ['cape_abyss_void', 'emote_cosmic_wave'],
      equipped: { cape: 'cape_abyss_void' },
      favorites: [],
      loadouts: [],
    }
    setEcoUser(userObj)
    setEcoWs(true)
    return userObj
  }

  const ecoRefresh = async () => {
    // Local mode stays instant & offline
    if (ecoUser?.mode === 'local') {
      const local = loadLocalProfile()
      if (local) setEcoUser(local)
      return
    }
    if (ecoUser?.mode === 'supabase' && isSupabaseConfigured()) {
      await loadSupabaseProfileIntoState().catch(() => {})
      return
    }
    if (!getEcoToken()) return
    try {
      const cat = await ecoApi.catalog()
      if (cat?.items?.length) setEcoCatalog(cat.items)
      const [meRes, inv, fr, rq, nt] = await Promise.all([
        ecoApi.me(),
        ecoApi.inventory(),
        ecoApi.friends(),
        ecoApi.requests(),
        ecoApi.notifications(),
      ])
      setEcoUser({ ...meRes.user, mode: 'backend', coins: inv.coins, ownedCosmetics: inv.ownedCosmetics, equipped: inv.equipped, favorites: inv.favorites, loadouts: inv.loadouts })
      if (inv?.catalog?.length) setEcoCatalog(inv.catalog)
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
    const tok = getEcoToken()
    if (tok && !loadLocalProfile()) {
      ecoRefresh()
      ecoAttach(tok)
    } else if (isSupabaseConfigured() && !loadLocalProfile()) {
      abyssSupabase.getSession().then((s) => {
        if (s) loadSupabaseProfileIntoState().catch(() => {})
      }).catch(() => {})
    }
    return () => ecoSockRef.current?.()
  }, [])

  const updateLocalUser = (updater) => {
    setEcoUser((prev) => {
      if (!prev) return prev
      const next = updater(prev)
      if (next?.mode === 'local') saveLocalProfile(next)
      return next
    })
  }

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
    signInLocal: async ({ username, email }) => {
      ecoSockRef.current?.()
      setEcoToken(null)
      const prof = createLocalProfile({ username, email })
      setEcoCatalog(LOCAL_COSMETICS_CATALOG)
      setEcoUser(prof)
      setEcoWs(false)
      return prof
    },
    signInSupabaseEmail: async (email, password) => {
      saveLocalProfile(null)
      await abyssSupabase.signIn(email, password)
      return loadSupabaseProfileIntoState()
    },
    signUpSupabaseEmail: async (email, password, username) => {
      saveLocalProfile(null)
      await abyssSupabase.signUp(email, password, username)
      return loadSupabaseProfileIntoState()
    },
    signInSupabaseSession: async () => {
      saveLocalProfile(null)
      return loadSupabaseProfileIntoState()
    },
    login: async (u, p) => {
      saveLocalProfile(null)
      const res = await ecoApi.login(u, p)
      setEcoToken(res.token)
      setEcoUser({ ...res.user, mode: 'backend' })
      ecoAttach(res.token)
      await ecoRefresh()
    },
    register: async (u, p) => {
      saveLocalProfile(null)
      const res = await ecoApi.register(u, p)
      setEcoToken(res.token)
      setEcoUser({ ...res.user, mode: 'backend' })
      ecoAttach(res.token)
      await ecoRefresh()
    },
    logout: async () => {
      if (ecoUser?.mode === 'backend') { try { await ecoApi.logout() } catch {} }
      if (ecoUser?.mode === 'supabase') { try { await abyssSupabase.signOut() } catch {} }
      saveLocalProfile(null)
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
      if (ecoUser?.mode === 'local') return
      const res = await ecoApi.messages(peerId)
      setEcoMsgs((prev) => ({ ...prev, [peerId]: res.messages || [] }))
      await ecoApi.markRead(peerId).catch(() => {})
      await ecoRefresh()
    },
    sendMessage: async (peerId, body) => {
      if (ecoUser?.mode === 'local') return
      const res = await ecoApi.sendMessage(peerId, body)
      setEcoMsgs((prev) => {
        const list = prev[peerId] || []
        if (list.some((x) => x.id === res.message.id)) return prev
        return { ...prev, [peerId]: [...list, res.message] }
      })
    },
    buyCosmetic: async (id) => {
      if (ecoUser?.mode === 'local') {
        const item = ecoCatalog.find((c) => c.id === id)
        if (!item) return
        if ((ecoUser.ownedCosmetics || []).includes(id)) return
        if ((ecoUser.coins ?? 0) < item.priceCoins) {
          throw new Error(`Need ${item.priceCoins} ABYSS COINS (you have ${ecoUser.coins ?? 0})`)
        }
        updateLocalUser((u) => ({
          ...u,
          coins: (u.coins ?? 0) - item.priceCoins,
          ownedCosmetics: [...(u.ownedCosmetics || []), id],
        }))
        return
      }
      if (ecoUser?.mode === 'supabase') {
        await abyssSupabase.buyCosmetic(id, `${id}-${Date.now()}`)
        await ecoRefresh()
        return
      }
      await ecoApi.buy(id)
      await ecoRefresh()
    },
    equipCosmetic: async (slot, id) => {
      if (ecoUser?.mode === 'local') {
        updateLocalUser((u) => {
          const eq = { ...(u.equipped || {}) }
          if (id) eq[slot] = id
          else delete eq[slot]
          return { ...u, equipped: eq }
        })
        return
      }
      if (ecoUser?.mode === 'supabase') {
        await abyssSupabase.equipCosmetic(slot, id)
        await ecoRefresh()
        return
      }
      await ecoApi.equip(slot, id)
      await ecoRefresh()
    },
    toggleFavorite: async (id) => {
      if (ecoUser?.mode === 'local') {
        updateLocalUser((u) => {
          const favs = new Set(u.favorites || [])
          if (favs.has(id)) favs.delete(id)
          else favs.add(id)
          return { ...u, favorites: Array.from(favs) }
        })
        return
      }
      await ecoApi.favorite(id)
      await ecoRefresh()
    },
    giftCosmetic: async (uid, id) => {
      if (ecoUser?.mode === 'local') throw new Error('Gifting requires Cloud Sync or Custom Server.')
      if (ecoUser?.mode === 'supabase') { await abyssSupabase.giftCosmetic(uid, id); await ecoRefresh(); return }
      await ecoApi.gift(uid, id)
      await ecoRefresh()
    },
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
            onOpenSettings={() => setActivePage('settings')}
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
          <div className="mx-5 mb-4 glass-panel rounded-2xl p-3 h-44 flex flex-col shrink-0 border border-cyan-400/20 page-enter">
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
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigator.clipboard?.writeText(logs.join('\n')).catch(() => {})}
                  className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200"
                >
                  Copy
                </button>
                <button
                  onClick={() => setLogs(['[Abyss] Console cleared.'])}
                  className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200"
                >
                  Clear
                </button>
                <button onClick={() => setConsoleOpen(false)} className="text-slate-400 hover:text-white ml-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto font-mono text-[11px] text-slate-300 space-y-0.5 bg-black/45 rounded-lg p-2 break-all">
              {logs.map((l, idx) => (
                <div
                  key={idx}
                  className={
                    /\[ERROR\]|Error occurred|Initial heap size|exited with code [1-9]/i.test(l)
                      ? 'text-rose-400 font-semibold'
                      : /_JAVA_OPTIONS|JAVA_TOOL_OPTIONS|Bypassed conflicting/i.test(l)
                      ? 'text-amber-300 font-semibold'
                      : l.includes('[Abyss]')
                      ? 'text-cyan-300'
                      : ''
                  }
                >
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
