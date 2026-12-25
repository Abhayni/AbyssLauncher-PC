import { useState, useEffect } from 'react'
import { Search, Download, Trash2, Power, Sparkles, Check } from 'lucide-react'
import { ABYSS_CORE_MODS } from '../data/presets'

export default function ModsPage({ activeInstance, fpsProgress, onInstallFpsMods }) {
  const [tab, setTab] = useState('browse')
  const [query, setQuery] = useState('sodium')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [installedMods, setInstalledMods] = useState([])
  const [installingSlug, setInstallingSlug] = useState(null)
  const [toast, setToast] = useState(null)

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
      const hits = await window.abyssAPI.searchModrinth({
        query,
        mcVersion: activeInstance?.mcVersion || '1.21.4',
        loader: activeInstance?.loader || 'fabric',
      })
      setResults(hits || [])
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tab === 'browse') search()
  }, [tab])

  const installMod = async (slug, title) => {
    if (!activeInstance || !window.abyssAPI?.installModrinthMod) return
    setInstallingSlug(slug)
    try {
      await window.abyssAPI.installModrinthMod({
        instanceId: activeInstance.id,
        slugOrId: slug,
        mcVersion: activeInstance.mcVersion,
        loader: activeInstance.loader || 'fabric',
      })
      setToast(`Installed ${title}!`)
      setTimeout(() => setToast(null), 2600)
      refreshInstalled()
    } catch (e) {
      setToast(`Error: ${e.message}`)
      setTimeout(() => setToast(null), 3500)
    } finally {
      setInstallingSlug(null)
    }
  }

  return (
    <div className="flex-1 flex flex-col gap-3 px-5 pb-5 overflow-hidden page-enter">
      {/* Single Abyss Core 1-Click Installer Banner */}
      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4 border border-cyan-400/35">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-bold text-white">Abyss Core — 15 FPS Mods + Abyss Wardrobe v1.2.1</h2>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[680px]">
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

      {/* Tabs + Search */}
      <div className="flex items-center gap-3">
        <div className="glass-panel rounded-xl p-1 flex gap-1">
          <button
            onClick={() => setTab('browse')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${tab === 'browse' ? 'bg-cyan-400/25 text-cyan-200' : 'text-slate-400 hover:text-white'}`}
          >
            Modrinth Search
          </button>
          <button
            onClick={() => setTab('installed')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${tab === 'installed' ? 'bg-cyan-400/25 text-cyan-200' : 'text-slate-400 hover:text-white'}`}
          >
            Installed ({installedMods.length})
          </button>
        </div>

        {tab === 'browse' && (
          <div className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && search()}
                placeholder={`Search ${activeInstance?.loader || 'fabric'} mods for ${activeInstance?.mcVersion || '1.21.4'}...`}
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
            <p className="text-xs text-slate-400 text-center py-12">Searching Modrinth...</p>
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
                  <button
                    onClick={() => installMod(hit.slug, hit.title)}
                    disabled={installingSlug === hit.slug}
                    className="px-3 py-2 rounded-lg bg-cyan-400/20 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold hover:bg-cyan-400/35 shrink-0 disabled:opacity-50"
                  >
                    {installingSlug === hit.slug ? '...' : 'Install'}
                  </button>
                </div>
              ))}
            </div>
          )
        ) : installedMods.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-12">
            No mods installed in {activeInstance?.name} yet. Click "Install 15 FPS Mods" above or browse Modrinth!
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
    </div>
  )
}
