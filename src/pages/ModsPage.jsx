import { useState, useEffect } from 'react'
import {
  Search, Trash2, Power, Sparkles, Check, Stethoscope, Cpu, RefreshCw,
  ShieldCheck, Package, X, FolderOpen, Upload, Play, Copy, Maximize2, Pencil,
  Globe, AlertTriangle,
} from 'lucide-react'
import { ABYSS_CORE_MODS, FPS_PROFILES } from '../data/presets'

const MOD_CATEGORIES = [
  ['optimization', 'Optimization'],
  ['utility', 'Utility'],
  ['worldgen', 'Worldgen'],
  ['magic', 'Magic'],
  ['adventure', 'Adventure'],
  ['decoration', 'Decoration'],
]
const SHADER_CATEGORIES = [
  ['complementary', 'Popular'],
  ['realistic', 'Realistic'],
  ['vanilla-like', 'Vanilla-Like'],
  ['fantasy', 'Fantasy'],
  ['low', 'Low-End FPS'],
]
const PACK_CATEGORIES = [
  ['faithless', 'Popular'],
  ['realistic', 'Realistic'],
  ['simplistic', 'Simple FPS'],
  ['pvp', 'PvP'],
  ['utility', 'Utility'],
]
const RES_PRESETS = [
  { label: '720p', w: 1280, h: 720 },
  { label: '900p', w: 1600, h: 900 },
  { label: '1080p', w: 1920, h: 1080 },
]

