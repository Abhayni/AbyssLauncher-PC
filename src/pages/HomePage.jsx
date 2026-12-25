import { Play, ChevronDown, Settings, Sparkles } from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'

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
  onOpenWardrobe,
}) {
  const isBusy = launchStatus.phase === 'preparing' || launchStatus.phase === 'fabric' || launchStatus.phase === 'downloading' || launchStatus.phase === 'starting'

  return (
    <div className="relative flex-1 flex flex-col justify-end overflow-hidden page-enter">
      {/* Right 3D Character + Abyss Cape on Holographic Cyan Pedestal */}
      <div className="absolute right-8 bottom-[82px] z-20 flex items-end justify-center pointer-events-auto">
        <Skin3DShowcase
          skinData={settings.customSkinData}
          capePreset={settings.capePreset}
          customCapeData={settings.customCapeData}
          showCape={settings.showCape}
          characterAnim={settings.characterAnim}
          capeAnim={settings.capeAnim}
          width={330}
          height={445}
          zoom={0.86}
        />
      </div>

      {/* Live Launch Status Pill (only shown when active) */}
      {isBusy && (
        <div className="absolute left-6 bottom-[90px] z-30 glass-dock rounded-2xl px-4 py-2.5 flex items-center gap-3 max-w-md page-enter">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{launchStatus.message}</p>
            <div className="w-52 h-1.5 rounded-full bg-white/15 mt-1 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300 transition-all duration-300"
                style={{ width: `${Math.max(8, launchStatus.percent || 10)}%` }}
              />
            </div>
          </div>
          <span className="text-[11px] font-bold text-cyan-300">{launchStatus.percent || 0}%</span>
        </div>
      )}

      {/* Floating Frosted-Glass Bottom Launch Dock */}
      <div className="relative z-30 flex items-center gap-3.5 px-5 pb-5 pt-2">
        <div className="glass-dock flex-1 h-[62px] rounded-[20px] px-2.5 flex items-center gap-3">
          {/* Instance Selector Pill */}
          <button
            onClick={onOpenInstanceSwitcher}
            className="h-[44px] min-w-[200px] max-w-[290px] px-3 rounded-[13px] bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 flex items-center gap-2.5 transition"
          >
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-400/80 to-cyan-500/80 border border-white/25 flex items-center justify-center text-[10px] font-black text-slate-950 shrink-0">
              {activeInstance?.loader === 'fabric' ? 'F' : 'M'}
            </div>
            <span className="text-[13px] font-semibold text-white truncate flex-1 text-left">
              {activeInstance ? `${activeInstance.name}` : 'Select Instance'}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {/* Neon Cyan PLAY CTA */}
          <button
            onClick={onPlay}
            disabled={isBusy}
            className="cyan-play-btn h-[44px] px-7 rounded-[13px] flex items-center gap-2 text-[13.5px] font-extrabold tracking-wide disabled:opacity-60"
          >
            <Play className="w-4 h-4" fill="currentColor" />
            {isBusy ? 'LAUNCHING...' : launchStatus.phase === 'running' ? 'RUNNING' : 'PLAY'}
          </button>

          <div className="flex-1" />

          {/* Active Instance Quick FPS Gear */}
          {activeInstance && (
            <button
              onClick={() => onOpenInstanceSettings(activeInstance.id)}
              title={`Configure ${activeInstance.name} FPS (${activeInstance.fpsProfile})`}
              className="h-[38px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center gap-2 text-[11px] font-semibold text-slate-300 hover:text-cyan-200 transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{activeInstance.fpsProfile.replace('_', ' ')}</span>
            </button>
          )}
        </div>

        {/* Right Account / Wardrobe Pill */}
        <button
          onClick={onOpenWardrobe}
          title="Account, Skins & Abyss Capes"
          className="glass-dock h-[62px] min-w-[230px] max-w-[270px] rounded-[20px] px-3.5 flex items-center gap-3 hover:border-cyan-400/40 transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/20 flex items-center justify-center overflow-hidden shrink-0">
            <span className="text-sm font-extrabold text-cyan-200">
              {(activeAccount?.username || 'P').slice(0, 2).toUpperCase()}
            </span>
          </div>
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
