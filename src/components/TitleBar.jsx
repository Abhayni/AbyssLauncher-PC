import { useState, useEffect } from 'react'
import { Minus, Square, Copy, X, ChevronLeft, Settings, Users, Terminal } from 'lucide-react'
import { SkinAvatar } from './MinecraftThumb'

export function AbyssVortexIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <defs>
        <linearGradient id="abyssVortexGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="50%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14" fill="url(#abyssVortexGrad)" fillOpacity="0.18" stroke="url(#abyssVortexGrad)" strokeWidth="2" />
      <path d="M16 5C21.5 5 25.5 9.2 25 14.5C24.7 11.4 21.8 9.2 18.6 9.6C15.5 10 13.6 12.6 14 15.6C14.3 17.5 15.8 18.8 17.6 18.6C15.6 20.5 12.1 20.3 10.2 18C7.6 14.8 8.3 9.7 11.8 6.8C13 5.6 14.4 5 16 5Z" fill="url(#abyssVortexGrad)" />
      <path d="M16 27C10.5 27 6.5 22.8 7 17.5C7.3 20.6 10.2 22.8 13.4 22.4C16.5 22 18.4 19.4 18 16.4C17.7 14.5 16.2 13.2 14.4 13.4C16.4 11.5 19.9 11.7 21.8 14C24.4 17.2 23.7 22.3 20.2 25.2C19 26.4 17.6 27 16 27Z" fill="#fb923c" fillOpacity="0.88" />
    </svg>
  )
}

export default function TitleBar({
  activePage,
  activeInstance,
  activeAccount,
  settings,
  eco,
  onlineCount = 0,
  onNavigate,
  onToggleConsole,
  consoleOpen,
}) {
  const api = window.abyssAPI
  const [maximized, setMaximized] = useState(false)
  const displayName = eco?.user?.username || activeAccount?.username || 'Player'
  const isOnline = Boolean(eco?.user && (eco.wsConnected || eco.user.mode === 'supabase' || eco.user.mode === 'portal'))
  const coins = eco?.user?.coins ?? 0

  useEffect(() => {
    api?.isMaximized?.().then((v) => setMaximized(Boolean(v))).catch(() => {})
    const off = api?.onMaximizedChange?.((v) => setMaximized(Boolean(v)))
    return () => off?.()
  }, [])

  return (
    <div className="relative z-40 shrink-0 select-none">
      {/* Slim Native Window Chrome Bar (double-click to maximize/restore) */}
      <header
        onDoubleClick={() => api?.maximize?.()}
        className="drag-region flex items-center justify-between h-9 px-3 bg-[#120d0e]/95 border-b border-white/[0.06]"
      >
        <div className="w-24" />
        <div className="flex items-center gap-2 pointer-events-none">
          <AbyssVortexIcon className="w-4 h-4" />
          <span className="text-[12px] font-black tracking-[0.14em] text-white">ABYSS LAUNCHER</span>
        </div>
        <div className="no-drag flex items-center gap-0.5 w-24 justify-end">
          <button
            onClick={() => api?.minimize?.()}
            title="Minimize"
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => api?.maximize?.()}
            title={maximized ? 'Restore' : 'Maximize'}
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            {maximized ? <Copy className="w-3 h-3 rotate-180" /> : <Square className="w-3 h-3" />}
          </button>
          <button
            onClick={() => api?.close?.()}
            title="Close"
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-rose-600/90 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Secondary Action Bar (Lobby button + active instance pill + online/account/gear) */}
      <div className="flex items-center justify-between h-[56px] px-4 sm:px-5 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {activePage !== 'home' && (
            <button
              onClick={() => onNavigate(activePage === 'mods' ? 'instances' : 'home')}
              className="magma-back-btn h-9 px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
              {activePage === 'mods' ? 'Back to Instances' : 'Lobby'}
            </button>
          )}
          {activePage === 'mods' && activeInstance && (
            <div className="magma-pill h-9 px-3 rounded-xl flex items-center gap-2 min-w-0">
              <div className="w-5 h-5 rounded-md bg-gradient-to-br from-cyan-400 to-teal-700 flex items-center justify-center text-[9px] font-black text-slate-950 shrink-0">
                {activeInstance.loader === 'fabric' ? 'FB' : 'MC'}
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-extrabold text-white truncate">{activeInstance.name}</p>
                <p className="text-[9px] text-slate-400 capitalize truncate">{activeInstance.mcVersion} • {activeInstance.loader}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Online Friends Pill */}
          <button
            onClick={() => onNavigate('friends')}
            title="Friends & Live Online Status"
            className="magma-pill h-10 px-3 rounded-xl flex items-center gap-2 transition"
          >
            <Users className="w-4 h-4 text-slate-300" />
            <div className="text-left leading-none">
              <p className="text-xs font-black text-emerald-400">{onlineCount}</p>
              <p className="text-[9px] text-slate-400">online</p>
            </div>
          </button>

          {/* Account Pill */}
          <button
            onClick={() => onNavigate('wardrobe')}
            title="Wardrobe, Skins & Abyss Account"
            className="magma-pill h-10 pl-1.5 pr-3 rounded-xl flex items-center gap-2.5 transition"
          >
            <SkinAvatar
              dataUrl={settings?.customSkinData}
              size={28}
              fallbackText={displayName.slice(0, 2).toUpperCase()}
              className="rounded-lg border border-orange-500/40 text-[10px]"
            />
            <div className="text-left leading-tight hidden sm:block">
              <p className="text-xs font-extrabold text-white flex items-center gap-1 max-w-[120px] truncate">
                <span className="truncate">{displayName}</span>
                {coins > 0 && <span className="text-[10px] text-amber-400 font-black">✦{coins >= 1000 ? `${(coins / 1000).toFixed(1)}k` : coins}</span>}
              </p>
              <p className={`text-[9px] font-semibold ${isOnline ? 'text-emerald-400' : 'text-slate-400'}`}>
                {isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </button>

          {/* Live Console Toggle */}
          <button
            onClick={onToggleConsole}
            title="Live Console & Launch Logs"
            className={`h-10 w-10 rounded-xl flex items-center justify-center border transition ${
              consoleOpen
                ? 'bg-orange-500/25 border-orange-400/60 text-orange-200'
                : 'magma-pill text-slate-300 hover:text-orange-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
          </button>

          {/* Settings Gear */}
          <button
            onClick={() => onNavigate('settings')}
            title="Settings & Java Runtime Center"
            className={`h-10 w-10 rounded-xl flex items-center justify-center border transition ${
              activePage === 'settings'
                ? 'bg-orange-500/25 border-orange-400/60 text-orange-200'
                : 'magma-pill text-slate-200 hover:text-orange-200'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