export default function ModsPage({
  activeInstance,
  instances = [],
  systemRamMb = 8192,
  fpsProgress,
  initialTab = 'mods',
  onInstallFpsMods,
  onUpdateInstance,
  onDuplicateInstance,
  onDeleteInstance,
  onLaunch,
  onOpenSettings,
  onBackToInstances,
}) {
  const [tab, setTab] = useState(initialTab) // 'overview' | 'mods' | 'resourcepacks' | 'shaders' | 'settings'
  const [selectedCats, setSelectedCats] = useState(['optimization'])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  const [installedMods, setInstalledMods] = useState([])
  const [installedPacks, setInstalledPacks] = useState([])
  const [installedShaders, setInstalledShaders] = useState([])
  const [stats, setStats] = useState(null)
  const [javaInfo, setJavaInfo] = useState(null)

  const [installingSlug, setInstallingSlug] = useState(null)
  const [toast, setToast] = useState(null)
  const [errToast, setErrToast] = useState(null)
  const [renaming, setRenaming] = useState(false)
  const [renameDraft, setRenameDraft] = useState('')
  const [tuningBusy, setTuningBusy] = useState(false)

  const [modal, setModal] = useState(null) // 'crash' | 'tune' | 'updates' | null
  const [crashData, setCrashData] = useState(null)
  const [tuneData, setTuneData] = useState(null)
  const [updatesData, setUpdatesData] = useState(null)
  const [toolBusy, setToolBusy] = useState(false)
  const [toolMsg, setToolMsg] = useState(null)

  useEffect(() => { if (initialTab) setTab(initialTab) }, [initialTab])

  const showToast = (msg, ms = 3000) => { setErrToast(null); setToast(msg); setTimeout(() => setToast(null), ms) }
  const showErr = (msg, ms = 4000) => { setToast(null); setErrToast(msg); setTimeout(() => setErrToast(null), ms) }

  const refreshAllFiles = async () => {
    if (!activeInstance) return
    if (window.abyssAPI?.listFiles) {
      const [m, p, s] = await Promise.all([
        window.abyssAPI.listFiles({ instanceId: activeInstance.id, folder: 'mods' }),
        window.abyssAPI.listFiles({ instanceId: activeInstance.id, folder: 'resourcepacks' }),
        window.abyssAPI.listFiles({ instanceId: activeInstance.id, folder: 'shaderpacks' }),
      ])
      setInstalledMods(m || [])
      setInstalledPacks(p || [])
      setInstalledShaders(s || [])
    } else if (window.abyssAPI?.listMods) {
      setInstalledMods((await window.abyssAPI.listMods(activeInstance.id)) || [])
    }
    if (window.abyssAPI?.getInstanceStats) {
      window.abyssAPI.getInstanceStats(activeInstance.id).then(setStats).catch(() => {})
    }
  }

  useEffect(() => {
    refreshAllFiles()
    if (activeInstance) {
      setRenameDraft(activeInstance.name)
      window.abyssAPI?.autoFindJava?.(activeInstance.mcVersion).then(setJavaInfo).catch(() => {})
    }
  }, [activeInstance?.id, activeInstance?.mcVersion, fpsProgress])

  const projectType = tab === 'shaders' ? 'shader' : tab === 'resourcepacks' ? 'resourcepack' : 'mod'
  const currentFolder = tab === 'shaders' ? 'shaderpacks' : tab === 'resourcepacks' ? 'resourcepacks' : 'mods'
  const currentInstalled = tab === 'shaders' ? installedShaders : tab === 'resourcepacks' ? installedPacks : installedMods
  const catList = tab === 'shaders' ? SHADER_CATEGORIES : tab === 'resourcepacks' ? PACK_CATEGORIES : MOD_CATEGORIES

  const search = async (overrideQuery = null) => {
    if (!window.abyssAPI?.searchModrinth) return
    setLoading(true)
    try {
      const fallbackQ =
        projectType === 'shader' ? 'complementary' :
        projectType === 'resourcepack' ? 'faithful' :
        (selectedCats[0] || 'sodium')
      const q = (overrideQuery !== null ? overrideQuery : query).trim() || fallbackQ
      const hits = await window.abyssAPI.searchModrinth({
        query: q,
        mcVersion: activeInstance?.mcVersion || '1.21.4',
        loader: activeInstance?.loader || 'fabric',
        projectType,
        limit: 20,
      })
      setResults(hits || [])
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tab === 'mods' || tab === 'shaders' || tab === 'resourcepacks') {
      search('')
    }
  }, [tab, activeInstance?.mcVersion])

  const installItem = async (slug, title) => {
    if (!activeInstance) return
    setInstallingSlug(slug)
    try {
      if (projectType === 'mod') {
        const res = await window.abyssAPI.installModrinthMod({
          instanceId: activeInstance.id,
          slugOrId: slug,
          mcVersion: activeInstance.mcVersion,
          loader: activeInstance.loader || 'fabric',
        })
        const depNote = res?.addedCount > 1 ? ` (+${res.addedCount - 1} deps)` : ''
        showToast(`Installed ${title}${depNote}!`)
      } else {
        const res = await window.abyssAPI.installModrinthAsset({
          instanceId: activeInstance.id,
          slugOrId: slug,
          mcVersion: activeInstance.mcVersion,
          projectType,
        })
        showToast(`Installed ${title} (${res.filename})!`)
      }
      refreshAllFiles()
    } catch (e) {
      showErr(`Install error: ${e.message}`)
    } finally {
      setInstallingSlug(null)
    }
  }

  const handleDirectUpload = async (folder) => {
    if (!activeInstance || !window.abyssAPI?.uploadFiles) return
    const res = await window.abyssAPI.uploadFiles({ instanceId: activeInstance.id, folder })
    if (res?.canceled) return
    if (res?.ok) {
      showToast(`Added ${res.added.length} file(s) to ${folder}!`)
      refreshAllFiles()
    } else if (res?.error) {
      showErr(res.error)
    }
  }

  const isInstalled = (slug, title) =>
    currentInstalled.some((m) => {
      const n = m.name.toLowerCase()
      return n.includes((slug || '').toLowerCase()) || n.includes((title || '').toLowerCase().split(' ')[0])
    })

  const openCrashDoctor = async () => {
    if (!activeInstance || !window.abyssAPI?.analyzeCrash) return
    setModal('crash'); setToolBusy(true); setToolMsg(null)
    try {
      setCrashData(await window.abyssAPI.analyzeCrash({ instanceId: activeInstance.id, mcVersion: activeInstance.mcVersion }))
    } finally { setToolBusy(false) }
  }

  const openAutoTune = async () => {
    if (!activeInstance || !window.abyssAPI?.autoTune) return
    setModal('tune'); setToolBusy(true); setToolMsg(null)
    try {
      setTuneData(await window.abyssAPI.autoTune({ instanceId: activeInstance.id }))
    } finally { setToolBusy(false) }
  }

  const openUpdates = async () => {
    if (!activeInstance || !window.abyssAPI?.checkModUpdates) return
    setModal('updates'); setToolBusy(true); setToolMsg(null)
    try {
      setUpdatesData(await window.abyssAPI.checkModUpdates({
        instanceId: activeInstance.id,
        mcVersion: activeInstance.mcVersion,
        loader: activeInstance.loader || 'fabric',
      }))
    } catch (e) {
      setUpdatesData({ scannedCount: 0, updates: [], error: e.message })
    } finally { setToolBusy(false) }
  }

  const applyInlineAutoTune = async () => {
    if (!activeInstance || !window.abyssAPI?.autoTune) return
    setTuningBusy(true)
    try {
      const res = await window.abyssAPI.autoTune({ instanceId: activeInstance.id })
      if (res?.ramMb) {
        onUpdateInstance?.(activeInstance.id, { ramMb: res.ramMb, jvmArgs: (res.flags || []).join(' ') })
        showToast(`Auto-tuned: ${res.ramMb} MB RAM + G1GC flags!`)
      }
    } finally { setTuningBusy(false) }
  }

  const fmtDownloads = (n = 0) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M+` : n >= 1000 ? `${Math.round(n / 1000)}K+` : String(n))

  return (
    <div className="flex-1 flex flex-col px-5 pb-4 gap-3 overflow-hidden page-enter max-w-[1480px] w-full mx-auto">
      {/* Unified Instance Hub Underline Tabs: Overview | Mods | Resource Packs | Shaders | Settings */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 shrink-0">
        <div className="flex items-center gap-5 overflow-x-auto">
          {[
            ['overview', `Overview (${installedMods.length})`],
            ['mods', 'Mods'],
            ['resourcepacks', `Resource Packs (${installedPacks.length})`],
            ['shaders', `Shaders (${installedShaders.length})`],
            ['settings', 'Settings'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`pb-2 -mb-[9px] text-sm font-bold border-b-2 transition whitespace-nowrap ${
                tab === id
                  ? 'text-white border-orange-500 shadow-[0_6px_14px_-6px_rgba(249,115,22,0.8)]'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => activeInstance && onInstallFpsMods(activeInstance)}
            disabled={!activeInstance || activeInstance.loader !== 'fabric' || Boolean(fpsProgress)}
            className="magma-play-btn px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 disabled:opacity-45"
          >
            <Sparkles className="w-3.5 h-3.5" /> Abyss Core (15 FPS)
          </button>
          <button onClick={openCrashDoctor} className="magma-pill px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-200 flex items-center gap-1">
            <Stethoscope className="w-3.5 h-3.5 text-rose-400" /> Crash Fix
          </button>
          <button onClick={openAutoTune} className="magma-pill px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-200 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-orange-400" /> Auto-Tune
          </button>
          <button onClick={openUpdates} className="magma-pill px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-200 flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> Updates
          </button>
        </div>
      </div>

      {toast && <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-xs font-bold text-emerald-200 shrink-0">{toast}</div>}
      {errToast && <div className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/35 text-xs font-bold text-rose-200 shrink-0">{errToast}</div>}

      {/* MODS / RESOURCE PACKS / SHADERS — ALL Powered by Modrinth + Direct Upload! */}
      {(tab === 'mods' || tab === 'resourcepacks' || tab === 'shaders') && (
        <>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex-1 min-w-[200px] max-w-[360px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && search()}
                placeholder={`Search ${tab === 'shaders' ? 'shaders' : tab === 'resourcepacks' ? 'resource packs' : 'mods'} on Modrinth...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-white focus:outline-none focus:border-orange-400"
              />
            </div>
            <button onClick={() => search()} className="magma-pill px-3.5 py-2 rounded-xl text-xs font-bold text-orange-200">
              Search
            </button>
            <button
              onClick={() => handleDirectUpload(currentFolder)}
              className="magma-pill px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 hover:border-orange-400/70"
            >
              <Upload className="w-3.5 h-3.5 text-orange-400" />
              Upload {tab === 'mods' ? '.jar' : '.zip'}
            </button>
            <span className="hidden lg:flex px-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-[11px] font-bold text-emerald-300 items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Modrinth
            </span>
            <div className="flex-1" />
            <span className="px-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-slate-300">
              MC <strong className="text-white">{activeInstance?.mcVersion || '1.21.4'}</strong>
              {tab === 'mods' && <span className="ml-1.5 capitalize text-orange-300">• {activeInstance?.loader || 'fabric'}</span>}
            </span>
            <button
              onClick={() => activeInstance && window.abyssAPI?.openFolder?.(`instances/${activeInstance.id}/${currentFolder}`)}
              title={`Open ${currentFolder} folder`}
              className="magma-pill p-2 rounded-xl text-slate-400 hover:text-orange-200"
            >
              <FolderOpen className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 flex gap-4 min-h-0 overflow-hidden">
            {/* Left Categories Sidebar */}
            <aside className="hidden md:flex w-[190px] magma-card rounded-2xl p-4 flex-col gap-2 shrink-0 magma-corner-glow">
              <h3 className="text-sm font-extrabold text-white mb-1">Quick Filter</h3>
              {catList.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => { setQuery(id === 'complementary' ? 'complementary' : id === 'faithless' ? 'faithful' : id); setSelectedCats([id]); search(id === 'complementary' ? 'complementary' : id === 'faithless' ? 'faithful' : id) }}
                  className={`flex items-center gap-2 text-left text-xs font-semibold px-2.5 py-1.5 rounded-lg transition ${
                    selectedCats[0] === id ? 'bg-orange-500/20 text-orange-200 border border-orange-400/40' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
              <div className="mt-auto pt-3 border-t border-white/10">
                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Installed ({currentInstalled.length})</p>
                <div className="max-h-36 overflow-y-auto space-y-1">
                  {currentInstalled.length === 0 ? (
                    <p className="text-[10px] text-slate-500">None yet</p>
                  ) : currentInstalled.slice(0, 8).map((f) => (
                    <div key={f.name} className="flex items-center justify-between gap-1 text-[10px]">
                      <span className={`truncate ${f.enabled ? 'text-emerald-200' : 'text-slate-500 line-through'}`}>{f.name}</span>
                      <button
                        onClick={async () => { await window.abyssAPI?.deleteFile?.({ instanceId: activeInstance.id, folder: currentFolder, fileName: f.name }); refreshAllFiles() }}
                        className="text-rose-400 hover:text-rose-200 shrink-0"
                        title="Remove"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {loading ? (
                <p className="text-xs text-slate-400 py-10 text-center">Searching Modrinth for {activeInstance?.mcVersion} {tab}...</p>
              ) : results.length === 0 ? (
                <div className="magma-panel rounded-2xl p-8 text-center space-y-2">
                  <p className="text-xs text-slate-300">No {tab} found for this query.</p>
                  <button onClick={() => handleDirectUpload(currentFolder)} className="magma-play-btn px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Upload Local File
                  </button>
                </div>
              ) : results.map((hit) => {
                const installed = isInstalled(hit.slug, hit.title)
                const busy = installingSlug === hit.slug
                return (
                  <div key={hit.project_id} className="magma-card rounded-2xl p-3.5 flex items-center gap-3.5">
                    {hit.icon_url ? (
                      <img src={hit.icon_url} alt="" className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0 bg-black/40" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-orange-500/15 border border-orange-400/30 flex items-center justify-center shrink-0">
                        <Package className="w-6 h-6 text-orange-300" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-black text-white truncate">{hit.title}</h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        by {hit.author} • {hit.categories?.[0] || projectType} • {fmtDownloads(hit.downloads)}
                      </p>
                      <p className="text-[11.5px] text-slate-300 line-clamp-1 mt-0.5">{hit.description}</p>
                    </div>
                    {installed ? (
                      <span className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold flex items-center gap-1.5 shrink-0">
                        <Check className="w-3.5 h-3.5" /> Installed
                      </span>
                    ) : (
                      <button
                        disabled={busy}
                        onClick={() => installItem(hit.slug, hit.title)}
                        className="magma-play-btn px-5 py-2 rounded-xl text-xs font-extrabold shrink-0 disabled:opacity-60"
                      >
                        {busy ? 'Installing...' : 'Install'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}

      {/* OVERVIEW — Installed Mods + Shaders + Resource Packs */}
      {tab === 'overview' && (
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          <div className="magma-card rounded-2xl p-4 border border-orange-500/30 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white">Abyss Core Pack — 15 FPS Mods + Abyss Wardrobe v1.2.1</h3>
              <p className="text-[11px] text-slate-400 truncate max-w-[660px] mt-0.5">{ABYSS_CORE_MODS.join(' • ')}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleDirectUpload('mods')} className="magma-play-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Add Mod (.jar)
              </button>
              <button onClick={() => setTab('settings')} className="magma-pill px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200">
                Instance Settings →
              </button>
            </div>
          </div>

          {[
            { title: `Installed Mods (${installedMods.length})`, folder: 'mods', items: installedMods },
            { title: `Installed Shaders (${installedShaders.length})`, folder: 'shaderpacks', items: installedShaders },
            { title: `Installed Resource Packs (${installedPacks.length})`, folder: 'resourcepacks', items: installedPacks },
          ].map(({ title, folder, items }) => (
            <div key={folder} className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-orange-300">{title}</h4>
                <button onClick={() => handleDirectUpload(folder)} className="text-[11px] font-bold text-slate-300 hover:text-orange-200 flex items-center gap-1">
                  <Upload className="w-3 h-3" /> Upload
                </button>
              </div>
              {items.length === 0 ? (
                <p className="text-[11px] text-slate-500 px-3 py-3 rounded-xl bg-white/[0.03] border border-white/5">
                  No files yet — browse Modrinth tabs above or click Upload!
                </p>
              ) : (
                <div className="space-y-1.5">
                  {items.map((m) => (
                    <div key={m.name} className="magma-card rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className={`text-xs font-bold truncate ${m.enabled ? 'text-white' : 'text-slate-500 line-through'}`}>{m.name}</p>
                        <p className="text-[10px] text-slate-400">{(m.size / 1024).toFixed(0)} KB • {m.enabled ? 'Enabled' : 'Disabled'}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          onClick={async () => { await window.abyssAPI?.toggleFile?.({ instanceId: activeInstance.id, folder, fileName: m.name }); refreshAllFiles() }}
                          className={`p-1.5 rounded-lg border ${m.enabled ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300' : 'bg-white/5 border-white/10 text-slate-400'}`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={async () => { await window.abyssAPI?.deleteFile?.({ instanceId: activeInstance.id, folder, fileName: m.name }); refreshAllFiles() }}
                          className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-400/30 text-rose-300 hover:bg-rose-500/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MERGED INSTANCE SETTINGS TAB — Sleek Full-Width Magma UI (replaces cramped modal!) */}
      {tab === 'settings' && activeInstance && (
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {/* Header Identity Card */}
          <div className="magma-card-active rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 via-red-600 to-rose-900 border border-orange-300/40 flex flex-col items-center justify-center shrink-0">
                <span className="text-lg font-black text-white">{activeInstance.loader === 'fabric' ? 'FB' : 'MC'}</span>
                <span className="text-[8px] font-bold text-orange-100 uppercase">{activeInstance.mcVersion}</span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {renaming ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (renameDraft.trim()) onUpdateInstance?.(activeInstance.id, { name: renameDraft.trim() })
                            setRenaming(false)
                          }
                        }}
                        autoFocus
                        className="px-2.5 py-1 rounded-lg bg-black/60 border border-orange-400 text-sm font-bold text-white"
                      />
                      <button onClick={() => { if (renameDraft.trim()) onUpdateInstance?.(activeInstance.id, { name: renameDraft.trim() }); setRenaming(false) }} className="p-1.5 rounded-lg bg-orange-500 text-white"><Check className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-black text-white truncate">{activeInstance.name}</h2>
                      <button onClick={() => setRenaming(true)} className="p-1 rounded-lg text-slate-300 hover:bg-white/10"><Pencil className="w-3.5 h-3.5" /></button>
                    </>
                  )}
                  {javaInfo && (
                    <button
                      onClick={() => !javaInfo.ok && onOpenSettings?.()}
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md border flex items-center gap-1 ${
                        javaInfo.ok ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35' : 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                      }`}
                    >
                      {javaInfo.ok ? <Check className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                      {javaInfo.ok ? `Java ${javaInfo.major} Ready` : `Need Java ${javaInfo.requiredMajor}`}
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1 capitalize">
                  {activeInstance.loader} • MC {activeInstance.mcVersion} • {activeInstance.ramMb} MB RAM • {activeInstance.width}×{activeInstance.height}{activeInstance.fullscreen ? ' (Fullscreen)' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => onLaunch?.(activeInstance)} className="magma-play-btn px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-2">
                <Play className="w-4 h-4" fill="currentColor" /> Play
              </button>
            </div>
          </div>

          {/* Live Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Mods', value: stats?.mods ?? installedMods.length, targetTab: 'overview', icon: Package, color: 'text-orange-300' },
              { label: 'Shaders', value: stats?.shaders ?? installedShaders.length, targetTab: 'shaders', icon: Sparkles, color: 'text-amber-300' },
              { label: 'Packs', value: stats?.resourcepacks ?? installedPacks.length, targetTab: 'resourcepacks', icon: Cpu, color: 'text-violet-300' },
              { label: 'Worlds', value: stats?.worlds ?? 0, sub: 'saves', icon: Globe, color: 'text-emerald-300' },
              { label: 'Crashes', value: stats?.crashes ?? 0, sub: 'crash-reports', icon: AlertTriangle, color: (stats?.crashes || 0) > 0 ? 'text-rose-300' : 'text-slate-400' },
            ].map(({ label, value, targetTab, sub, icon: Icon, color }) => (
              <button
                key={label}
                onClick={() => targetTab ? setTab(targetTab) : window.abyssAPI?.openFolder?.(`instances/${activeInstance.id}/${sub}`)}
                className="magma-card rounded-2xl p-3.5 text-left"
              >
                <Icon className={`w-4 h-4 ${color}`} />
                <p className="text-xl font-black text-white mt-1.5">{value}</p>
                <p className="text-[11px] text-slate-400">{label}</p>
              </button>
            ))}
          </div>

          {/* FPS Profile Picker */}
          <div className="magma-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-orange-300">FPS Profile</span>
              <button
                disabled={tuningBusy}
                onClick={applyInlineAutoTune}
                className="magma-pill px-3.5 py-1.5 rounded-xl text-xs font-bold text-orange-200 flex items-center gap-1.5"
              >
                <Cpu className="w-3.5 h-3.5 text-orange-400" /> {tuningBusy ? 'Tuning...' : 'Auto-Tune RAM & GC'}
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {FPS_PROFILES.map((p) => {
                const active = activeInstance.fpsProfile === p.id
                return (
                  <button
                    key={p.id}
                    onClick={() => onUpdateInstance?.(activeInstance.id, { fpsProfile: p.id, jvmArgs: p.jvmArgs, width: p.width, height: p.height })}
                    className={`p-4 rounded-2xl text-left border transition ${active ? 'magma-card-active' : 'magma-card'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-white">{p.label}</span>
                      {active && <Check className="w-4 h-4 text-orange-300" />}
                    </div>
                    <p className="text-[10.5px] font-bold text-orange-200/80 mt-0.5">{p.badge}</p>
                    <p className="text-[11px] text-slate-400 mt-1.5">{p.desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* RAM + Resolution + JVM */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="magma-panel rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Memory (RAM Allocation)</span>
                <span className="text-sm font-black text-orange-300">{activeInstance.ramMb} MB</span>
              </div>
              <input
                type="range"
                min={1024}
                max={Math.min(12288, systemRamMb)}
                step={256}
                value={Math.min(activeInstance.ramMb, Math.min(12288, systemRamMb))}
                onChange={(e) => onUpdateInstance?.(activeInstance.id, { ramMb: Number(e.target.value) })}
                className="w-full accent-orange-500"
              />
              <p className="text-[10.5px] text-slate-400">System total: {systemRamMb} MB (safe cap prevents GC stutter)</p>
            </div>

            <div className="magma-panel rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Game Window Resolution</span>
                <button
                  onClick={() => onUpdateInstance?.(activeInstance.id, { fullscreen: !activeInstance.fullscreen })}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold flex items-center gap-1 border ${
                    activeInstance.fullscreen ? 'bg-orange-500/25 border-orange-400 text-orange-100' : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" /> Fullscreen
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <input type="number" value={activeInstance.width} onChange={(e) => onUpdateInstance?.(activeInstance.id, { width: Number(e.target.value) })} className="w-20 px-2.5 py-1.5 rounded-lg bg-black/55 border border-white/15 text-xs text-white" />
                  <span className="text-slate-500 text-xs">×</span>
                  <input type="number" value={activeInstance.height} onChange={(e) => onUpdateInstance?.(activeInstance.id, { height: Number(e.target.value) })} className="w-20 px-2.5 py-1.5 rounded-lg bg-black/55 border border-white/15 text-xs text-white" />
                </div>
                <div className="flex gap-1.5 ml-auto">
                  {RES_PRESETS.map((r) => (
                    <button key={r.label} onClick={() => onUpdateInstance?.(activeInstance.id, { width: r.w, height: r.h })} className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-slate-200">
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="magma-panel rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-200">JVM Launch Flags</span>
              <span className="text-[10.5px] text-emerald-300">Auto-sanitized + _JAVA_OPTIONS bypassed</span>
            </div>
            <input
              type="text"
              value={activeInstance.jvmArgs}
              onChange={(e) => onUpdateInstance?.(activeInstance.id, { jvmArgs: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black/55 border border-white/15 text-xs font-mono text-orange-200"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => onDuplicateInstance?.(activeInstance)} className="magma-pill px-4 py-2 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Copy className="w-3.5 h-3.5" /> Duplicate Instance
              </button>
              <button onClick={() => window.abyssAPI?.openFolder?.(`instances/${activeInstance.id}`)} className="magma-pill px-4 py-2 rounded-xl text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-orange-300" /> Open Folder
              </button>
            </div>
            {instances.length > 1 && (
              <button
                onClick={() => { onDeleteInstance?.(activeInstance.id); onBackToInstances?.() }}
                className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Instance
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Floating Magma Download Progress Bar */}
      {fpsProgress && (
        <div className="magma-card-active rounded-2xl px-4 py-3 flex items-center gap-3.5 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-orange-500/25 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-orange-300 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
              <span className="truncate">{fpsProgress.status || `Installing ${fpsProgress.label}...`}</span>
              <span className="text-orange-300 shrink-0 ml-2">{Math.round((fpsProgress.current / Math.max(1, fpsProgress.total)) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-black/55 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff6b2b] via-[#ef4444] to-[#fbbf24] transition-all"
                style={{ width: `${Math.min(100, (fpsProgress.current / Math.max(1, fpsProgress.total)) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Toolkit Modals (Crash Doctor / Auto-Tune / Updates) */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setModal(null)}>
          <div className="magma-panel rounded-3xl w-full max-w-[540px] p-5 border border-orange-500/35 space-y-3 page-enter max-h-[82vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">
                {modal === 'crash' ? 'Abyss Crash Doctor' : modal === 'tune' ? 'Auto-Tune RAM & G1GC' : 'Mod Update Checker'}
              </h3>
              <button onClick={() => setModal(null)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white/10"><X className="w-4 h-4" /></button>
            </div>
            {toolMsg && <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200">{toolMsg}</div>}
            {toolBusy ? (
              <p className="text-xs text-slate-400 py-8 text-center">Analyzing instance...</p>
            ) : modal === 'crash' ? (
              <div className="space-y-2">
                {!crashData?.findings?.length ? (
                  <p className="text-xs text-emerald-300 text-center py-6">No recent crash reports detected!</p>
                ) : crashData.findings.map((f, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-white/5 border border-rose-400/25 space-y-1.5">
                    <p className="text-xs font-extrabold text-rose-200">{f.title}</p>
                    <p className="text-[11px] text-slate-300">{f.advice}</p>
                    {f.action && (
                      <button
                        onClick={async () => {
                          const r = await window.abyssAPI?.applyCrashFix?.({ instanceId: activeInstance.id, mcVersion: activeInstance.mcVersion, action: f.action })
                          setToolMsg(r?.message || 'Applied fix!'); refreshAllFiles()
                        }}
                        className="magma-play-btn px-3 py-1 rounded-lg text-[10.5px] font-bold"
                      >
                        Apply Fix
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : modal === 'tune' ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-300">Recommended RAM: <strong className="text-orange-300">{tuneData?.ramMb} MB</strong></p>
                <p className="text-[10.5px] font-mono bg-black/50 p-2.5 rounded-xl text-orange-200 break-all">{(tuneData?.flags || []).join(' ')}</p>
                <button
                  onClick={async () => {
                    await window.abyssAPI?.applyAutoTune?.({ instanceId: activeInstance.id, ramMb: tuneData.ramMb, flags: tuneData.flags })
                    onUpdateInstance?.(activeInstance.id, { ramMb: tuneData.ramMb, jvmArgs: (tuneData.flags || []).join(' ') })
                    setToolMsg('Applied Auto-Tune settings!')
                  }}
                  className="magma-play-btn w-full py-2 rounded-xl text-xs font-extrabold"
                >
                  Apply Recommended Tuning
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {!updatesData?.updates?.length ? (
                  <p className="text-xs text-emerald-300 py-6 text-center">All mods appear up to date!</p>
                ) : updatesData.updates.map((u) => (
                  <div key={u.fileName} className="p-3 rounded-xl bg-white/5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{u.title}</p>
                      <p className="text-[10px] text-slate-400">{u.newFilename}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await window.abyssAPI?.updateMod?.({ instanceId: activeInstance.id, update: u })
                        setToolMsg(`Updated ${u.title}!`); refreshAllFiles()
                      }}
                      className="magma-play-btn px-3 py-1 rounded-lg text-[11px] font-bold shrink-0"
                    >
                      Update
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
