import { useState, useEffect, useMemo } from 'react'
import {
  Plus, Play, Folder, Trash2, Zap, X, Check, Download,
  Search, Copy, Pencil, Cpu, Package, Globe, AlertTriangle, Sparkles, Maximize2,
} from 'lucide-react'
import { FPS_PROFILES } from '../data/presets'

const RES_PRESETS = [
  { label: '720p', w: 1280, h: 720 },
  { label: '900p', w: 1600, h: 900 },
  { label: '1080p', w: 1920, h: 1080 },
]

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
  onOpenSettings,
}) {
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState(selectedEditId || activeInstanceId)
  const [searchQ, setSearchQ] = useState('')
  const [loaderFilter, setLoaderFilter] = useState('all')
  const [includeSnapshots, setIncludeSnapshots] = useState(false)
  const [mcVersions, setMcVersions] = useState(['1.21.11', '1.21.5', '1.21.4', '1.21.1', '1.20.6', '1.20.4', '1.20.1', '1.19.4', '1.18.2'])
  const [renaming, setRenaming] = useState(false)
  const [renameDraft, setRenameDraft] = useState('')
  const [stats, setStats] = useState(null)
  const [javaInfo, setJavaInfo] = useState(null)
  const [tuningBusy, setTuningBusy] = useState(false)
  const [toast, setToast] = useState(null)

  const [form, setForm] = useState({
    name: '1.21.4 Fabric',
    mcVersion: '1.21.4',
    loader: 'fabric',
    fpsProfile: 'BALANCED',
  })

  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2600) }

  useEffect(() => {
    if (selectedEditId) setEditingId(selectedEditId)
  }, [selectedEditId])

  useEffect(() => {
    window.abyssAPI?.getMcVersions?.(includeSnapshots).then((res) => {
      if (res?.versions?.length) {
        setMcVersions(res.versions.map((v) => v.id))
      }
    }).catch(() => {})
  }, [includeSnapshots])

  const filteredInstances = useMemo(() => {
    const q = searchQ.trim().toLowerCase()
    return instances.filter((inst) => {
      if (loaderFilter !== 'all' && inst.loader !== loaderFilter) return false
      if (q && !`${inst.name} ${inst.mcVersion} ${inst.loader}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [instances, searchQ, loaderFilter])

  const editingInst = instances.find((i) => i.id === editingId) || instances[0]

  useEffect(() => {
    if (!editingInst) return
    setRenaming(false)
    setRenameDraft(editingInst.name)
    window.abyssAPI?.getInstanceStats?.(editingInst.id).then((s) => setStats(s)).catch(() => setStats(null))
    window.abyssAPI?.autoFindJava?.(editingInst.mcVersion).then((j) => setJavaInfo(j)).catch(() => setJavaInfo(null))
  }, [editingInst?.id, editingInst?.mcVersion])

  const applyProfile = (inst, profile) => {
    const recRam = Math.min(8192, Math.max(2048, Math.round((systemRamMb * profile.ramFactor) / 256) * 256))
    onUpdateInstance(inst.id, {
      fpsProfile: profile.id,
      jvmArgs: profile.jvmArgs,
      width: profile.width,
      height: profile.height,
      ramMb: recRam,
    })
    flash(`Applied ${profile.label} (${recRam} MB RAM)`)
  }

  const runAutoTune = async (inst) => {
    if (!window.abyssAPI?.autoTune) return
    setTuningBusy(true)
    try {
      const res = await window.abyssAPI.autoTune({ instanceId: inst.id })
      if (res?.ramMb) {
        onUpdateInstance(inst.id, { ramMb: res.ramMb, jvmArgs: (res.flags || []).join(' ') })
        flash(`Auto-Tuned: ${res.ramMb} MB RAM + G1GC!`)
      }
    } catch (e) {
      flash(`Tune error: ${e.message}`)
    } finally {
      setTuningBusy(false)
    }
  }

  const handleDuplicate = async (inst) => {
    const newId = `inst-${Date.now()}`
    try {
      await window.abyssAPI?.duplicateInstance?.({ sourceId: inst.id, newId })
    } catch {}
    onCreateInstance({
      ...inst,
      id: newId,
      name: `${inst.name} (Copy)`,
      lastPlayed: null,
    })
    setEditingId(newId)
    flash(`Duplicated ${inst.name}`)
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
    flash(`Created ${inst.name}!`)
  }

  return (
    <div className="flex-1 flex gap-4 px-5 pb-5 overflow-hidden page-enter">
      {/* Left: Searchable Instance List */}
      <div className="w-[330px] glass-panel rounded-2xl p-4 flex flex-col gap-3 shrink-0 border border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-white">Instances</h2>
            <p className="text-[11px] text-slate-400">{instances.length} profile{instances.length === 1 ? '' : 's'} ready</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="cyan-play-btn px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            New
          </button>
        </div>

        {/* Search + Loader Filters */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search instances..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/35 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex gap-1.5">
            {[['all', 'All'], ['fabric', 'Fabric'], ['vanilla', 'Vanilla']].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setLoaderFilter(id)}
                className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition ${
                  loaderFilter === id
                    ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-200'
                    : 'bg-white/5 border border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {filteredInstances.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">No matching instances.</p>
          ) : filteredInstances.map((inst) => {
            const isSelected = editingInst?.id === inst.id
            const isActive = activeInstanceId === inst.id
            return (
              <div
                key={inst.id}
                onClick={() => setEditingId(inst.id)}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-400/20 to-fuchsia-500/10 border-cyan-400/70 shadow-[0_0_18px_rgba(34,211,238,0.12)]'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-xs font-black shrink-0 ${
                    inst.loader === 'fabric'
                      ? 'bg-gradient-to-br from-cyan-400/30 to-violet-500/30 border-cyan-400/40 text-cyan-100'
                      : 'bg-gradient-to-br from-emerald-400/25 to-slate-700/40 border-emerald-400/30 text-emerald-100'
                  }`}>
                    {inst.loader === 'fabric' ? 'FB' : 'MC'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white truncate">{inst.name}</span>
                      {isActive && <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-cyan-400/25 text-cyan-200 shrink-0">HOME</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      MC {inst.mcVersion} • {inst.ramMb || 4096} MB • {(inst.fpsProfile || 'BALANCED').replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Right: Detailed Instance Control Studio */}
      {editingInst ? (
        <div className="flex-1 glass-panel rounded-2xl p-5 flex flex-col gap-4 overflow-y-auto border border-white/10">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                {renaming ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && renameDraft.trim()) {
                          onUpdateInstance(editingInst.id, { name: renameDraft.trim() })
                          setRenaming(false)
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-black/50 border border-cyan-400 text-sm font-bold text-white"
                      autoFocus
                    />
                    <button
                      onClick={() => { if (renameDraft.trim()) onUpdateInstance(editingInst.id, { name: renameDraft.trim() }); setRenaming(false) }}
                      className="p-1.5 rounded-lg bg-emerald-500/25 text-emerald-200"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-black text-white truncate">{editingInst.name}</h2>
                    <button onClick={() => setRenaming(true)} title="Rename" className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {editingInst.fpsModsInstalled && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                    ABYSS CORE
                  </span>
                )}
                {javaInfo && (
                  <button
                    onClick={() => !javaInfo.ok && onOpenSettings?.()}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                      javaInfo.ok
                        ? 'bg-cyan-400/15 text-cyan-200 border-cyan-400/35'
                        : 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                    }`}
                  >
                    {javaInfo.ok ? <Check className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {javaInfo.ok ? `Java ${javaInfo.major} Ready` : `Need Java ${javaInfo.requiredMajor}`}
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Minecraft {editingInst.mcVersion} • <span className="text-cyan-300 font-semibold capitalize">{editingInst.loader}</span> • {editingInst.ramMb} MB RAM • {editingInst.width}×{editingInst.height}{editingInst.fullscreen ? ' (Fullscreen)' : ''}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleDuplicate(editingInst)}
                title="Duplicate Instance"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenFolder(`instances/${editingInst.id}`)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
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

          {toast && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-xs font-semibold text-emerald-200">
              {toast}
            </div>
          )}

          {/* Live Instance Stats + Quick Subfolders */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { label: 'Mods', value: stats?.mods ?? '—', sub: 'mods', icon: Package, color: 'text-cyan-300' },
              { label: 'Shaders', value: stats?.shaders ?? '—', sub: 'shaderpacks', icon: Sparkles, color: 'text-fuchsia-300' },
              { label: 'Packs', value: stats?.resourcepacks ?? '—', sub: 'resourcepacks', icon: Cpu, color: 'text-violet-300' },
              { label: 'Worlds', value: stats?.worlds ?? '—', sub: 'saves', icon: Globe, color: 'text-emerald-300' },
              { label: 'Crashes', value: stats?.crashes ?? '—', sub: 'crash-reports', icon: AlertTriangle, color: (stats?.crashes || 0) > 0 ? 'text-rose-300' : 'text-slate-400' },
            ].map(({ label, value, sub, icon: Icon, color }) => (
              <button
                key={sub}
                onClick={() => onOpenFolder(`instances/${editingInst.id}/${sub}`)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-start transition"
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  <span className="text-[9px] text-slate-500 uppercase">Open</span>
                </div>
                <span className="text-base font-black text-white mt-1">{value}</span>
                <span className="text-[10px] text-slate-400">{label}</span>
              </button>
            ))}
          </div>

          {/* FPS Profile Cards */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">Abyss FPS Profile</h3>
              </div>
              <button
                disabled={tuningBusy}
                onClick={() => runAutoTune(editingInst)}
                className="px-3 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-[11px] font-bold text-fuchsia-100 flex items-center gap-1 disabled:opacity-50"
              >
                <Cpu className="w-3 h-3" />
                {tuningBusy ? 'Tuning...' : 'Auto-Tune RAM & GC'}
              </button>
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

          {/* RAM + Resolution Presets */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">Heap Memory (RAM)</span>
                <span className="text-xs font-extrabold text-cyan-300">{editingInst.ramMb} MB</span>
              </div>
              <input
                type="range"
                min={1024}
                max={Math.min(12288, systemRamMb)}
                step={256}
                value={Math.min(editingInst.ramMb, Math.min(12288, systemRamMb))}
                onChange={(e) => onUpdateInstance(editingInst.id, { ramMb: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
              <p className="text-[10px] text-slate-400 mt-1">Safe max: {Math.min(12288, systemRamMb)} MB • System total: {systemRamMb} MB</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">Display Resolution</span>
                <button
                  onClick={() => onUpdateInstance(editingInst.id, { fullscreen: !editingInst.fullscreen })}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 border ${
                    editingInst.fullscreen
                      ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" />
                  Fullscreen
                </button>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={editingInst.width}
                  onChange={(e) => onUpdateInstance(editingInst.id, { width: Number(e.target.value) })}
                  className="w-20 px-2 py-1 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                />
                <span className="text-slate-400 text-xs">×</span>
                <input
                  type="number"
                  value={editingInst.height}
                  onChange={(e) => onUpdateInstance(editingInst.id, { height: Number(e.target.value) })}
                  className="w-20 px-2 py-1 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                />
                <div className="flex gap-1 ml-auto">
                  {RES_PRESETS.map((r) => (
                    <button
                      key={r.label}
                      onClick={() => onUpdateInstance(editingInst.id, { width: r.w, height: r.h })}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-200">JVM Performance Flags</span>
              <span className="text-[10px] text-emerald-300">Auto-sanitized on launch</span>
            </div>
            <input
              type="text"
              value={editingInst.jvmArgs}
              onChange={(e) => onUpdateInstance(editingInst.id, { jvmArgs: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-950/70 border border-white/15 text-[11px] font-mono text-cyan-200"
            />
          </div>

          {/* Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-auto pt-3 border-t border-white/10">
            <div className="flex items-center gap-2">
              {editingInst.loader === 'fabric' && (
                <button
                  onClick={() => onInstallFpsMods(editingInst)}
                  className="px-3.5 py-2 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-100 text-xs font-bold flex items-center gap-1.5 hover:bg-cyan-400/30"
                >
                  <Download className="w-3.5 h-3.5" />
                  Install Abyss Core (15 FPS Mods)
                </button>
              )}
              <button
                onClick={() => { onSelectActive(editingInst.id); flash('Pinned to Home!') }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200"
              >
                {activeInstanceId === editingInst.id ? 'Active on Home ✓' : 'Set Active on Home'}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4" onClick={() => setShowCreate(false)}>
          <div className="glass-panel rounded-2xl w-full max-w-[480px] p-5 border border-cyan-400/30 page-enter" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white">Create New Instance</h3>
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
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-400">Minecraft Version</label>
                    <label className="text-[10px] text-cyan-300 flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeSnapshots}
                        onChange={(e) => setIncludeSnapshots(e.target.checked)}
                        className="accent-cyan-400"
                      />
                      Snapshots
                    </label>
                  </div>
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
