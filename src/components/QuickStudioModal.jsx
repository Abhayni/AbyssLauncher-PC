import { X, Download, Sparkles } from 'lucide-react'
import { WALLPAPER_PRESETS, PARTICLE_EFFECTS, CAPE_PRESETS } from '../data/presets'

export default function QuickStudioModal({
  settings,
  onUpdateSettings,
  onInstallFpsPack,
  onOpenFullSettings,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="glass-panel rounded-2xl w-full max-w-[600px] p-5 page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-orange-400" />
            <h2 className="text-base font-bold text-white">Abyss Quick Studio</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30">PC v2.1</span>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Backdrop Wallpaper</p>
            <div className="grid grid-cols-6 gap-2">
              {WALLPAPER_PRESETS.map((wp) => {
                const active = settings.wallpaper === wp.id && !settings.customWallpaperData
                return (
                  <button
                    key={wp.id}
                    onClick={() => onUpdateSettings({ wallpaper: wp.id, customWallpaperData: null })}
                    className={`rounded-xl p-1 border transition ${
                      active ? 'border-cyan-400 bg-cyan-400/15' : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div
                      className="h-8 w-full rounded-lg bg-cover bg-center"
                      style={wp.image ? { backgroundImage: `url(${wp.image})` } : { background: wp.gradient }}
                    />
                    <span className={`block text-[10px] mt-1 truncate ${active ? 'text-cyan-300 font-bold' : 'text-slate-300'}`}>
                      {wp.label.split(' ')[0]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Background Animation</p>
            <div className="flex flex-wrap gap-1.5">
              {PARTICLE_EFFECTS.map((ef) => {
                const active = settings.particleEffect === ef.id
                return (
                  <button
                    key={ef.id}
                    onClick={() => onUpdateSettings({ particleEffect: ef.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      active
                        ? 'bg-cyan-400/25 border-cyan-400 text-cyan-100'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {ef.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Abyss 3D Cape</p>
            <div className="flex flex-wrap gap-1.5">
              {CAPE_PRESETS.map((cape) => {
                const active = settings.capePreset === cape.id && !settings.customCapeData
                return (
                  <button
                    key={cape.id}
                    onClick={() => onUpdateSettings({ capePreset: cape.id, customCapeData: null, activeCapeId: null, showCape: cape.id !== 'none' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                      active
                        ? 'bg-cyan-400/25 border-cyan-400 text-cyan-100'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: cape.color }} />
                    {cape.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">3D Character & Cape Animation</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'showCape', label: 'Show Cape' },
                { key: 'characterAnim', label: 'Character Anim' },
                { key: 'capeAnim', label: 'Cape Anim' },
              ].map(({ key, label }) => {
                const on = settings[key]
                return (
                  <button
                    key={key}
                    onClick={() => onUpdateSettings({ [key]: !on })}
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-medium transition ${
                      on ? 'bg-cyan-400/15 border-cyan-400/60 text-cyan-100' : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`w-7 h-4 rounded-full p-0.5 flex items-center transition ${on ? 'bg-cyan-400 justify-end' : 'bg-slate-700 justify-start'}`}>
                      <span className="w-3 h-3 rounded-full bg-[#06111e]" />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              onClick={() => { onInstallFpsPack(); onClose() }}
              className="px-3.5 py-2 rounded-xl bg-cyan-400/20 border border-cyan-400/50 text-cyan-100 text-xs font-semibold flex items-center gap-2 hover:bg-cyan-400/30 transition"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              Install 15 FPS Mods to Active Instance
            </button>
            <button
              onClick={() => { onClose(); onOpenFullSettings() }}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Full Settings →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
