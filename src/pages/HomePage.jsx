import { useState, useMemo } from 'react'
import {
  ChevronDown,
  MessageCircle,
  UserPlus,
  Search,
  Sparkles,
  ShieldCheck,
  Layers,
  Shirt,
  Users,
  Terminal,
  Settings,
  ExternalLink,
  AlertTriangle,
  WifiOff,
  Check,
  X,
  Send,
  Folder,
  Square,
} from 'lucide-react'
import { SkinAvatar } from '../components/MinecraftThumb'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'

export default function HomePage({
  activeInstance,
  instances = [],
  settings,
  eco,
  launchStatus,
  onOpenInstanceSwitcher,
  onSelectInstance,
  onOpenInstanceSettings,
  onPlay,
  onStop,
  onOpenWardrobe,
  onOpenMods,
  onOpenFriends,
  onOpenConsole,
  onOpenSettings,
  onOpenInstances,
}) {
  const [socialTab, setSocialTab] = useState('friends') // friends | requests
  const [friendSearch, setFriendSearch] = useState('')
  const [activeChatPeerId, setActiveChatPeerId] = useState(null)
  const [chatDraft, setChatDraft] = useState('')
  const [showOffline, setShowOffline] = useState(true)

  const displayName = eco?.user?.username || 'Player'
  const isBusy =
    launchStatus.phase === 'preparing' ||
    launchStatus.phase === 'fabric' ||
    launchStatus.phase === 'downloading' ||
    launchStatus.phase === 'starting'
  const isRunning = launchStatus.phase === 'running'
  const isError = launchStatus.phase === 'error'
  const isOffline = Boolean(!eco?.user || eco.user.mode === 'local')

  const friends = useMemo(() => {
    const list = Array.isArray(eco?.friends) ? eco.friends : []
    const q = friendSearch.trim().toLowerCase()
    return q ? list.filter((f) => String(f.username || '').toLowerCase().includes(q)) : list
  }, [eco?.friends, friendSearch])

  const onlineFriends = friends.filter((f) => f.online || f.inGame)
  const offlineFriends = friends.filter((f) => !f.online && !f.inGame)
  const incoming = Array.isArray(eco?.incoming) ? eco.incoming : []
  const outgoing = Array.isArray(eco?.outgoing) ? eco.outgoing : []
  const totalPlaytimeHours = useMemo(
    () => Math.round((instances.reduce((sum, i) => sum + (i.playtimeMinutes || 0), 0)) / 60),
    [instances],
  )
  const latestProfiles = useMemo(() => instances.slice(0, 2), [instances])

  const activePeer = activeChatPeerId
    ? friends.find((f) => (f.uid || f.id) === activeChatPeerId)
    : null
  const chatMsgs = activeChatPeerId ? (eco?.messagesByPeer?.[activeChatPeerId] || []) : []

  const openChatOverlay = async (peerId) => {
    setActiveChatPeerId(peerId)
    try { await eco?.openChat?.(peerId) } catch {}
  }

  const sendQuickChat = async (e) => {
    e.preventDefault()
    if (!activeChatPeerId || !chatDraft.trim()) return
    const text = chatDraft.trim()
    setChatDraft('')
    try { await eco?.sendMessage?.(activeChatPeerId, text) } catch {}
  }

  const openExternal = (url) => {
    if (window.abyssAPI?.openExternal) window.abyssAPI.openExternal(url)
    else window.open(url, '_blank', 'noopener,noreferrer')
  }

  const quickTools = [
    { id: 'locker', label: 'Locker', icon: Shirt, color: 'text-[#E09EE2]', onClick: () => onOpenWardrobe?.('skins') },
    { id: 'cosmetics', label: '3D Store', icon: Sparkles, color: 'text-[#F2B84B]', onClick: () => onOpenWardrobe?.('shop') },
    { id: 'mods', label: 'Mods', icon: ShieldCheck, color: 'text-[#38B56A]', onClick: () => onOpenMods?.() },
    { id: 'versions', label: 'Versions', icon: Layers, color: 'text-[#3CC2B8]', onClick: () => onOpenInstances?.() },
    { id: 'friends', label: 'Friends', icon: Users, color: 'text-[#7AB8FF]', onClick: () => onOpenFriends?.() },
    { id: 'folder', label: 'Files', icon: Folder, color: 'text-[#D2D2D2]', onClick: () => window.abyssAPI?.openFolder?.('') },
    { id: 'console', label: 'Console', icon: Terminal, color: 'text-[#B5A9B8]', onClick: () => onOpenConsole?.() },
    { id: 'settings', label: 'Settings', icon: Settings, color: 'text-[#9F98A1]', onClick: () => onOpenSettings?.() },
  ]

  return (
    <div className="relative flex-1 flex min-w-0 min-h-0 overflow-hidden page-enter">
      {/* Center Workspace (Ambient Purple-Lit Obsidian Render) */}
      <main className="relative flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto">
        {/* Background Atmospheric Layer */}
        <div
          className="pointer-events-none fixed inset-0 z-0 opacity-[0.22]"
          style={{
            backgroundImage: 'url(./assets/abyss_space.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(3px)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 noctra-ambient z-0" />

        {/* Optional Offline Banner (exact Noctra amber/rust top alert) */}
        {isOffline && (
          <div className="relative z-10 mx-6 mt-4 rounded-[10px] px-4 py-2 bg-[#78350f]/55 border border-amber-500/45 flex items-center justify-between gap-3 text-[12px]">
            <span className="flex items-center gap-2 text-amber-100 font-medium">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
              Abyss is running in local mode. Sign in with your Abyss ID for live friends & sync.
            </span>
            <button
              onClick={onOpenFriends}
              className="px-3 py-1 rounded-md bg-black/35 hover:bg-black/55 border border-amber-400/35 text-[11px] font-semibold text-amber-100"
            >
              Account
            </button>
          </div>
        )}

        <div className="relative z-10 flex-1 flex flex-col px-7 py-6 gap-5 max-w-[1080px] w-full mx-auto">
          {/* Greeting Header (Exact Noctra Typography & Layout) */}
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[24px] sm:text-[26px] font-normal text-[#E7E3E8] tracking-tight">
                Good to see you,
              </h1>
              <button
                onClick={() => onOpenWardrobe?.('accounts')}
                className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/[0.06] transition"
              >
                <SkinAvatar
                  dataUrl={settings?.customSkinData}
                  size={24}
                  fallbackText={displayName.slice(0, 2).toUpperCase()}
                  className="rounded-[5px] border border-white/15 text-[10px]"
                />
                <span className="text-[24px] sm:text-[26px] font-bold text-white leading-none">
                  {displayName}
                </span>
                <ChevronDown className="w-4 h-4 text-[#8C868E]" />
              </button>
            </div>
            <div className="flex items-center gap-3 text-[11.5px] text-[#9A959B]">
              <span>
                Last played: <strong className="text-[#D2D2D2] font-semibold">{activeInstance?.name || 'Minecraft'}</strong>
              </span>
              <span className="opacity-40">•</span>
              <span>
                Total playtime: <strong className="text-[#D2D2D2] font-semibold">{totalPlaytimeHours}h</strong>
              </span>
            </div>
          </div>

          {/* 3-Widget Hero Launch Cluster (Exact Noctra Proportions) */}
          <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr_0.95fr] gap-4 items-stretch">
            {/* 1. Primary LAUNCH Card + CHANGE VERSION Bar */}
            <div className="flex flex-col rounded-[12px] overflow-hidden border border-white/[0.08] bg-[#0B070A]/80 backdrop-blur-md shadow-[0_14px_38px_rgba(0,0,0,0.55)]">
              {isRunning ? (
                <button
                  onClick={onStop}
                  className="flex-1 min-h-[106px] px-6 py-4 bg-gradient-to-r from-[#C82E3A] to-[#8F1D2B] hover:brightness-110 flex flex-col items-center justify-center gap-1 transition"
                >
                  <span className="flex items-center gap-2 text-[28px] font-black tracking-[0.12em] text-white leading-none">
                    <Square className="w-5 h-5 fill-white" />
                    RUNNING
                  </span>
                  <span className="text-[11px] font-semibold text-white/80">
                    Click to stop • {activeInstance?.mcVersion || '1.21.4'}
                  </span>
                </button>
              ) : isBusy ? (
                <div className="flex-1 min-h-[106px] px-6 py-4 noctra-downloading-btn flex flex-col items-center justify-center gap-1">
                  <span className="text-[26px] font-black tracking-[0.1em] text-white leading-none">
                    DOWNLOADING
                  </span>
                  <span className="text-[11px] font-semibold text-white/90 truncate max-w-full">
                    {activeInstance?.loader === 'fabric' ? 'Fabric' : 'Vanilla'} • {activeInstance?.mcVersion || '1.21.4'}
                  </span>
                </div>
              ) : (
                <button
                  onClick={onPlay}
                  disabled={!activeInstance}
                  className="noctra-launch-btn flex-1 min-h-[106px] px-6 py-4 flex flex-col items-center justify-center gap-1 disabled:opacity-45"
                >
                  <span className="text-[32px] font-black tracking-[0.12em] text-white leading-none">
                    LAUNCH
                  </span>
                  <span className="text-[11.5px] font-semibold text-white/85 flex items-center gap-1.5">
                    <span className="capitalize">{activeInstance?.loader || 'fabric'}</span>
                    <span>•</span>
                    <span>{activeInstance?.mcVersion || '1.21.4'}</span>
                  </span>
                </button>
              )}

              {/* Bottom CHANGE VERSION Selector Bar */}
              <button
                onClick={onOpenInstanceSwitcher}
                className="h-9 px-4 bg-[#0D090C]/95 hover:bg-[#171116] border-t border-white/[0.06] flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#C8C3CA] hover:text-white transition"
              >
                CHANGE VERSION
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 2. LATEST PROFILES Stack */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#9A959B]">
                  Latest Profiles
                </span>
                <button
                  onClick={onOpenInstances}
                  className="text-[10px] font-semibold text-[#D78AD9] hover:text-white transition"
                >
                  View all
                </button>
              </div>
              <div className="flex-1 flex flex-col gap-2">
                {(latestProfiles.length > 0 ? latestProfiles : [activeInstance].filter(Boolean)).map((inst) => {
                  const active = inst.id === activeInstance?.id
                  return (
                    <button
                      key={inst.id}
                      onClick={() => onSelectInstance ? onSelectInstance(inst.id) : onOpenInstanceSettings?.(inst.id)}
                      className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-left transition border ${
                        active
                          ? 'bg-[#19111A]/90 border-[#A051A2]/55 shadow-[0_0_16px_rgba(160,81,162,0.16)]'
                          : 'bg-[#0E0A0D]/85 border-white/[0.07] hover:border-[#A051A2]/40'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-[7px] flex items-center justify-center text-[10px] font-black shrink-0 ${
                          inst.loader === 'fabric'
                            ? 'bg-[#A051A2]/25 text-[#E5A7E8] border border-[#A051A2]/40'
                            : 'bg-[#38B56A]/20 text-[#7CE0A3] border border-[#38B56A]/35'
                        }`}
                      >
                        {inst.loader === 'fabric' ? 'FB' : 'MC'}
                      </div>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="text-[12.5px] font-bold text-[#F0EDF1] truncate">{inst.name}</p>
                        <p className="text-[10.5px] text-[#7E7980] capitalize truncate">
                          {inst.loader} • {inst.mcVersion}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 3. QUICK TOOLS 4x2 Tile Grid (Noctra Partners-slot layout) */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#9A959B] px-0.5">
                Quick Tools
              </span>
              <div className="flex-1 rounded-[12px] bg-[#0D090C]/85 border border-white/[0.07] p-2.5 grid grid-cols-4 grid-rows-2 gap-2 place-items-center">
                {quickTools.map(({ id, label, icon: Icon, color, onClick }) => (
                  <button
                    key={id}
                    onClick={onClick}
                    title={label}
                    className="w-full h-full min-h-[38px] rounded-[8px] bg-[#161015]/85 hover:bg-[#231922] border border-white/[0.05] hover:border-[#A051A2]/55 flex flex-col items-center justify-center gap-0.5 transition"
                  >
                    <Icon className={`w-4 h-4 ${color}`} strokeWidth={1.85} />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Downloading Progress Bar / Error Alert right below Launch Cluster (Exact Noctra placement!) */}
          {isBusy && (
            <div className="rounded-[10px] bg-[#0E0A0D]/90 border border-[#38B56A]/35 px-4 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="text-[#D2D2D2] font-medium truncate">{launchStatus.message}</span>
                <span className="text-[#38B56A] font-bold shrink-0 ml-3">{launchStatus.percent || 0}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38B56A] to-[#4ADE80] transition-all duration-300"
                  style={{ width: `${Math.max(8, launchStatus.percent || 10)}%` }}
                />
              </div>
            </div>
          )}

          {isError && (
            <div className="rounded-[10px] bg-[#260D11]/90 border border-[#E03E3E]/60 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertTriangle className="w-4 h-4 text-[#E03E3E] shrink-0" />
                <p className="text-[12px] text-rose-100 truncate">{launchStatus.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={onOpenConsole}
                  className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white"
                >
                  Open Log
                </button>
                <button
                  onClick={onPlay}
                  className="px-3 py-1 rounded-md bg-[#E03E3E] hover:brightness-110 text-[11px] font-bold text-white"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* NEWS FEED — 2x2 Bento Grid (Exact Noctra Section!) */}
          <section className="flex flex-col gap-2.5 flex-1">
            <span className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#9A959B] px-0.5">
              News Feed
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Top-left: CHANGELOG */}
              <div className="relative overflow-hidden rounded-[12px] border border-white/[0.08] bg-gradient-to-br from-[#1B131C] via-[#100B10] to-[#0A070A] p-5 min-h-[126px] flex items-center justify-between gap-4 hover:border-[#A051A2]/50 transition">
                <div className="space-y-1.5 z-10">
                  <span className="inline-block text-[10px] font-black tracking-[0.16em] uppercase text-[#D78AD9]">
                    Changelog • Build 3.0.0
                  </span>
                  <h3 className="text-[17px] font-extrabold text-white leading-tight">
                    Noctra UI Redesign
                  </h3>
                  <ul className="text-[11px] text-[#9A959B] space-y-0.5">
                    <li>+ Beyond Black & Purple Freedom theme</li>
                    <li>+ Auto launcher-to-mod session handoff</li>
                    <li>+ 100% Free forever — zero ads or VIP</li>
                  </ul>
                </div>
                <span className="text-[76px] font-black leading-none text-white/[0.08] select-none shrink-0">
                  A
                </span>
              </div>

              {/* Top-right: NEW VERSION */}
              <button
                onClick={onOpenInstances}
                className="relative overflow-hidden rounded-[12px] border border-white/[0.08] bg-gradient-to-br from-[#12261B] via-[#0D1612] to-[#080B09] p-5 min-h-[126px] text-left flex flex-col justify-between hover:border-[#38B56A]/60 transition group"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="px-2 py-0.5 rounded bg-[#38B56A]/20 border border-[#38B56A]/45 text-[9.5px] font-black tracking-[0.12em] uppercase text-[#6EE7A0]">
                    Ready to Play
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#7E7980] group-hover:text-white transition" />
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11.5px] text-[#9FC8AE] font-medium">Recommended Fabric build</p>
                    <p className="text-[36px] font-black tracking-tight text-[#4ADE80] leading-none mt-0.5">
                      {activeInstance?.mcVersion || '1.21.4'}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#D2D2D2] bg-black/40 border border-white/10 px-2.5 py-1 rounded-md">
                    Switch →
                  </span>
                </div>
              </button>

              {/* Bottom-left: LOCKER STUDIO */}
              <button
                onClick={() => onOpenWardrobe?.('skins')}
                className="relative overflow-hidden rounded-[12px] border border-white/[0.08] bg-gradient-to-br from-[#231026] via-[#120A14] to-[#090609] p-5 min-h-[112px] text-left flex flex-col justify-between hover:border-[#A051A2]/60 transition"
              >
                <span className="text-[10px] font-black tracking-[0.16em] uppercase text-[#D78AD9]">
                  Locker Studio
                </span>
                <div>
                  <h3 className="text-[18px] font-extrabold text-white leading-tight">
                    72 Free 3D Cosmetics
                  </h3>
                  <p className="text-[11.5px] text-[#9A959B] mt-0.5">
                    Custom skins, animated capes, wings, halos & shoulder pets.
                  </p>
                </div>
              </button>

              {/* Bottom-right: PERFORMANCE MODS */}
              <button
                onClick={() => onOpenMods?.()}
                className="relative overflow-hidden rounded-[12px] border border-white/[0.08] bg-gradient-to-br from-[#0F2325] via-[#0B1415] to-[#080B0C] p-5 min-h-[112px] text-left flex flex-col justify-between hover:border-[#3CC2B8]/60 transition"
              >
                <span className="text-[10px] font-black tracking-[0.16em] uppercase text-[#3CC2B8]">
                  Boost Modules
                </span>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h3 className="text-[18px] font-extrabold text-white leading-tight">
                      Abyss Core FPS
                    </h3>
                    <p className="text-[11.5px] text-[#9A959B] mt-0.5">
                      Sodium • Lithium • FerriteCore • Modrinth 1-click.
                    </p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#3CC2B8] shrink-0" />
                </div>
              </button>
            </div>
          </section>

          {/* Subtle Portal Footer Link */}
          <div className="flex items-center justify-between text-[10.5px] text-[#666068] pt-1">
            <span>Abyss Launcher PC • Free & Open Source (GPL-3.0)</span>
            <button
              onClick={() => openExternal(ABYSS_PORTAL_URL)}
              className="hover:text-[#D78AD9] transition flex items-center gap-1"
            >
              abyss-launcher.cloud.run <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </main>

      {/* Right Social Sidebar — Exact Noctra "Friends | Requests •" Panel */}
      <aside className="relative z-20 hidden sm:flex flex-col w-[248px] xl:w-[268px] shrink-0 bg-[#080507]/95 border-l border-white/[0.065]">
        {/* Header Tabs */}
        <div className="px-4 pt-4 pb-3 flex items-center gap-3">
          <button
            onClick={() => setSocialTab('friends')}
            className={`text-[15px] font-bold transition ${
              socialTab === 'friends' ? 'text-white' : 'text-[#7E7980] hover:text-[#D2D2D2]'
            }`}
          >
            Friends
          </button>
          <span className="h-3.5 w-px bg-white/10" />
          <button
            onClick={() => setSocialTab('requests')}
            className={`relative text-[15px] font-bold transition flex items-center gap-1 ${
              socialTab === 'requests' ? 'text-white' : 'text-[#7E7980] hover:text-[#D2D2D2]'
            }`}
          >
            Requests
            {incoming.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#E03E3E]" />
            )}
          </button>
        </div>

        {/* Search + Add Friend Button */}
        <div className="px-3.5 pb-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#666068] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={friendSearch}
              onChange={(e) => setFriendSearch(e.target.value)}
              placeholder="Find a player..."
              className="w-full h-8 pl-8 pr-2.5 rounded-[7px] bg-[#130E12] border border-white/[0.07] text-[11.5px] text-white placeholder:text-[#666068] focus:outline-none focus:border-[#A051A2]"
            />
          </div>
          <button
            onClick={onOpenFriends}
            title="Add Friend / Open Relay"
            className="w-8 h-8 rounded-[7px] bg-[#130E12] hover:bg-[#1F1620] border border-white/[0.07] hover:border-[#A051A2]/60 flex items-center justify-center text-[#9A959B] hover:text-white transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-3">
          {socialTab === 'friends' ? (
            <>
              <div>
                <p className="px-1.5 pb-1.5 text-[10.5px] font-semibold text-[#7E7980]">
                  {onlineFriends.length} Online
                </p>
                {onlineFriends.length === 0 ? (
                  <p className="px-2 py-3 text-[11px] text-[#5F5961]">
                    {isOffline ? 'Sign in to view online friends.' : 'No friends online right now.'}
                  </p>
                ) : (
                  <div className="space-y-0.5">
                    {onlineFriends.map((f) => {
                      const fid = f.uid || f.id
                      return (
                        <div
                          key={fid}
                          className="group flex items-center gap-2.5 px-1.5 py-1.5 rounded-[8px] hover:bg-white/[0.05] transition"
                        >
                          <div className="relative shrink-0">
                            <div
                              className={`w-8 h-8 rounded-[6px] flex items-center justify-center text-[11px] font-black text-white bg-[#1D151E] border ${
                                f.inGame ? 'border-[#3CC2B8]/70' : 'border-white/10'
                              }`}
                            >
                              {String(f.username || '?').slice(0, 2).toUpperCase()}
                            </div>
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#080507] ${
                                f.inGame ? 'bg-[#3CC2B8]' : 'bg-[#38B56A]'
                              }`}
                            />
                          </div>
                          <div className="min-w-0 flex-1 leading-tight">
                            <p className="text-[12px] font-bold text-[#F0EDF1] truncate">{f.username}</p>
                            <p className={`text-[10px] truncate ${f.inGame ? 'text-[#3CC2B8]' : 'text-[#38B56A]'}`}>
                              {f.inGame ? `In-game${f.serverIp ? `: ${f.serverIp}` : ''}` : 'In Launcher'}
                            </p>
                          </div>
                          <button
                            onClick={() => openChatOverlay(fid)}
                            title="Quick Message"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-[#7E7980] hover:text-[#E5A7E8] hover:bg-[#A051A2]/20 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() => setShowOffline((v) => !v)}
                  className="w-full px-1.5 pb-1.5 flex items-center justify-between text-[10.5px] font-semibold text-[#7E7980] hover:text-[#D2D2D2]"
                >
                  <span>{offlineFriends.length} Offline</span>
                  <ChevronDown className={`w-3 h-3 transition ${showOffline ? '' : '-rotate-90'}`} />
                </button>
                {showOffline && (
                  <div className="space-y-0.5">
                    {offlineFriends.map((f) => {
                      const fid = f.uid || f.id
                      return (
                        <div
                          key={fid}
                          className="group flex items-center gap-2.5 px-1.5 py-1.5 rounded-[8px] hover:bg-white/[0.04] transition opacity-70 hover:opacity-100"
                        >
                          <div className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[11px] font-black text-[#A09AA2] bg-[#140F14] border border-white/[0.06] shrink-0">
                            {String(f.username || '?').slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1 leading-tight">
                            <p className="text-[12px] font-semibold text-[#BDB8BF] truncate">{f.username}</p>
                            <p className="text-[10px] text-[#666068] truncate">Offline</p>
                          </div>
                          <button
                            onClick={() => openChatOverlay(fid)}
                            title="Send Message"
                            className="w-7 h-7 rounded-md flex items-center justify-center text-[#666068] hover:text-[#E5A7E8] hover:bg-[#A051A2]/20 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div>
                <p className="px-1.5 pb-1.5 text-[10.5px] font-semibold text-[#7E7980]">
                  {incoming.length} Received
                </p>
                {incoming.length === 0 ? (
                  <p className="px-2 py-2 text-[11px] text-[#5F5961]">No incoming requests.</p>
                ) : incoming.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 px-1.5 py-1.5 rounded-[8px] bg-[#120D11] mb-1">
                    <div className="w-7 h-7 rounded-[5px] bg-[#201622] flex items-center justify-center text-[10px] font-black text-white shrink-0">
                      {String(r.fromUsername || r.from?.username || '?').slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-[11.5px] font-bold text-white truncate flex-1">
                      {r.fromUsername || r.from?.username || 'Player'}
                    </span>
                    <button
                      onClick={() => eco?.respondRequest?.(r.id, 'accept')}
                      className="w-6 h-6 rounded bg-[#38B56A]/20 hover:bg-[#38B56A]/40 text-[#4ADE80] flex items-center justify-center"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => eco?.respondRequest?.(r.id, 'reject')}
                      className="w-6 h-6 rounded bg-[#E03E3E]/20 hover:bg-[#E03E3E]/40 text-[#F87171] flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              {outgoing.length > 0 && (
                <div>
                  <p className="px-1.5 pb-1.5 text-[10.5px] font-semibold text-[#7E7980]">
                    {outgoing.length} Sent
                  </p>
                  {outgoing.map((r) => (
                    <div key={r.id} className="flex items-center gap-2 px-1.5 py-1.5 rounded-[8px] bg-[#100B0F] mb-1 text-[11px] text-[#A09AA2]">
                      <span className="truncate flex-1">{r.toUsername || r.to?.username || 'Player'}</span>
                      <span className="text-[9.5px] text-[#7E7980]">Pending</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Floating Active Chat Overlay (Exact Noctra mini DM popup!) */}
        {activePeer && (
          <div className="absolute right-[258px] xl:right-[278px] bottom-4 w-[280px] rounded-[12px] overflow-hidden bg-[#0D090C]/98 border border-white/[0.10] shadow-[0_18px_48px_rgba(0,0,0,0.8)] z-40">
            <div className="px-3 py-2 bg-[#140E13] border-b border-white/[0.06] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-white truncate">{activePeer.username}</p>
                <p className="text-[9.5px] text-[#38B56A] truncate">
                  {activePeer.inGame ? 'In-game' : activePeer.online ? 'In Launcher' : 'Offline'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={onOpenFriends}
                  className="text-[9.5px] font-semibold text-[#D78AD9] hover:text-white px-1.5 py-0.5 rounded bg-[#A051A2]/15"
                >
                  Open Relay
                </button>
                <button
                  onClick={() => setActiveChatPeerId(null)}
                  className="w-6 h-6 rounded flex items-center justify-center text-[#7E7980] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="h-[170px] overflow-y-auto p-3 space-y-1.5">
              {chatMsgs.length === 0 ? (
                <p className="text-[10.5px] text-[#5F5961] text-center pt-10">No messages yet. Say hi!</p>
              ) : chatMsgs.slice(-20).map((m) => {
                const mine = (m.fromUid || m.fromId) === eco?.user?.id
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] px-2.5 py-1.5 rounded-[9px] text-[11px] leading-snug ${
                        mine ? 'bubble-out' : 'bubble-in'
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                )
              })}
            </div>
            <form onSubmit={sendQuickChat} className="p-2 border-t border-white/[0.06] flex items-center gap-1.5">
              <input
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                placeholder={`Message ${activePeer.username}...`}
                className="flex-1 h-8 px-2.5 rounded-[7px] bg-[#161015] border border-white/[0.07] text-[11px] text-white placeholder:text-[#666068] focus:outline-none focus:border-[#A051A2]"
              />
              <button
                type="submit"
                className="w-8 h-8 rounded-[7px] bg-[#A051A2] hover:bg-[#B462B6] text-white flex items-center justify-center shrink-0 transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </aside>
    </div>
  )
}
