import { X, Play, Settings, Plus } from 'lucide-react'

export default function InstanceSwitcherModal({
  instances,
  activeInstanceId,
  onSelect,
  onPlay,
  onConfigure,
  onManageAll,
  onNewInstance,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="glass-panel rounded-2xl w-full max-w-[540px] p-5 page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white">Instances</h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#3CC2B8]/20 text-[#63D6CD]">
              {instances.length} installed
            </span>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {instances.map((inst) => {
            const active = inst.id === activeInstanceId
            return (
              <div
                key={inst.id}
                onClick={() => { onSelect(inst.id); onClose() }}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                  active
                    ? 'bg-[#3CC2B8]/15 border-[#3CC2B8]/70'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#3CC2B8]/30 to-violet-500/30 border border-white/15 flex items-center justify-center text-xs font-bold text-[#A7ECE6] shrink-0">
                  {inst.loader === 'fabric' ? 'FB' : 'MC'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white truncate">{inst.name}</span>
                    {inst.fpsModsInstalled && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-300">
                        FPS MODS
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {inst.mcVersion} • {inst.loader} • {inst.fpsProfile} • {inst.ramMb} MB RAM
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onConfigure(inst.id); onClose() }}
                  title="Instance FPS & Settings"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onSelect(inst.id); onPlay(inst); onClose() }}
                  title="Launch Instance"
                  className="w-8 h-8 rounded-lg cyan-play-btn flex items-center justify-center"
                >
                  <Play className="w-3.5 h-3.5 ml-0.5" fill="currentColor" />
                </button>
              </div>
            )
          })}
        </div>

        <div className="flex gap-2.5 mt-4 pt-3 border-t border-white/10">
          <button
            onClick={() => { onClose(); onManageAll() }}
            className="flex-1 py-2.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-100 transition"
          >
            Manage All
          </button>
          <button
            onClick={() => { onClose(); onNewInstance() }}
            className="flex-1 py-2.5 rounded-xl cyan-play-btn text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            New Instance
          </button>
        </div>
      </div>
    </div>
  )
}
