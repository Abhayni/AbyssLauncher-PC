import { useState, useEffect } from 'react'
import {
  Search, Download, Trash2, Power, Sparkles, Check, Stethoscope, Cpu, RefreshCw,
  ShieldCheck, Package, X, FolderOpen,
} from 'lucide-react'
import { ABYSS_CORE_MODS } from '../data/presets'

const CATEGORIES = [
  ['optimization', 'Optimization'],
  ['utility', 'Utility'],
  ['worldgen', 'Worldgen'],
  ['magic', 'Magic'],
  ['adventure', 'Adventure'],
  ['decoration', 'Decoration'],
]

export default function ModsPage({ activeInstance, fpsProgress, onInstallFpsMods }) {
  const [tab, setTab] = useState('mods') // 'overview' | 'mods' | 'resourcepacks' | 'shaders'
  const [selectedCats, setSelectedCats] = useState(['optimization'])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [installedMods, setInstalledMods] = useState([])
  const [installingSlug, setInstallingSlug] = useState(null)
  const [toast, setToast] = useState(null)

  const [modal, setModal] = useState(null) // 'crash' | 'tune' | 'updates' | null
  const [crashData, setCrashData] = useState(null)
  const [tuneData, setTuneData] = useState(null)
  const [updatesData, setUpdatesData] = useState(null)
  const [toolBusy, setToolBusy] = useState(false)
  const [toolMsg, setToolMsg] = useState(null)

  const showToast = (msg, ms = 2800) => {
    setToast(msg)
    setTimeout(() => setToast(null), ms)
  }

  const refreshInstalled = async () => {
    if (!activeInstance || !window.abyssAPI?.listMods) return
    const list = await window.abyssAPI.listMods(activeInstance.id)
    setInstalledMods(list || [])
  }

  useEffect(() => {
    refreshInstalled()
  }, [activeInstance?.id, fpsProgress])

  const search = async () => {
    if (!window.abyssAPI?.searchModrinth) return
    setLoading(true)
    try {
      const catQuery = query.trim() || selectedCats[0] || 'sodium'
      const hits = await window.abyssAPI.searchModrinth({
        query: catQuery,
        mcVersion: activeInstance?.mcVersion || '1.21.4',
        loader: activeInstance?.loader || 'fabric',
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
    if (tab === 'mods') search()
  }, [tab, selectedCats.join(',')])

  const toggleCat = (id) => {
    setSelectedCats((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))
  }

  const installMod = async (slug, title) => {
    if (!activeInstance || !window.abyssAPI?.installModrinthMod) return
    setInstallingSlug(slug)
    try {
      const res = await window.abyssAPI.installModrinthMod({
        instanceId: activeInstance.id,
        slugOrId: slug,
        mcVersion: activeInstance.mcVersion,
        loader: activeInstance.loader || 'fabric',
      })
      const depNote = res?.addedCount > 1 ? ` (+${res.addedCount - 1} deps)` : ''
      showToast(`Installed ${title}${depNote}!`)
      refreshInstalled()
    } catch (e) {
      showToast(`Error: ${e.message}`, 3500)
    } finally {
      setInstallingSlug(null)
    }
  }

  const isInstalled = (slug, title) =>
    installedMods.some((m) => {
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

  const fmtDownloads = (n = 0) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M+` : n >= 1000 ? `${Math.round(n / 1000)}K+` : String(n))

  return (
    <div className="flex-1 flex flex-col px-5 pb-4 gap-3 overflow-hidden page-enter">
      {/* Top Underline Tab Row (exact match to Image 2) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 shrink-0">
        <div className="flex items-center gap-5">
          {[
            ['overview', `Overview (${installedMods.length})`],
            ['mods', 'Mods'],
            ['resourcepacks', 'Resource Packs'],
            ['shaders', 'Shaders'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`pb-2 -mb-[9px] text-sm font-bold border-b-2 transition ${
                tab === id
                  ? 'text-white border-orange-500 shadow-[0_6px_14px_-6px_rgba(249,115,22,0.8)]'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Utility Toolkit Pills */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => activeInstance && onInstallFpsMods(activeInstance)}
            disabled={!activeInstance || activeInstance.loader !== 'fabric' || Boolean(fpsProgress)}
            className="magma-play-btn px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 disabled:opacity-45"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Abyss Core (15 FPS)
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

      {toast && (
        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-xs font-bold text-emerald-200 shrink-0">
          {toast}
        </div>
      )}

      {/* Search + Metadata Row (Image 2) */}
      {tab === 'mods' && (
        <>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="relative flex-1 min-w-[220px] max-w-[360px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && search()}
                placeholder="Search mods on Modrinth..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-white focus:outline-none focus:border-orange-400"
              />
            </div>
            <span className="px-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Powered by Modrinth
            </span>
            <div className="flex-1" />
            <span className="px-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-slate-300">
              Version: <strong className="text-white">{activeInstance?.mcVersion || '1.21.4'}</strong>
            </span>
            <span className="px-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-slate-300 capitalize">
              Loader: <strong className="text-white">{activeInstance?.loader || 'fabric'}</strong>
            </span>
            <button onClick={search} className="magma-pill px-3.5 py-2 rounded-xl text-xs font-bold text-orange-200">
              Search
            </button>
          </div>

          {/* Categories Sidebar + Mod Rows */}
          <div className="flex-1 flex gap-4 min-h-0 overflow-hidden">
            <aside className="hidden md:flex w-[190px] magma-card rounded-2xl p-4 flex-col gap-2.5 shrink-0 magma-corner-glow">
              <h3 className="text-sm font-extrabold text-white mb-1">Categories</h3>
              {CATEGORIES.map(([id, label]) => {
                const checked = selectedCats.includes(id)
                return (
                  <button
                    key={id}
                    onClick={() => toggleCat(id)}
                    className="flex items-center gap-2.5 text-left text-xs font-semibold text-slate-200 hover:text-white transition"
                  >
                    <span className={`w-4 h-4 rounded-md border flex items-center justify-center transition ${
                      checked ? 'bg-orange-500 border-orange-400 text-white' : 'border-white/25 bg-black/40'
                    }`}>
                      {checked && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    {label}
                  </button>
                )
              })}
            </aside>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {loading ? (
                <p className="text-xs text-slate-400 py-10 text-center">Searching Modrinth for {activeInstance?.mcVersion}...</p>
              ) : results.length === 0 ? (
                <p className="text-xs text-slate-400 py-10 text-center">No mods found — try another search query.</p>
              ) : results.map((hit) => {
                const installed = isInstalled(hit.slug, hit.title)
                const busy = installingSlug === hit.slug
                return (
                  <div
                    key={hit.project_id}
                    className="magma-card rounded-2xl p-3.5 flex items-center gap-3.5"
                  >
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
                        by {hit.author} • {hit.categories?.[0] || 'mod'} • {fmtDownloads(hit.downloads)}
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
                        onClick={() => installMod(hit.slug, hit.title)}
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

      {/* Overview / Installed Mods Tab */}
      {tab === 'overview' && (
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          <div className="magma-card rounded-2xl p-4 border border-orange-500/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white">Abyss Core Pack — 15 FPS Mods + Abyss Wardrobe v1.2.1</h3>
              <p className="text-[11px] text-slate-400 truncate max-w-[660px] mt-0.5">{ABYSS_CORE_MODS.join(' • ')}</p>
            </div>
            <button
              onClick={() => activeInstance && window.abyssAPI?.openFolder?.(`instances/${activeInstance.id}/mods`)}
              className="magma-pill px-3 py-1.5 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5"
            >
              <FolderOpen className="w-3.5 h-3.5 text-orange-300" /> Open Mods Folder
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {installedMods.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">No mods installed yet. Click <strong>Abyss Core (15 FPS)</strong> above or browse Modrinth!</p>
            ) : installedMods.map((m) => (
              <div key={m.name} className="magma-card rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${m.enabled ? 'text-white' : 'text-slate-500 line-through'}`}>{m.name}</p>
                  <p className="text-[10px] text-slate-400">{(m.size / 1024).toFixed(0)} KB • {m.enabled ? 'Enabled' : 'Disabled'}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={async () => { await window.abyssAPI?.toggleMod?.({ instanceId: activeInstance.id, fileName: m.name }); refreshInstalled() }}
                    className={`p-1.5 rounded-lg border ${m.enabled ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300' : 'bg-white/5 border-white/10 text-slate-400'}`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={async () => { await window.abyssAPI?.deleteMod?.({ instanceId: activeInstance.id, fileName: m.name }); refreshInstalled() }}
                    className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-400/30 text-rose-300 hover:bg-rose-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resource Packs / Shaders Quick Folders */}
      {(tab === 'resourcepacks' || tab === 'shaders') && (
        <div className="flex-1 flex items-center justify-center">
          <div className="magma-panel rounded-3xl p-8 text-center max-w-md space-y-3 border border-orange-500/25">
            <Package className="w-10 h-10 text-orange-400 mx-auto" />
            <h3 className="text-lg font-black text-white capitalize">{tab === 'shaders' ? 'Shaderpacks' : 'Resource Packs'}</h3>
            <p className="text-xs text-slate-400">Drop your `.zip` packs directly into this instance&apos;s folder to use them immediately.</p>
            <button
              onClick={() => activeInstance && window.abyssAPI?.openFolder?.(`instances/${activeInstance.id}/${tab === 'shaders' ? 'shaderpacks' : 'resourcepacks'}`)}
              className="magma-play-btn px-5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2"
            >
              <FolderOpen className="w-4 h-4" /> Open Folder
            </button>
          </div>
        </div>
      )}

      {/* Bottom Floating Magma Download Progress Bar (Image 2) */}
      {fpsProgress && (
        <div className="glass-dock rounded-2xl px-4 py-3 border border-orange-400/50 space-y-1.5 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-white truncate">Downloading: {fpsProgress.status} ({Math.round((fpsProgress.current / Math.max(1, fpsProgress.total)) * 100)}%)</span>
            <span className="text-orange-300 font-bold">{fpsProgress.current}/{fpsProgress.total}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-300 shadow-[0_0_16px_rgba(255,100,30,0.8)] transition-all"
              style={{ width: `${Math.max(5, Math.round((fpsProgress.current / Math.max(1, fpsProgress.total)) * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Toolkit Modal (Crash Doctor / Auto-Tune / Updates) */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setModal(null)}>
          <div className="magma-panel rounded-3xl w-full max-w-[520px] p-5 border border-orange-500/35 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">
                {modal === 'crash' ? 'Crash Doctor' : modal === 'tune' ? 'Auto-Tune RAM & G1GC' : 'Mod Update Checker'}
              </h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            {toolBusy ? <p className="text-xs text-slate-400 py-4">Analyzing...</p> : modal === 'crash' && crashData ? (
              <div className="space-y-3">
                <p className="text-sm font-bold text-orange-300">{crashData.title}</p>
                <p className="text-xs text-slate-300">{crashData.cause}</p>
                <div className="flex flex-wrap gap-2">
                  {(crashData.actions || []).map((a, i) => (
                    <button
                      key={i}
                      onClick={async () => {
                        const res = await window.abyssAPI.applyCrashFix({ instanceId: activeInstance.id, mcVersion: activeInstance.mcVersion, action: a })
                        setToolMsg(res.message); refreshInstalled()
                      }}
                      className="magma-play-btn px-3 py-1.5 rounded-xl text-xs font-bold"
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : modal === 'tune' && tuneData ? (
              <div className="space-y-3">
                <p className="text-sm font-black text-white">Recommended: <span className="text-orange-400">{tuneData.ramMb} MB RAM</span></p>
                <div className="text-[11px] text-slate-300 space-y-1">{(tuneData.reasons || []).map((r, i) => <p key={i}>• {r}</p>)}</div>
                <button
                  onClick={async () => {
                    await window.abyssAPI.applyAutoTune({ instanceId: activeInstance.id, ramMb: tuneData.ramMb, flags: tuneData.flags })
                    setToolMsg(`Applied ${tuneData.ramMb} MB + G1GC!`)
                  }}
                  className="magma-play-btn px-4 py-2 rounded-xl text-xs font-extrabold"
                >
                  Apply Tuning
                </button>
              </div>
            ) : modal === 'updates' && updatesData ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                <p className="text-xs text-slate-400">Scanned {updatesData.scannedCount || 0} JARs • {(updatesData.updates || []).length} update(s)</p>
                {(updatesData.updates || []).map((u) => (
                  <div key={u.fileName} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-white">{u.fileName} → {u.newFilename}</span>
                    <button
                      onClick={async () => {
                        await window.abyssAPI.updateMod({ instanceId: activeInstance.id, update: u })
                        setToolMsg(`Updated ${u.newFilename}!`); refreshInstalled()
                      }}
                      className="px-2.5 py-1 rounded-lg magma-play-btn text-[10px] font-bold shrink-0"
                    >
                      Update
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            {toolMsg && <p className="text-xs text-emerald-300 font-bold">{toolMsg}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
