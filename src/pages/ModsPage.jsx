import { useState, useEffect } from 'react'
import { Search, Download, Trash2, Power, Sparkles, Check, Stethoscope, Cpu, RefreshCw, ShieldCheck } from 'lucide-react'
import { ABYSS_CORE_MODS } from '../data/presets'

export default function ModsPage({ activeInstance, fpsProgress, onInstallFpsMods }) {
  const [tab, setTab] = useState('browse')
  const [source, setSource] = useState('modrinth')
  const [query, setQuery] = useState('sodium')
  const [results, setResults] = useState([])
  const [cfNotice, setCfNotice] = useState(null)
  const [loading, setLoading] = useState(false)
  const [installedMods, setInstalledMods] = useState([])
  const [installingSlug, setInstallingSlug] = useState(null)
  const [toast, setToast] = useState(null)

  // Abyss Tools state (inspired by millida/launcher GPL-3.0)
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
    setLoading(true)
    setCfNotice(null)
    try {
      if (source === 'curseforge' && window.abyssAPI?.searchCurseForge) {
        const res = await window.abyssAPI.searchCurseForge({
          query,
          mcVersion: activeInstance?.mcVersion || '1.21.4',
          loader: activeInstance?.loader || 'fabric',
        })
        if (res?.requiresKey) {
          setCfNotice(res.message)
          setResults([])
        } else {
          setResults(res?.hits || [])
        }
      } else if (window.abyssAPI?.searchModrinth) {
        const hits = await window.abyssAPI.searchModrinth({
          query,
          mcVersion: activeInstance?.mcVersion || '1.21.4',
          loader: activeInstance?.loader || 'fabric',
        })
        setResults(hits || [])
      }
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tab === 'browse') search()
  }, [tab, source])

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

  const openCrashDoctor = async () => {
    if (!activeInstance || !window.abyssAPI?.analyzeCrash) return
    setModal('crash')
    setToolBusy(true)
    setToolMsg(null)
    try {
      const res = await window.abyssAPI.analyzeCrash({
        instanceId: activeInstance.id,
        mcVersion: activeInstance.mcVersion,
      })
      setCrashData(res)
    } finally {
      setToolBusy(false)
    }
  }

  const openAutoTune = async () => {
    if (!activeInstance || !window.abyssAPI?.autoTune) return
    setModal('tune')
    setToolBusy(true)
    setToolMsg(null)
    try {
      const res = await window.abyssAPI.autoTune({ instanceId: activeInstance.id })
      setTuneData(res)
    } finally {
      setToolBusy(false)
    }
  }

  const openUpdates = async () => {
    if (!activeInstance || !window.abyssAPI?.checkModUpdates) return
    setModal('updates')
    setToolBusy(true)
    setToolMsg(null)
    try {
      const res = await window.abyssAPI.checkModUpdates({
        instanceId: activeInstance.id,
        mcVersion: activeInstance.mcVersion,
        loader: activeInstance.loader || 'fabric',
      })
      setUpdatesData(res)
    } catch (e) {
      setUpdatesData({ scannedCount: 0, updates: [], error: e.message })
    } finally {
      setToolBusy(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col gap-3 px-5 pb-5 overflow-hidden page-enter">
      {/* Single Abyss Core 1-Click Installer Banner */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3 border border-cyan-400/35">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-bold text-white">Abyss Core — 15 FPS Mods + Deps + Wardrobe v1.2.1</h2>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[640px]">
              {ABYSS_CORE_MODS.join(' • ')} • Abyss Wardrobe
            </p>
          </div>
          <button
            onClick={() => activeInstance && onInstallFpsMods(activeInstance)}
            disabled={!activeInstance || activeInstance.loader !== 'fabric' || Boolean(fpsProgress)}
            className="cyan-play-btn px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 shrink-0 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            {fpsProgress ? `Installing ${fpsProgress.current}/${fpsProgress.total}` : `Install Abyss Core`}
          </button>
        </div>

        {/* Abyss Tools Strip (millida/launcher inspired) */}
        <div className="flex items-center gap-2 pt-1 border-t border-white/10">
          <button
            onClick={openCrashDoctor}
            disabled={!activeInstance}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-400/35 text-rose-200 text-[11px] font-bold flex items-center gap-1.5 hover:bg-rose-500/25 transition disabled:opacity-40"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Crash Doctor
          </button>
          <button
            onClick={openAutoTune}
            disabled={!activeInstance}
            className="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-400/35 text-sky-200 text-[11px] font-bold flex items-center gap-1.5 hover:bg-sky-500/25 transition disabled:opacity-40"
          >
            <Cpu className="w-3.5 h-3.5" />
            Auto-Tune RAM & GC
          </button>
          <button
            onClick={openUpdates}
            disabled={!activeInstance}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[11px] font-bold flex items-center gap-1.5 hover:bg-emerald-500/25 transition disabled:opacity-40"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Check Updates (SHA-1 + Murmur2)
          </button>
          <span className="ml-auto text-[10px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-cyan-400" />
            Auto Dependency Resolver Enabled
          </span>
        </div>
      </div>

      {/* Tabs + Source + Search */}
      <div className="flex items-center gap-3">
        <div className="glass-panel rounded-xl p-1 flex gap-1">
          <button
            onClick={() => setTab('browse')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${tab === 'browse' ? 'bg-cyan-400/25 text-cyan-200' : 'text-slate-400 hover:text-white'}`}
          >
            Catalog
          </button>
          <button
            onClick={() => setTab('installed')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${tab === 'installed' ? 'bg-cyan-400/25 text-cyan-200' : 'text-slate-400 hover:text-white'}`}
          >
            Installed ({installedMods.length})
          </button>
        </div>

        {tab === 'browse' && (
          <div className="flex-1 flex gap-2">
            <div className="glass-panel rounded-xl p-1 flex gap-1 shrink-0">
              <button
                onClick={() => setSource('modrinth')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${source === 'modrinth' ? 'bg-emerald-500/25 text-emerald-200' : 'text-slate-400'}`}
              >
                Modrinth
              </button>
              <button
                onClick={() => setSource('curseforge')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${source === 'curseforge' ? 'bg-orange-500/25 text-orange-200' : 'text-slate-400'}`}
              >
                CurseForge
              </button>
            </div>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && search()}
                placeholder={`Search ${source} (${activeInstance?.loader || 'fabric'} ${activeInstance?.mcVersion || '1.21.4'})...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl glass-panel text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button onClick={search} className="px-4 py-2 rounded-xl bg-cyan-400/20 border border-cyan-400/50 text-xs font-bold text-cyan-200 hover:bg-cyan-400/30">
              Search
            </button>
          </div>
        )}

        {toast && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-semibold text-emerald-200 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            {toast}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 glass-panel rounded-2xl p-4 overflow-y-auto">
        {tab === 'browse' ? (
          loading ? (
            <p className="text-xs text-slate-400 text-center py-12">Searching {source}...</p>
          ) : cfNotice ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-sm font-bold text-orange-300">CurseForge API Key Optional</p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">{cfNotice}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {results.map((hit) => (
                <div key={hit.project_id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3 hover:border-cyan-400/40 transition">
                  {hit.icon_url ? (
                    <img src={hit.icon_url} alt="" className="w-11 h-11 rounded-lg object-cover bg-slate-900 shrink-0" />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-slate-800 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{hit.title}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{hit.description}</p>
                  </div>
                  {hit.source === 'curseforge' ? (
                    <button
                      onClick={() => hit.websiteUrl && window.abyssAPI?.openExternal?.(hit.websiteUrl)}
                      className="px-3 py-2 rounded-lg bg-orange-500/20 border border-orange-400/40 text-orange-200 text-[11px] font-bold hover:bg-orange-500/30 shrink-0"
                    >
                      Open
                    </button>
                  ) : (
                    <button
                      onClick={() => installMod(hit.slug, hit.title)}
                      disabled={installingSlug === hit.slug}
                      className="px-3 py-2 rounded-lg bg-cyan-400/20 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold hover:bg-cyan-400/35 shrink-0 disabled:opacity-50"
                    >
                      {installingSlug === hit.slug ? '...' : 'Install'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        ) : installedMods.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-12">
            No mods installed in {activeInstance?.name} yet. Click "Install Abyss Core" above or browse Catalog!
          </p>
        ) : (
          <div className="space-y-2">
            {installedMods.map((m) => (
              <div key={m.name} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${m.enabled ? 'text-white' : 'text-slate-500 line-through'}`}>{m.name}</p>
                  <p className="text-[10px] text-slate-400">{Math.round(m.size / 1024)} KB</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await window.abyssAPI.toggleMod({ instanceId: activeInstance.id, fileName: m.name })
                      refreshInstalled()
                    }}
                    className={`p-2 rounded-lg ${m.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700/40 text-slate-400'}`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={async () => {
                      await window.abyssAPI.deleteMod({ instanceId: activeInstance.id, fileName: m.name })
                      refreshInstalled()
                    }}
                    className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal for Crash Doctor / Auto-Tune / Updates */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel rounded-2xl p-5 w-full max-w-lg border border-cyan-400/40 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {modal === 'crash' && 'Abyss Crash Doctor'}
                {modal === 'tune' && 'Auto-Tune RAM & G1GC Profile'}
                {modal === 'updates' && 'Mod Updates & MurmurHash2 Scan'}
              </h3>
              <button onClick={() => setModal(null)} className="text-xs text-slate-400 hover:text-white">Close</button>
            </div>

            {toolBusy ? (
              <p className="text-xs text-cyan-300 py-6 text-center">Working...</p>
            ) : modal === 'crash' && crashData ? (
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-cyan-300">{crashData.title}</p>
                <p className="text-xs text-slate-300">{crashData.cause}</p>
                <p className="text-[11px] text-slate-400">
                  Recommended Java for MC {activeInstance?.mcVersion}: <b className="text-white">Java {crashData.recommendedJava}</b>
                  {crashData.logSource ? ` • Log: ${crashData.logSource}` : ''}
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  {(crashData.actions || []).map((act, i) => (
                    <button
                      key={i}
                      onClick={async () => {
                        setToolBusy(true)
                        const res = await window.abyssAPI.applyCrashFix({
                          instanceId: activeInstance.id,
                          mcVersion: activeInstance.mcVersion,
                          action: act,
                        })
                        setToolMsg(res?.message || 'Done!')
                        setToolBusy(false)
                        refreshInstalled()
                      }}
                      className="cyan-play-btn px-3 py-2 rounded-xl text-xs font-bold text-left"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : modal === 'tune' && tuneData ? (
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-cyan-300">Recommended Heap: {tuneData.ramMb} MB</p>
                <ul className="space-y-1 text-xs text-slate-300">
                  {(tuneData.reasons || []).map((r, i) => <li key={i}>• {r}</li>)}
                </ul>
                <button
                  onClick={async () => {
                    await window.abyssAPI.applyAutoTune({
                      instanceId: activeInstance.id,
                      ramMb: tuneData.ramMb,
                      flags: tuneData.flags,
                    })
                    setToolMsg(`Applied ${tuneData.ramMb} MB + G1GC flags to ${activeInstance.name}!`)
                  }}
                  className="cyan-play-btn px-4 py-2 rounded-xl text-xs font-extrabold w-full"
                >
                  Apply to {activeInstance?.name}
                </button>
              </div>
            ) : modal === 'updates' && updatesData ? (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300">
                  {updatesData.error
                    ? `Check error: ${updatesData.error}`
                    : `Scanned ${updatesData.scannedCount} JAR(s) with SHA-1 & CurseForge MurmurHash2. Found ${updatesData.updates?.length || 0} update(s).`}
                </p>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {(updatesData.updates || []).map((u) => (
                    <div key={u.fileName} className="flex items-center justify-between text-[11px] bg-white/5 rounded-lg px-2.5 py-1.5">
                      <span className="truncate text-slate-200">{u.fileName} → <b className="text-emerald-300">{u.newVersion}</b></span>
                    </div>
                  ))}
                </div>
                {(updatesData.updates?.length || 0) > 0 && (
                  <button
                    onClick={async () => {
                      setToolBusy(true)
                      let ok = 0
                      for (const u of updatesData.updates) {
                        const r = await window.abyssAPI.updateMod({ instanceId: activeInstance.id, update: u })
                        if (r?.ok) ok++
                      }
                      setToolMsg(`Updated ${ok}/${updatesData.updates.length} mod(s)!`)
                      setUpdatesData({ ...updatesData, updates: [] })
                      setToolBusy(false)
                      refreshInstalled()
                    }}
                    className="cyan-play-btn px-4 py-2 rounded-xl text-xs font-extrabold w-full"
                  >
                    Update All ({updatesData.updates.length})
                  </button>
                )}
              </div>
            ) : null}

            {toolMsg && <p className="text-xs font-bold text-emerald-300">{toolMsg}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
