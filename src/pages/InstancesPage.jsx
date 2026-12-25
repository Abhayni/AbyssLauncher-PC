import { useState, useEffect } from 'react'
import { Plus, Play, Folder, Trash2, Zap, X, Check, Download } from 'lucide-react'
import { FPS_PROFILES } from '../data/presets'

export default function InstancesPage({
  instances,
  activeInstanceId,
  selectedEditId,
  systemRamMb = 8192,
  onSelectActive,
  onCreateInstance,
  onUpdateInstance,
  onDeleteInstance,
  onLaunch,
  onInstallFpsMods,
  onOpenFolder,
}) {
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState(selectedEditId || activeInstanceId)
  const [mcVersions, setMcVersions] = useState(['1.21.4', '1.21.3', '1.21.1', '1.20.6', '1.20.4', '1.20.1', '1.19.4', '1.18.2'])
  const [form, setForm] = useState({
    name: '1.21.4 Fabric',
    mcVersion: '1.21.4',
    loader: 'fabric',
    includeFpsMods: true,
    fpsProfile: 'BALANCED',
  })

  useEffect(() => {
    if (selectedEditId) setEditingId(selectedEditId)
  }, [selectedEditId])

  useEffect(() => {
    window.abyssAPI?.getMcVersions?.().then((res) => {
      if (res?.versions?.length) {
        setMcVersions(res.versions.filter((v) => v.type === 'release').map((v) => v.id))
      }
    }).catch(() => {})
  }, [])

  const editingInst = instances.find((i) => i.id === editingId) || instances[0]

  const applyProfile = (inst, profile) => {
    const recRam = Math.min(8192, Math.max(2048, Math.round((systemRamMb * profile.ramFactor) / 256) * 256))
    onUpdateInstance(inst.id, {
      fpsProfile: profile.id,
      jvmArgs: profile.jvmArgs,
      width: profile.width,
      height: profile.height,
      ramMb: recRam,
    })
  }

  const handleCreate = async () => {
    const prof = FPS_PROFILES.find((p) => p.id === form.fpsProfile) || FPS_PROFILES[1]
    const id = `inst-${Date.now()}`
    const inst = {
      id,
      name: form.name.trim() || `${form.mcVersion} ${form.loader === 'fabric' ? 'Fabric' : 'Vanilla'}`,
      mcVersion: form.mcVersion,
      loader: form.loader,
      loaderVersion: 'latest',
      fpsProfile: prof.id,
      ramMb: Math.min(6144, Math.max(2048, Math.round((systemRamMb * prof.ramFactor) / 256) * 256)),
      jvmArgs: prof.jvmArgs,
      width: prof.width,
      height: prof.height,
      fullscreen: false,
      playtimeMinutes: 0,
      lastPlayed: null,
      fpsModsInstalled: false,
    }
    onCreateInstance(inst)
    setEditingId(id)
    setShowCreate(false)
    if (form.loader === 'fabric' && form.includeFpsMods) {
      await onInstallFpsMods(inst)
    }
  }

  return (
    <div className="flex-1 flex gap-4 px-5 pb-5 overflow-hidden page-enter">
      {/* Left: Instance List */}
      <div className="w-[340px] glass-panel rounded-2xl p-4 flex flex-col shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-white">Instances</h2>
            <p className="text-[11px] text-slate-400">Manage versions & per-instance FPS</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="cyan-play-btn px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            New
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {instances.map((inst) => {
            const isSelected = editingInst?.id === inst.id
            const isActive = activeInstanceId === inst.id
            return (
              <div
                key={inst.id}
                onClick={() => setEditingId(inst.id)}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  isSelected ? 'bg-cyan-400/15 border-cyan-400/70' : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400/30 to-violet-500/30 border border-white/15 flex items-center justify-center text-xs font-bold text-cyan-200 shrink-0">
                    {inst.loader === 'fabric' ? 'FB' : 'MC'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white truncate">{inst.name}</span>
                      {isActive && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-400/25 text-cyan-200">ACTIVE</span>}
                    </div>
                    <p className="text-[11px] text-slate-400">{inst.mcVersion} • {inst.loader} • {inst.fpsProfile.replace('_', ' ')}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Right: Selected Instance Details & FPS Tuning */}
      {editingInst ? (
        <div className="flex-1 glass-panel rounded-2xl p-5 flex flex-col overflow-y-auto">
          <div className="flex items-start justify-between pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-white">{editingInst.name}</h2>
                {editingInst.fpsModsInstalled && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                    15 FPS MODS
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Minecraft {editingInst.mcVersion} • Loader: <span className="text-cyan-300 font-semibold capitalize">{editingInst.loader}</span> • RAM: {editingInst.ramMb} MB
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenFolder(`instances/${editingInst.id}`)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
              >
                <Folder className="w-3.5 h-3.5" />
                Folder
              </button>
              <button
                onClick={() => { onSelectActive(editingInst.id); onLaunch(editingInst) }}
                className="cyan-play-btn px-5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" fill="currentColor" />
                PLAY
              </button>
            </div>
          </div>

          {/* FPS Profile Cards */}
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">Abyss FPS Profile (Per-Instance)</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {FPS_PROFILES.map((p) => {
                const selected = editingInst.fpsProfile === p.id
                return (
                  <button
                    key={p.id}
                    onClick={() => applyProfile(editingInst, p)}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      selected
                        ? 'bg-cyan-400/20 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-extrabold ${selected ? 'text-cyan-200' : 'text-white'}`}>{p.label}</span>
                      {selected && <Check className="w-4 h-4 text-cyan-300" />}
                    </div>
                    <p className="text-[10px] font-semibold text-cyan-300/90 mb-1">{p.badge}</p>
                    <p className="text-[11px] text-slate-400 leading-snug">{p.desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* RAM + Resolution + JVM Args */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">Memory (Heap RAM)</span>
                <span className="text-xs font-bold text-cyan-300">{editingInst.ramMb} MB</span>
              </div>
              <input
                type="range"
                min={1024}
                max={Math.min(16384, systemRamMb)}
                step={256}
                value={editingInst.ramMb}
                onChange={(e) => onUpdateInstance(editingInst.id, { ramMb: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
              <p className="text-[10px] text-slate-400 mt-1">System total: {systemRamMb} MB</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <span className="text-xs font-semibold text-slate-200 block mb-2">Window Resolution</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={editingInst.width}
                  onChange={(e) => onUpdateInstance(editingInst.id, { width: Number(e.target.value) })}
                  className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                />
                <span className="text-slate-400 text-xs">×</span>
                <input
                  type="number"
                  value={editingInst.height}
                  onChange={(e) => onUpdateInstance(editingInst.id, { height: Number(e.target.value) })}
                  className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 mt-3">
            <span className="text-xs font-semibold text-slate-200 block mb-1.5">JVM Performance Flags</span>
            <input
              type="text"
              value={editingInst.jvmArgs}
              onChange={(e) => onUpdateInstance(editingInst.id, { jvmArgs: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-950/70 border border-white/15 text-[11px] font-mono text-cyan-200"
            />
          </div>

          {/* Actions Row */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              {editingInst.loader === 'fabric' && (
                <button
                  onClick={() => onInstallFpsMods(editingInst)}
                  className="px-3.5 py-2 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-100 text-xs font-semibold flex items-center gap-1.5 hover:bg-cyan-400/30"
                >
                  <Download className="w-3.5 h-3.5" />
                  Auto-Install 15 FPS Mods
                </button>
              )}
              <button
                onClick={() => onSelectActive(editingInst.id)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200"
              >
                {activeInstanceId === editingInst.id ? 'Selected on Home' : 'Set Active on Home'}
              </button>
            </div>
            {instances.length > 1 && (
              <button
                onClick={() => onDeleteInstance(editingInst.id)}
                className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Create New Instance Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowCreate(false)}>
          <div className="glass-panel rounded-2xl w-full max-w-[460px] p-5 page-enter" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Create New Instance</h3>
              <button onClick={() => setShowCreate(false)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Instance Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Minecraft Version</label>
                  <select
                    value={form.mcVersion}
                    onChange={(e) => setForm({ ...form, mcVersion: e.target.value, name: `${e.target.value} ${form.loader === 'fabric' ? 'Fabric' : 'Vanilla'}` })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white"
                  >
                    {mcVersions.map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Mod Loader</label>
                  <select
                    value={form.loader}
                    onChange={(e) => setForm({ ...form, loader: e.target.value, name: `${form.mcVersion} ${e.target.value === 'fabric' ? 'Fabric' : 'Vanilla'}` })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white"
                  >
                    <option value="fabric">Fabric (Recommended FPS)</option>
                    <option value="vanilla">Vanilla</option>
                  </select>
                </div>
              </div>

              {form.loader === 'fabric' && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, includeFpsMods: !form.includeFpsMods })}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition ${
                    form.includeFpsMods ? 'bg-cyan-400/15 border-cyan-400/60' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold text-white">Do you want Abyss FPS Mods?</p>
                    <p className="text-[11px] text-slate-400">Auto-installs 15 Modrinth Fabric mods (Sodium, Lithium, etc.)</p>
                  </div>
                  <span className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition ${form.includeFpsMods ? 'bg-cyan-400 justify-end' : 'bg-slate-700 justify-start'}`}>
                    <span className="w-3.5 h-3.5 rounded-full bg-[#06111e]" />
                  </span>
                </button>
              )}

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Default FPS Profile</label>
                <div className="grid grid-cols-3 gap-2">
                  {FPS_PROFILES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setForm({ ...form, fpsProfile: p.id })}
                      className={`py-2 rounded-xl border text-xs font-bold transition ${
                        form.fpsProfile === p.id ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200' : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 mt-5">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-semibold text-slate-200">
                Cancel
              </button>
              <button onClick={handleCreate} className="flex-1 py-2.5 rounded-xl cyan-play-btn text-xs font-extrabold">
                Create Instance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
