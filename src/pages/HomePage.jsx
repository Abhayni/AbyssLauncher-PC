import { Play, Square, ChevronDown, Settings, AlertTriangle, Terminal, Sparkles, Users, Download } from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import { SkinAvatar } from '../components/MinecraftThumb'

function FourPointSparkle({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 1.5C12.8 7.5 16.5 11.2 22.5 12C16.5 12.8 12.8 16.5 12 22.5C11.2 16.5 7.5 12.8 1.5 12C7.5 11.2 11.2 7.5 12 1.5Z" />
    </svg>
  )
}

export default function HomePage({
  activeInstance,
  activeAccount,
  settings,
  launchStatus,
  onOpenInstanceSwitcher,
  onOpenInstanceSettings,
  onPlay,
  onStop,
  onOpenWardrobe,
  onOpenMods,
  onOpenFriends,
  onOpenConsole,
  onOpenSettings,
}) {
  const isBusy =
    launchStatus.phase === 'preparing' ||
    launchStatus.phase === 'fabric' ||
    launchStatus.phase === 'downloading' ||
    launchStatus.phase === 'starting'
  const isRunning = launchStatus.phase === 'running'
  const isError = launchStatus.phase === 'error'
  const profileLabel = (activeInstance?.fpsProfile || 'BALANCED').replace(/_/g, ' ')

  return (
    <div className="relative flex-1 flex flex-col justify-end overflow-hidden page-enter">
      {/* Main Split Area: Left Millida-Style Hero Card + Right 3D Character */}
      <div className="flex-1 flex items-end justify-between px-6 pb-3 gap-6 min-h-0">
        {/* Left Glass Hero Card */}
        <div className="flex flex-col gap-3 max-w-[440px] w-full z-20 mb-2">
          <div className="glass-panel rounded-2xl p-4 border border-cyan-400/20 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-cyan-400/20 border border-cyan-400/40 text-[10px] font-extrabold text-cyan-200 uppercase">
                    {activeInstance?.loader || 'vanilla'}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    MC {activeInstance?.mcVersion || '1.21.4'}
                  </span>
                </div>
                <h2 className="text-xl font-black text-white truncate mt-1">
                  {activeInstance?.name || 'Create an Instance'}
                </h2>
              </div>
              {activeInstance && (
                <button
                  onClick={() => onOpenInstanceSettings?.(activeInstance.id)}
                  title="Instance FPS & JVM Settings"
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 shrink-0"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-200 font-semibold">
                {activeInstance?.ramMb || 4096} MB RAM
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-200 font-semibold">
                {profileLabel}
              </span>
              {activeInstance?.fpsModsInstalled && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-bold">
                  Abyss Core
                </span>
              )}
            </div>

            {/* Quick Navigation Chips */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={onOpenMods}
                className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" />
                Mods
              </button>
              <button
                onClick={onOpenWardrobe}
                className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" />
                Cosmetics
              </button>
              <button
                onClick={onOpenFriends}
                className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1.5 transition"
              >
                <Users className="w-3.5 h-3.5 text-emerald-300" />
                Friends
              </button>
            </div>
          </div>

          {/* Persistent Launch Progress Banner */}
          {isBusy && (
            <div className="glass-dock rounded-2xl px-4 py-3 flex items-center gap-3 page-enter border border-cyan-400/35">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{launchStatus.message}</p>
                <div className="w-full h-1.5 rounded-full bg-white/15 mt-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 transition-all duration-300"
                    style={{ width: `${Math.max(8, launchStatus.percent || 10)}%` }}
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-cyan-300 shrink-0">{launchStatus.percent || 0}%</span>
            </div>
          )}

          {/* Persistent Launch ERROR Banner (never hides failures!) */}
          {isError && (
            <div className="glass-dock rounded-2xl px-4 py-3 border border-rose-400/60 bg-rose-950/50 space-y-2 page-enter">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-rose-200">Launch Failed</p>
                  <p className="text-[11px] text-rose-100/90 break-words mt-0.5">{launchStatus.message}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onOpenConsole}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white flex items-center gap-1"
                >
                  <Terminal className="w-3 h-3" /> Open Console
                </button>
                <button
                  onClick={onOpenSettings}
                  className="px-3 py-1.5 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 text-[11px] font-bold text-cyan-200"
                >
                  Fix Java / Settings
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right 3D Character + Abyss Cape on Holographic Cyan Pedestal */}
        <div className="hidden sm:flex items-end justify-center shrink-0 z-10 pr-2">
          <Skin3DShowcase
            skinData={settings.customSkinData}
            skinModel={settings.skinModel || 'auto-detect'}
            capePreset={settings.capePreset}
            customCapeData={settings.customCapeData}
            showCape={settings.showCape}
            characterAnim={settings.characterAnim}
            capeAnim={settings.capeAnim}
            width={300}
            height={400}
            zoom={0.84}
          />
        </div>
      </div>

      {/* Floating Frosted-Glass Bottom Launch Dock */}
      <div className="relative z-30 flex items-center gap-3 px-5 pb-5 pt-1">
        <div className="glass-dock flex-1 h-[62px] rounded-[20px] px-2.5 flex items-center gap-2.5 min-w-0">
          {/* Instance Selector Pill */}
          <button
            onClick={onOpenInstanceSwitcher}
            className="h-[44px] min-w-[160px] max-w-[270px] px-3 rounded-[13px] bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 flex items-center gap-2.5 transition shrink"
          >
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-400/80 to-cyan-500/80 border border-white/25 flex items-center justify-center text-[10px] font-black text-slate-950 shrink-0">
              {activeInstance?.loader === 'fabric' ? 'F' : 'M'}
            </div>
            <span className="text-[13px] font-semibold text-white truncate flex-1 text-left">
              {activeInstance ? activeInstance.name : 'Select Instance'}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* Neon Cyan PLAY / STOP CTA */}
          {isRunning ? (
            <button
              onClick={onStop}
              className="h-[44px] px-6 rounded-[13px] bg-rose-500/90 hover:bg-rose-500 text-white flex items-center gap-2 text-[13.5px] font-extrabold tracking-wide shrink-0 transition"
            >
              <Square className="w-3.5 h-3.5" fill="currentColor" />
              STOP
            </button>
          ) : (
            <button
              onClick={onPlay}
              disabled={isBusy || !activeInstance}
              className="cyan-play-btn h-[44px] px-7 rounded-[13px] flex items-center gap-2 text-[13.5px] font-extrabold tracking-wide disabled:opacity-60 shrink-0"
            >
              <Play className="w-4 h-4" fill="currentColor" />
              {isBusy ? 'LAUNCHING...' : 'PLAY'}
            </button>
          )}

          <div className="flex-1" />

          {/* Active Instance Quick FPS Gear */}
          {activeInstance && (
            <button
              onClick={() => onOpenInstanceSettings?.(activeInstance.id)}
              title={`Configure ${activeInstance.name} FPS (${profileLabel})`}
              className="h-[38px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hidden md:flex items-center gap-2 text-[11px] font-semibold text-slate-300 hover:text-cyan-200 transition shrink-0"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{profileLabel}</span>
            </button>
          )}
        </div>

        {/* Right Account / Wardrobe Pill */}
        <button
          onClick={onOpenWardrobe}
          title="Account, Skins & Abyss Capes"
          className="glass-dock h-[62px] w-[220px] rounded-[20px] px-3.5 flex items-center gap-3 hover:border-cyan-400/40 transition group shrink-0"
        >
          <SkinAvatar
            dataUrl={settings.customSkinData}
            size={40}
            fallbackText={(activeAccount?.username || 'P').slice(0, 2).toUpperCase()}
            className="rounded-xl border border-white/20 text-sm shrink-0"
          />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[13.5px] font-bold text-white truncate leading-tight">
              {activeAccount?.username || 'Player'}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${activeAccount?.type === 'microsoft' ? 'bg-emerald-400' : 'bg-slate-400'}`} />
              <span className="text-[11px] text-slate-400 capitalize">
                {activeAccount?.type || 'Offline'}
              </span>
            </div>
          </div>
          <FourPointSparkle className="w-5 h-5 text-slate-400 group-hover:text-cyan-300 transition shrink-0" />
        </button>
      </div>
    </div>
  )
}
