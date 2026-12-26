import { useState, useEffect, useMemo } from 'react'
import {
  Plus, Play, Settings, Search, Clock, X, Check, Folder, Copy, Trash2,
  Zap, Cpu, Download, Package, Sparkles, Globe, AlertTriangle, Maximize2, Pencil,
} from 'lucide-react'
import { FPS_PROFILES } from '../data/presets'

const RES_PRESETS = [
  { label: '720p', w: 1280, h: 720 },
  { label: '900p', w: 1600, h: 900 },
  { label: '1080p', w: 1920, h: 1080 },
]

function InstanceArtTile({ inst }) {
  const n = (inst.name || '').toLowerCase()
  let grad = 'from-[#0c4a6e] via-[#0e7490] to-[#082f49]'
  let badge = 'FB'
  let glyph = '◆'
  if (n.includes('smp') || n.includes('magma') || n.includes('abyss')) {
    grad = 'from-[#7c2d12] via-[#c2410c] to-[#431407]'
    glyph = '⬡'
    badge = 'SMP'
  } else if (n.includes('pvp') || n.includes('client') || inst.loader === 'forge') {
    grad = 'from-[#134e4a] via-[#0f766e] to-[#042f2e]'
    glyph = '⚔'
    badge = 'PVP'
  } else if (n.includes('shader') || inst.loader === 'neoforge') {
    grad = 'from-[#7c2d12] via-[#d97706] to-[#1d4ed8]'
    glyph = '☀'
    badge = 'HD'
  } else if (inst.loader === 'vanilla' || n.includes('vanilla') || n.includes('survival')) {
    grad = 'from-[#3f6212] via-[#15803d] to-[#713f12]'
    glyph = '■'
    badge = 'MC'
  }
  return (
    <div className={`w-[74px] h-[74px] rounded-2xl bg-gradient-to-br ${grad} border border-orange-400/35 shadow-[0_8px_20px_rgba(0,0,0,0.55)] flex flex-col items-center justify-center shrink-0`}>
      <span className="text-2xl text-white drop-shadow leading-none">{glyph}</span>
      <span className="text-[9px] font-black uppercase tracking-wider text-white/85 mt-1">{badge}</span>
    </div>
  )
}

