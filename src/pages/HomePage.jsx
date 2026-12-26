import { useState } from 'react'
import {
  Play, Square, ChevronRight, ShoppingBag, Shirt, Users, Server,
  AlertTriangle, Terminal, Sparkles, Check, X, ExternalLink, Video, DoorOpen, Gift,
} from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'

function BlockIcon({ loader }) {
  return (
    <div
      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 shadow-lg ${
        loader === 'fabric'
          ? 'bg-gradient-to-br from-[#0f3d47] via-[#0e7490] to-[#082f49] border-cyan-400/40'
          : 'bg-gradient-to-br from-[#3f6212] via-[#15803d] to-[#78350f] border-emerald-400/30'
      }`}
    >
      <div className="text-center leading-none">
        <span className="text-xs font-black text-white drop-shadow">{loader === 'fabric' ? 'FB' : 'MC'}</span>
      </div>
    </div>
  )
}

export default function HomePage({
  activeInstance,
  settings,
  eco,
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
  onOpenInstances,
}) {
  const [showChecklist, setShowChecklist] = useState(true)
  const [promoIdx, setPromoIdx] = useState(0)

  const isBusy =
    launchStatus.phase === 'preparing' ||
    launchStatus.phase === 'fabric' ||
    launchStatus.phase === 'downloading' ||
    launchStatus.phase === 'starting'
  const isRunning = launchStatus.phase === 'running'
  const isError = launchStatus.phase === 'error'
  const profileLabel = (activeInstance?.fpsProfile || 'BALANCED').replace(/_/g, ' ')

  const steps = [
    { done: Boolean(settings?.customSkinData), label: 'Change your skin', reward: '+20', action: () => onOpenWardrobe?.('skins') },
    { done: Boolean(eco?.friends?.length > 0), label: 'Add a friend', reward: '+30', action: () => onOpenFriends?.() },
    { done: Boolean(eco?.user), label: 'Link Abyss Account', reward: '+50', action: () => onOpenFriends?.() },
    { done: Boolean(activeInstance?.fpsModsInstalled), label: 'Install Abyss Core FPS', reward: '+40', action: () => onOpenMods?.() },
  ]
  const doneCount = steps.filter((s) => s.done).length

  const promos = [
    {
      title: 'ABYSS ACCOUNTS',
      sub: 'Unique ID & live friends',
      cta: 'OPEN',
      color: 'from-[#3b1512] via-[#7c2d12] to-[#ea580c]',
      onClick: () => {
        if (window.abyssAPI?.openExternal) window.abyssAPI.openExternal(ABYSS_PORTAL_URL)
        else window.open(ABYSS_PORTAL_URL, '_blank', 'noopener,noreferrer')
      },
    },
    {
      title: 'ABYSS CORE FPS',
      sub: '15 Fabric mods in 1 click',
      cta: 'INSTALL',
      color: 'from-[#1f1024] via-[#581c87] to-[#c026d3]',
      onClick: () => onOpenMods?.(),
    },
    {
      title: 'GITHUB RELEASES',
      sub: 'By Abhay (@Abhayni)',
      cta: 'VISIT',
      color: 'from-[#0f172a] via-[#1e293b] to-[#ea580c]',
      onClick: () => window.abyssAPI?.openExternal?.('https://github.com/Abhayni/AbyssLauncher-PC'),
    },
  ]
  const promo = promos[promoIdx % promos.length]

  const playtimeHours = ((activeInstance?.playtimeMinutes || 0) / 60).toFixed(1)

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden px-4 sm:px-6 pb-4 page-enter">
      {/* Dramatic radial volcanic light behind center 3D skin */}
      <div className="pointer-events-none absolute inset-0 magma-rays opacity-75 z-0" />

      {/* Main 3-Column Lobby Grid — balanced on 1200×700, 1920×1080 & fullscreen! */}
      <div className="relative z-10 flex-1 w-full max-w-[1460px] mx-auto grid grid-cols-[158px_1fr_248px] xl:grid-cols-[190px_1fr_280px] gap-4 xl:gap-8 items-center min-h-0">
        {/* Left Vertical Shortcut Cards (4 glowing magma cards) */}
        <div className="flex flex-col gap-2.5 xl:gap-3.5">
          {[
            {
              id: 'shop',
              title: 'Shop',
              sub: '28 Abyss Cosmetics',
              grad: 'from-[#3a1a12] via-[#261210] to-[#160d0e]',
              icon: ShoppingBag,
              accent: 'text-amber-300',
              onClick: () => onOpenWardrobe?.('shop'),
            },
            {
              id: 'skin',
              title: 'My skin',
              sub: 'Skins & Capes Library',
              grad: 'from-[#2e151d] via-[#1c1014] to-[#140c0d]',
              icon: Shirt,
              accent: 'text-orange-300',
              onClick: () => onOpenWardrobe?.('skins'),
            },
            {
              id: 'friends',
              title: 'Play with friends',
              sub: 'Live status & chat',
              grad: 'from-[#311d11] via-[#201311] to-[#140d0d]',
              icon: Users,
              accent: 'text-orange-400',
              onClick: () => onOpenFriends?.(),
            },
            {
              id: 'mods',
              title: 'Mods & FPS',
              sub: 'Mods, Shaders & Packs',
              grad: 'from-[#1a221c] via-[#161515] to-[#130d0e]',
              icon: Server,
              accent: 'text-emerald-300',
              onClick: () => onOpenMods?.(),
            },
          ].map(({ id, title, sub, grad, icon: Icon, accent, onClick }) => (
            <button
              key={id}
              onClick={onClick}
              className={`group relative overflow-hidden rounded-2xl p-3 xl:p-3.5 text-left border border-orange-500/30 hover:border-orange-400/80 bg-gradient-to-br ${grad} shadow-[0_8px_22px_rgba(0,0,0,0.55)] transition hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-xl bg-black/45 border border-white/10 flex items-center justify-center">
                  <Icon className={`w-4 h-4 ${accent}`} />
                </div>
                <span className="text-[10px] text-orange-300/60 group-hover:text-orange-200 transition">→</span>
              </div>
              <p className="text-xs xl:text-sm font-black text-white leading-tight">{title}</p>
              <p className="text-[9.5px] xl:text-[10.5px] text-slate-400 truncate mt-0.5">{sub}</p>
            </button>
          ))}
        </div>

        {/* Center: Live 3D Character on Volcanic Pedestal + Rooms/Clips Pills */}
        <div className="flex flex-col items-center justify-end h-full min-h-0 pb-1">
          <div className="relative flex flex-col items-center justify-end">
            <Skin3DShowcase
              skinData={settings.customSkinData}
              skinModel={settings.skinModel || 'auto-detect'}
              capePreset={settings.capePreset}
              customCapeData={settings.customCapeData}
              showCape={settings.showCape}
              characterAnim={settings.characterAnim}
              capeAnim={settings.capeAnim}
              equipped={eco?.user?.equipped || {}}
              width={320}
              height={400}
              zoom={0.86}
            />
            <div className="flex items-center gap-2 -mt-2 z-20">
              <button
                onClick={() => onOpenFriends?.()}
                className="magma-pill px-3.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-100 flex items-center gap-1.5"
              >
                <DoorOpen className="w-3.5 h-3.5 text-orange-400" />
                Rooms
              </button>
              <button
                onClick={() => window.abyssAPI?.openFolder?.('')}
                className="magma-pill px-3.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-100 flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5 text-orange-300" />
                Clips
              </button>
            </div>
          </div>
        </div>

        {/* Right Floating Widgets: First Steps Checklist + Promo Card */}
        <div className="hidden md:flex flex-col gap-3 items-stretch">
          {showChecklist && (
            <div className="magma-panel rounded-2xl p-3.5 border border-orange-500/25 space-y-2.5">
              <div className="steps-bar"><span style={{ width: `${(doneCount / Math.max(1, steps.length)) * 100}%` }} /></div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white">First steps</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-orange-300">{doneCount}/{steps.length}</span>
                  <button onClick={() => setShowChecklist(false)} className="text-slate-500 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all"
                  style={{ width: `${(doneCount / steps.length) * 100}%` }}
                />
              </div>
              <div className="space-y-1.5">
                {steps.map((s) => (
                  <div key={s.label} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className={`flex items-center gap-1.5 truncate ${s.done ? 'text-emerald-300' : 'text-slate-200'}`}>
                      {s.done ? <Check className="w-3 h-3 shrink-0" /> : <span className="w-3 h-3 rounded-full border border-white/25 shrink-0" />}
                      <span className="truncate">{s.label}</span>
                    </span>
                    {!s.done ? (
                      <button
                        onClick={s.action}
                        className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-orange-500/35 text-[10px] font-bold text-white shrink-0"
                      >
                        Start
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-300 shrink-0">{s.reward}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Promo Banner Card (Slideable like Discord card in Image 6) */}
          <div className={`rounded-2xl p-4 bg-gradient-to-br ${promo.color} border border-orange-400/35 shadow-[0_12px_28px_rgba(0,0,0,0.5)] space-y-2.5`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-black text-white leading-tight">{promo.title}</p>
                <p className="text-[11px] text-orange-100/80 mt-0.5">{promo.sub}</p>
              </div>
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
            </div>
            <button
              onClick={promo.onClick}
              className="px-3.5 py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-950 text-[11px] font-black flex items-center gap-1.5 shadow"
            >
              <ExternalLink className="w-3 h-3" /> {promo.cta}
            </button>
            <div className="flex items-center justify-center gap-1.5 pt-0.5">
              {promos.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPromoIdx(i)}
                  className={`h-1.5 rounded-full transition-all ${promoIdx === i ? 'w-4 bg-white' : 'w-1.5 bg-white/35'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Progress or Error Banner (above bottom dock — NEVER hides failures!) */}
      {(isBusy || isError) && (
        <div className="relative z-30 flex justify-center pb-2">
          {isBusy ? (
            <div className="glass-dock rounded-2xl px-4 py-2.5 w-full max-w-[660px] flex items-center gap-3 border border-orange-400/45">
              <div className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">{launchStatus.message}</p>
                <div className="w-full h-1.5 rounded-full bg-white/15 mt-1 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-red-500 transition-all duration-300"
                    style={{ width: `${Math.max(8, launchStatus.percent || 10)}%` }}
                  />
                </div>
              </div>
              <span className="text-[11px] font-black text-orange-300 shrink-0">{launchStatus.percent || 0}%</span>
            </div>
          ) : (
            <div className="glass-dock rounded-2xl px-4 py-2.5 w-full max-w-[660px] border border-rose-500/70 bg-rose-950/75 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <p className="text-xs font-bold text-rose-100 truncate">{launchStatus.message}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  onClick={onOpenConsole}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white flex items-center gap-1"
                >
                  <Terminal className="w-3 h-3" /> Console
                </button>
                <button
                  onClick={onOpenSettings}
                  className="px-2.5 py-1 rounded-lg bg-orange-500/30 hover:bg-orange-500/45 text-[10px] font-bold text-orange-100"
                >
                  Fix Java
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Centered Obsidian-Magma Launch Dock (exact match to Image 6) */}
      <div className="relative z-30 flex justify-center pt-1">
        <div className="glass-dock w-full max-w-[680px] rounded-[20px] p-2.5 flex items-center gap-3">
          <button
            onClick={onOpenInstances || onOpenInstanceSwitcher}
            className="flex-1 flex items-center gap-3 px-2 py-1 rounded-xl hover:bg-white/5 transition min-w-0 text-left"
          >
            <BlockIcon loader={activeInstance?.loader} />
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-400">Playing Today</p>
              <p className="text-lg font-black text-white truncate leading-tight">
                {activeInstance?.name || 'Select Instance'}
              </p>
              <div className="flex items-center gap-2 text-[10.5px] text-slate-400 mt-0.5 truncate">
                <span className="capitalize">{activeInstance?.loader || 'fabric'} • {activeInstance?.mcVersion || '1.21.4'}</span>
                <span>• {playtimeHours} h</span>
                <span className="text-orange-300 font-bold">{profileLabel}</span>
              </div>
              <p className="text-[10px] font-bold text-slate-300 flex items-center gap-0.5 mt-0.5">
                Change modpack <ChevronRight className="w-3 h-3 text-orange-400" />
              </p>
            </div>
          </button>

          {/* Big Molten Red-Orange PLAY / STOP CTA */}
          <div className="flex flex-col items-stretch gap-1.5 shrink-0 w-[195px]">
            {isRunning ? (
              <button
                onClick={onStop}
                className="h-[54px] rounded-2xl bg-rose-600 hover:bg-rose-500 border border-rose-300/50 text-white font-black text-lg flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(225,29,72,0.5)] transition"
              >
                <Square className="w-4 h-4" fill="currentColor" /> STOP
              </button>
            ) : (
              <button
                onClick={onPlay}
                disabled={isBusy || !activeInstance}
                className="magma-play-btn h-[54px] rounded-2xl font-black text-lg flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Play className="w-5 h-5" fill="currentColor" />
                {isBusy ? 'Starting...' : 'Play'}
              </button>
            )}
            <button
              onClick={() => activeInstance && onOpenInstanceSettings?.(activeInstance.id)}
              className="h-6 rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-300 flex items-center justify-center gap-1.5"
            >
              <Gift className="w-3 h-3 text-amber-400" />
              {activeInstance?.fpsModsInstalled ? 'Abyss Core Active ✓' : 'Configure FPS & RAM'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