function formatPlaytime(mins = 0) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h} h ${String(m).padStart(2, '0')} m played`
}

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
  onOpenMods,
}) {
  const [searchQ, setSearchQ] = useState('')
  const [loaderFilter, setLoaderFilter] = useState('all')
  const [showCreate, setShowCreate] = useState(false)
  const [settingsId, setSettingsId] = useState(selectedEditId || null)
  const [includeSnapshots, setIncludeSnapshots] = useState(false)
  const [mcVersions, setMcVersions] = useState(['1.21.11', '1.21.5', '1.21.4', '1.21.1', '1.20.6', '1.20.4', '1.20.1', '1.19.4'])
  const [stats, setStats] = useState(null)
  const [javaInfo, setJavaInfo] = useState(null)
  const [tuningBusy, setTuningBusy] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [renameDraft, setRenameDraft] = useState('')
  const [toast, setToast] = useState(null)

  const [form, setForm] = useState({
    name: 'Minecraft 1.21.4',
    mcVersion: '1.21.4',
    loader: 'fabric',
    fpsProfile: 'BALANCED',
  })

  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2600) }

  useEffect(() => {
    if (selectedEditId) setSettingsId(selectedEditId)
  }, [selectedEditId])

  useEffect(() => {
    window.abyssAPI?.getMcVersions?.(includeSnapshots).then((res) => {
      if (res?.versions?.length) setMcVersions(res.versions.map((v) => v.id))
    }).catch(() => {})
  }, [includeSnapshots])

  const editingInst = instances.find((i) => i.id === settingsId) || null

  useEffect(() => {
    if (!editingInst) return
    setRenaming(false)
    setRenameDraft(editingInst.name)
    window.abyssAPI?.getInstanceStats?.(editingInst.id).then((s) => setStats(s)).catch(() => setStats(null))
    window.abyssAPI?.autoFindJava?.(editingInst.mcVersion).then((j) => setJavaInfo(j)).catch(() => setJavaInfo(null))
  }, [editingInst?.id, editingInst?.mcVersion])

  const filtered = useMemo(() => {
    const q = searchQ.trim().toLowerCase()
    return instances.filter((inst) => {
      if (loaderFilter !== 'all' && inst.loader !== loaderFilter) return false
      if (q && !`${inst.name} ${inst.mcVersion} ${inst.loader}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [instances, searchQ, loaderFilter])

  const handleCreate = () => {
    const prof = FPS_PROFILES.find((p) => p.id === form.fpsProfile) || FPS_PROFILES[1]
    const id = `inst-${Date.now()}`
    const inst = {
      id,
      name: form.name.trim() || `Minecraft ${form.mcVersion}`,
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
    setShowCreate(false)
    flash(`Created ${inst.name}!`)
  }

  const handleDuplicate = async (inst) => {
    const newId = `inst-${Date.now()}`
    try { await window.abyssAPI?.duplicateInstance?.({ sourceId: inst.id, newId }) } catch {}
    onCreateInstance({ ...inst, id: newId, name: `${inst.name} (Copy)`, lastPlayed: null })
    setSettingsId(newId)
    flash(`Duplicated ${inst.name}`)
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

  return (
    <div className="flex-1 flex flex-col px-5 pb-5 gap-4 overflow-hidden page-enter">
      {/* Toolbar Row (exact match to Image 1) */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-black text-white tracking-tight">Instances</h1>
          <span className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/10 text-xs font-bold text-slate-300">
            {instances.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end">
          <div className="relative min-w-[210px] max-w-[300px] flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search instances..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-white focus:outline-none focus:border-orange-400"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#181213]/90 border border-white/12">
            {[['all', 'All'], ['fabric', 'Fabric'], ['vanilla', 'Vanilla']].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setLoaderFilter(id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  loaderFilter === id
                    ? 'bg-orange-500/20 border border-orange-400/70 text-orange-200'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowCreate(true)}
            className="magma-play-btn px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.6} />
            Create Instance
          </button>
        </div>
      </div>

      {toast && (
        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-xs font-bold text-emerald-200 shrink-0">
          {toast}
        </div>
      )}

      {/* 3-Column Volcanic Obsidian Grid (exact match to Image 1) */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((inst) => {
            const isActive = inst.id === activeInstanceId
            return (
              <div
                key={inst.id}
                onClick={() => onSelectActive(inst.id)}
                data-loader={inst.loader}
                className={`loader-stripe rounded-2xl p-4 cursor-pointer flex flex-col justify-between gap-4 min-h-[172px] magma-corner-glow ${
                  isActive ? 'magma-card-active' : 'magma-card'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <InstanceArtTile inst={inst} />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-black text-white truncate">{inst.name}</h3>
                    </div>
                    <p className="text-xs text-slate-400 capitalize mt-0.5">
                      {inst.loader} • {inst.mcVersion}
                    </p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1.5">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {formatPlaytime(inst.playtimeMinutes || 0)}
                    </p>
                    {inst.fpsModsInstalled && (
                      <span className="inline-block mt-1.5 text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
                        ABYSS CORE
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex items-center gap-2 justify-end">
                  {isActive ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelectActive(inst.id); onLaunch(inst) }}
                      className="magma-play-btn flex-1 h-10 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2"
                    >
                      <Play className="w-3.5 h-3.5" fill="currentColor" /> Play
                    </button>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelectActive(inst.id); onLaunch(inst) }}
                      title={`Play ${inst.name}`}
                      className="magma-play-btn w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    >
                      <Play className="w-4 h-4" fill="currentColor" />
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); onSelectActive(inst.id); onOpenMods?.('settings', inst.id) }}
                    title="Open Instance Hub (Mods, Shaders, Packs & Settings)"
                    className="w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-orange-500/25 border border-white/10 hover:border-orange-400/50 flex items-center justify-center text-slate-200 shrink-0 transition"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}

          {/* Dashed "+ New Instance" Slot Card */}
          <button
            onClick={() => setShowCreate(true)}
            className="rounded-2xl min-h-[172px] border-2 border-dashed border-orange-500/25 hover:border-orange-400/70 bg-[#140e0f]/70 hover:bg-[#1e1212]/80 flex flex-col items-center justify-center gap-2 transition group"
          >
            <Plus className="w-10 h-10 text-orange-400/90 group-hover:scale-110 transition" strokeWidth={2.5} />
            <span className="text-sm font-extrabold text-white">New Instance</span>
          </button>
        </div>
      </div>

      {/* Instance Settings Modal (keeps ALL rich power features cleanly!) */}
      {editingInst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setSettingsId(null)}>
          <div className="magma-panel rounded-3xl w-full max-w-[740px] max-h-[86vh] overflow-y-auto p-5 border border-orange-500/35 space-y-4 page-enter" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <InstanceArtTile inst={editingInst} />
                <div className="min-w-0">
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
                          className="px-2.5 py-1 rounded-lg bg-black/60 border border-orange-400 text-sm font-bold text-white"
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
                        <button onClick={() => setRenaming(true)} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {javaInfo && (
                      <button
                        onClick={() => { if (!javaInfo.ok) { setSettingsId(null); onOpenSettings?.() } }}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                          javaInfo.ok
                            ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                            : 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                        }`}
                      >
                        {javaInfo.ok ? <Check className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        {javaInfo.ok ? `Java ${javaInfo.major} Ready` : `Need Java ${javaInfo.requiredMajor}`}
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 capitalize">
                    {editingInst.loader} • MC {editingInst.mcVersion} • {editingInst.ramMb} MB RAM • {editingInst.width}×{editingInst.height}{editingInst.fullscreen ? ' (Fullscreen)' : ''}
                  </p>
                </div>
              </div>
              <button onClick={() => setSettingsId(null)} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Stats + Quick Subfolders */}
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: 'Mods', value: stats?.mods ?? '—', sub: 'mods', icon: Package, color: 'text-orange-300' },
                { label: 'Shaders', value: stats?.shaders ?? '—', sub: 'shaderpacks', icon: Sparkles, color: 'text-amber-300' },
                { label: 'Packs', value: stats?.resourcepacks ?? '—', sub: 'resourcepacks', icon: Cpu, color: 'text-violet-300' },
                { label: 'Worlds', value: stats?.worlds ?? '—', sub: 'saves', icon: Globe, color: 'text-emerald-300' },
                { label: 'Crashes', value: stats?.crashes ?? '—', sub: 'crash-reports', icon: AlertTriangle, color: (stats?.crashes || 0) > 0 ? 'text-rose-300' : 'text-slate-400' },
              ].map(({ label, value, sub, icon: Icon, color }) => (
                <button
                  key={sub}
                  onClick={() => onOpenFolder(`instances/${editingInst.id}/${sub}`)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-start transition"
                >
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  <span className="text-base font-black text-white mt-1">{value}</span>
                  <span className="text-[10px] text-slate-400">{label}</span>
                </button>
              ))}
            </div>

            {/* FPS Profiles */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" /> FPS Profile
                </span>
                <button
                  disabled={tuningBusy}
                  onClick={() => runAutoTune(editingInst)}
                  className="px-3 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/35 border border-orange-400/45 text-[11px] font-bold text-orange-100 flex items-center gap-1 disabled:opacity-50"
                >
                  <Cpu className="w-3 h-3" /> {tuningBusy ? 'Tuning...' : 'Auto-Tune RAM & GC'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {FPS_PROFILES.map((p) => {
                  const selected = editingInst.fpsProfile === p.id
                  return (
                    <button
                      key={p.id}
                      onClick={() => applyProfile(editingInst, p)}
                      className={`p-3 rounded-xl border text-left transition ${
                        selected ? 'bg-orange-500/20 border-orange-400' : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-white">{p.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-orange-300" />}
                      </div>
                      <p className="text-[10px] text-orange-200/80 mt-0.5">{p.badge}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{p.desc}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* RAM + Resolution */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-200">Memory (RAM)</span>
                  <span className="text-xs font-black text-orange-300">{editingInst.ramMb} MB</span>
                </div>
                <input
                  type="range"
                  min={1024}
                  max={Math.min(12288, systemRamMb)}
                  step={256}
                  value={Math.min(editingInst.ramMb, Math.min(12288, systemRamMb))}
                  onChange={(e) => onUpdateInstance(editingInst.id, { ramMb: Number(e.target.value) })}
                  className="w-full accent-orange-500"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[2, 3, 4, 6, 8].filter((gb) => gb * 1024 <= systemRamMb * 0.75).map((gb) => (
                    <button
                      key={gb}
                      type="button"
                      aria-pressed={editingInst.ramMb === gb * 1024}
                      onClick={() => onUpdateInstance(editingInst.id, { ramMb: gb * 1024 })}
                      className="ram-chip"
                    >
                      {gb} GB
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5">System total: {systemRamMb} MB</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Resolution</span>
                  <button
                    onClick={() => onUpdateInstance(editingInst.id, { fullscreen: !editingInst.fullscreen })}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 border ${
                      editingInst.fullscreen ? 'bg-orange-500/25 border-orange-400/50 text-orange-100' : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <Maximize2 className="w-3 h-3" /> Fullscreen
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={editingInst.width}
                      onChange={(e) => onUpdateInstance(editingInst.id, { width: Number(e.target.value) })}
                      className="w-[68px] px-2 py-1 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                    />
                    <span className="text-slate-500 text-xs">×</span>
                    <input
                      type="number"
                      value={editingInst.height}
                      onChange={(e) => onUpdateInstance(editingInst.id, { height: Number(e.target.value) })}
                      className="w-[68px] px-2 py-1 rounded-lg bg-black/50 border border-white/15 text-xs text-white"
                    />
                  </div>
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

            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-200">JVM Flags</span>
                <span className="text-[10px] text-emerald-300">Auto-sanitized + _JAVA_OPTIONS bypassed</span>
              </div>
              <input
                type="text"
                value={editingInst.jvmArgs}
                onChange={(e) => onUpdateInstance(editingInst.id, { jvmArgs: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-black/55 border border-white/15 text-[11px] font-mono text-orange-200"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
              <div className="flex flex-wrap gap-2">
                {editingInst.loader === 'fabric' && (
                  <button
                    onClick={() => onInstallFpsMods(editingInst)}
                    className="px-3.5 py-2 rounded-xl bg-orange-500/20 border border-orange-400/45 text-orange-100 text-xs font-bold flex items-center gap-1.5 hover:bg-orange-500/35"
                  >
                    <Download className="w-3.5 h-3.5" /> Install Abyss Core (15 Mods)
                  </button>
                )}
                <button
                  onClick={() => { onSelectActive(editingInst.id); setSettingsId(null); onOpenMods?.() }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white"
                >
                  Open Mods
                </button>
                <button
                  onClick={() => handleDuplicate(editingInst)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                <button
                  onClick={() => onOpenFolder(`instances/${editingInst.id}`)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 flex items-center gap-1"
                >
                  <Folder className="w-3.5 h-3.5" /> Folder
                </button>
              </div>
              {instances.length > 1 && (
                <button
                  onClick={() => { onDeleteInstance(editingInst.id); setSettingsId(null) }}
                  className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Instance Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setShowCreate(false)}>
          <div className="magma-panel rounded-3xl w-full max-w-[460px] p-5 border border-orange-500/35 space-y-4 page-enter" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Create New Instance</h3>
              <button onClick={() => setShowCreate(false)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">Instance Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-sm text-white focus:outline-none focus:border-orange-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-400">Version</label>
                    <label className="text-[10px] text-orange-300 flex items-center gap-1 cursor-pointer">
                      <input type="checkbox" checked={includeSnapshots} onChange={(e) => setIncludeSnapshots(e.target.checked)} className="accent-orange-500" />
                      Snapshots
                    </label>
                  </div>
                  <select
                    value={form.mcVersion}
                    onChange={(e) => setForm({ ...form, mcVersion: e.target.value, name: `Minecraft ${e.target.value}` })}
                    className="w-full px-3 py-2 rounded-xl bg-[#120d0e] border border-white/15 text-sm text-white"
                  >
                    {mcVersions.map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">Loader</label>
                  <select
                    value={form.loader}
                    onChange={(e) => setForm({ ...form, loader: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#120d0e] border border-white/15 text-sm text-white"
                  >
                    <option value="fabric">Fabric (Recommended FPS)</option>
                    <option value="vanilla">Vanilla</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">FPS Profile</label>
                <div className="grid grid-cols-3 gap-2">
                  {FPS_PROFILES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setForm({ ...form, fpsProfile: p.id })}
                      className={`py-2 rounded-xl border text-xs font-extrabold transition ${
                        form.fpsProfile === p.id ? 'bg-orange-500/20 border-orange-400 text-orange-100' : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-200">Cancel</button>
              <button onClick={handleCreate} className="flex-1 py-2.5 rounded-xl magma-play-btn text-xs font-extrabold">Create Instance</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
