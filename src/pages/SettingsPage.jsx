import { useState, useEffect } from 'react'
import {
  Palette, Volume2, Gamepad2, FolderOpen, User, Download, Upload,
  CheckCircle2, AlertCircle, AlertTriangle, RefreshCw, ExternalLink, AppWindow, Cloud, ShieldCheck,
} from 'lucide-react'
import { WALLPAPER_PRESETS, PARTICLE_EFFECTS } from '../data/presets'
import { getSupabaseConfig, saveSupabaseConfig, isSupabaseConfigured } from '../lib/abyssSupabase'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'

function MagmaSwitch({ on, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-11 h-6 rounded-full p-0.5 flex items-center border transition ${
        on
          ? 'bg-gradient-to-r from-[#A051A2] to-[#3CC2B8] border-[#D78AD9]/60 justify-end shadow-[0_0_12px_rgba(160,81,162,0.5)]'
          : 'bg-white/10 border-white/15 justify-start'
      }`}
    >
      <span className="w-4 h-4 rounded-full bg-white shadow" />
    </button>
  )
}

export default function SettingsPage({ settings, systemInfo, onUpdateSettings }) {
  const [tab, setTab] = useState('look') // look | sound | game | files | account | launcher
  const [javaStatus, setJavaStatus] = useState(null)
  const [javaMatrix, setJavaMatrix] = useState({})
  const [installingMajor, setInstallingMajor] = useState(null)
  const [scanningJava, setScanningJava] = useState(false)
  const [shortcutMsg, setShortcutMsg] = useState(null)

  const sbInit = getSupabaseConfig()
  const [sbUrl, setSbUrl] = useState(sbInit.url || '')
  const [sbKey, setSbKey] = useState(sbInit.publishableKey || '')
  const [sbSaved, setSbSaved] = useState(null)

  const envOverrides = systemInfo?.javaEnvOverrides || {}
  const activeOverrides = Object.entries(envOverrides).filter(([, v]) => Boolean(v))
  const ignoreJavaEnv = settings.ignoreJavaEnvVars !== false

  const scanJavaMatrix = async () => {
    if (!window.abyssAPI?.listAllJava) return
    setScanningJava(true)
    try { setJavaMatrix((await window.abyssAPI.listAllJava()) || {}) } finally { setScanningJava(false) }
  }
  useEffect(() => { scanJavaMatrix() }, [])

  const installMajor = async (major) => {
    setInstallingMajor(major)
    setJavaStatus({ found: true, version: `Downloading Eclipse Temurin Java ${major}...` })
    try {
      const res = await window.abyssAPI?.installJava?.(major)
      if (res?.ok) {
        onUpdateSettings({ javaPath: res.path })
        setJavaStatus({ found: true, version: `Installed Java ${res.major}: ${res.path}` })
        await scanJavaMatrix()
      } else {
        setJavaStatus({ found: false, error: res?.error || `Install failed` })
      }
    } finally { setInstallingMajor(null) }
  }

  const pickWallpaper = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customWallpaperData: picked.dataUrl, wallpaper: 'custom' })
  }

  return (
    <div className="flex-1 flex flex-col px-5 pb-5 gap-4 overflow-hidden page-enter">
      {/* Noctra Settings Header + Segmented Memory Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0 pt-3 max-w-4xl w-full mx-auto">
        <h1 className="noctra-heading text-[18px]">Settings</h1>
        {systemInfo?.totalRamMb > 0 && (() => {
          const total = systemInfo.totalRamMb
          const alloc = Math.min(total, Number(settings.defaultRamMb) || 4096)
          const sysPct = Math.min(100, Math.round((total * 0.22 / total) * 100))
          const allocPct = Math.min(100 - sysPct, Math.round((alloc / total) * 100))
          const freePct = Math.max(0, 100 - sysPct - allocPct)
          return (
            <div className="flex items-center gap-3 bg-[#0C080B] border border-white/[0.07] rounded-xl px-3.5 py-2">
              <div className="flex flex-col gap-1 min-w-[190px]">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-[#8C868E]">Memory Allocation</span>
                  <span className="text-[#D2D2D2]">{(alloc / 1024).toFixed(1)} GB / {(total / 1024).toFixed(0)} GB</span>
                </div>
                <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-white/[0.06] gap-[1px]">
                  <span style={{ width: `${sysPct}%` }} className="bg-[#E03E3E]" title="System Reserved" />
                  <span style={{ width: `${allocPct}%` }} className="bg-[#A051A2]" title="Minecraft Default RAM" />
                  <span style={{ width: `${freePct}%` }} className="bg-[#38B56A]/65" title="Free Headroom" />
                </div>
              </div>
            </div>
          )
        })()}
      </div>

      {/* Horizontal Icon Tab Strip */}
      <div className="flex items-center justify-center gap-2 flex-wrap shrink-0">
        {[
          ['look', 'Look', Palette],
          ['sound', 'Sound', Volume2],
          ['game', 'Game', Gamepad2],
          ['files', 'Files', FolderOpen],
          ['account', 'Account', User],
          ['launcher', 'Launcher', Download],
        ].map(([id, label, Icon]) => {
          const active = tab === id
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 border transition ${
                active
                  ? 'bg-[#A051A2]/20 border-[#C474C6] text-white shadow-[0_0_18px_rgba(160,81,162,0.28)]'
                  : 'magma-pill text-slate-400 hover:text-white'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#D78AD9]' : ''}`} />
              {label}
            </button>
          )
        })}
      </div>

      {/* Centered Content Container */}
      <div className="flex-1 overflow-y-auto max-w-4xl w-full mx-auto space-y-5 pr-1">
        {/* LOOK TAB (exact match to Image 5) */}
        {tab === 'look' && (
          <>
            <div className="magma-panel rounded-2xl p-5 space-y-4 border border-[#A051A2]/20">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">Snowfall Animation</span>
                <MagmaSwitch
                  on={settings.particleEffect === 'SNOW'}
                  onClick={() => onUpdateSettings({ particleEffect: settings.particleEffect === 'SNOW' ? 'ABYSS_EMBERS' : 'SNOW' })}
                />
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">Lava Embers Effect</span>
                <MagmaSwitch
                  on={settings.particleEffect === 'ABYSS_EMBERS'}
                  onClick={() => onUpdateSettings({ particleEffect: settings.particleEffect === 'ABYSS_EMBERS' ? 'OFF' : 'ABYSS_EMBERS' })}
                />
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PARTICLE_EFFECTS.map((ef) => (
                  <button
                    key={ef.id}
                    onClick={() => onUpdateSettings({ particleEffect: ef.id })}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition ${
                      settings.particleEffect === ef.id ? 'bg-[#A051A2]/25 border-[#C474C6] text-[#F7E8F8]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {ef.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">Background</p>
              <div className="magma-panel rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border border-white/10">
                {WALLPAPER_PRESETS.map((wp) => {
                  const active = settings.wallpaper === wp.id && !settings.customWallpaperData
                  return (
                    <button
                      key={wp.id}
                      onClick={() => onUpdateSettings({ wallpaper: wp.id, customWallpaperData: null })}
                      className={`relative rounded-xl overflow-hidden border-2 h-24 transition ${
                        active ? 'border-[#C474C6] shadow-[0_0_20px_rgba(160,81,162,0.45)]' : 'border-white/10 hover:border-[#C474C6]/50'
                      }`}
                    >
                      <div className="absolute inset-0 bg-cover bg-center" style={wp.image ? { backgroundImage: `url(${wp.image})` } : { background: wp.gradient }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                      <span className="absolute bottom-2 left-2.5 text-xs font-extrabold text-white">{wp.label}</span>
                    </button>
                  )
                })}
                <button
                  onClick={pickWallpaper}
                  className="rounded-xl border-2 border-dashed border-[#A051A2]/35 hover:border-[#C474C6] bg-black/35 h-24 flex flex-col items-center justify-center gap-1.5 text-xs font-bold text-slate-300"
                >
                  <Upload className="w-4 h-4 text-[#D78AD9]" />
                  Custom background
                </button>
              </div>
            </div>
          </>
        )}

        {/* SOUND TAB */}
        {tab === 'sound' && (
          <div className="magma-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-black text-white">Sound Preferences</h3>
            <p className="text-xs text-slate-400">Abyss Launcher runs lightweight with zero background audio loops to maximize Minecraft FPS & free RAM.</p>
          </div>
        )}

        {/* GAME TAB — Full Java Runtime Center + _JAVA_OPTIONS Fix */}
        {tab === 'game' && (
          <div className="magma-panel rounded-2xl p-5 space-y-4 border border-[#A051A2]/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">Java Runtime Center</h3>
                <p className="text-[11px] text-slate-400">Auto-detects & installs Eclipse Temurin JDKs (8 / 17 / 21 / 25).</p>
              </div>
              <button onClick={scanJavaMatrix} disabled={scanningJava} className="magma-pill px-3 py-1.5 rounded-xl text-xs font-bold text-[#ECD0ED] flex items-center gap-1.5">
                <RefreshCw className={`w-3.5 h-3.5 ${scanningJava ? 'animate-spin' : ''}`} /> Rescan
              </button>
            </div>

            {activeOverrides.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-black text-amber-200">Conflicting Windows _JAVA_OPTIONS Detected</p>
                    {activeOverrides.map(([k, v]) => <p key={k} className="text-[11px] font-mono text-amber-100">{k}={v}</p>)}
                  </div>
                </div>
                <MagmaSwitch on={ignoreJavaEnv} onClick={() => onUpdateSettings({ ignoreJavaEnvVars: !ignoreJavaEnv })} />
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[[8, 'MC ≤1.16.5'], [17, 'MC 1.17–1.20.4'], [21, 'MC 1.20.5–1.21.x'], [25, 'MC 26.x']].map(([major, desc]) => {
                const ready = javaMatrix[major]?.ok
                return (
                  <div key={major} className={`p-3 rounded-xl border space-y-1.5 ${ready ? 'bg-emerald-500/10 border-emerald-400/35' : 'bg-white/5 border-white/10'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-white">Java {major}</span>
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${ready ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-slate-400'}`}>
                        {ready ? 'READY' : 'MISSING'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">{desc}</p>
                    {ready ? (
                      <button onClick={() => onUpdateSettings({ javaPath: javaMatrix[major].path })} className="w-full py-1 rounded-lg bg-white/10 text-[10px] font-bold text-[#ECD0ED]">Use</button>
                    ) : (
                      <button disabled={installingMajor !== null} onClick={() => installMajor(major)} className="w-full py-1 rounded-lg magma-play-btn text-[10px] font-extrabold">
                        {installingMajor === major ? '...' : 'Install'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="flex gap-2">
              <input value={settings.javaPath} onChange={(e) => onUpdateSettings({ javaPath: e.target.value })} placeholder="java" className="flex-1 px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-xs font-mono text-[#ECD0ED]" />
              <button onClick={async () => setJavaStatus(await window.abyssAPI?.checkJava?.(settings.javaPath || 'java'))} className="magma-play-btn px-4 rounded-xl text-xs font-extrabold">Verify</button>
            </div>
            {javaStatus && (
              <p className={`text-xs flex items-center gap-1.5 ${javaStatus.found ? 'text-emerald-300' : 'text-rose-300'}`}>
                {javaStatus.found ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {javaStatus.found ? javaStatus.version : javaStatus.error}
              </p>
            )}

            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span>Bypass _JAVA_OPTIONS (Fixes Exit Code 1)</span>
                <MagmaSwitch on={ignoreJavaEnv} onClick={() => onUpdateSettings({ ignoreJavaEnvVars: !ignoreJavaEnv })} />
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span>Minimize Launcher on Game Launch</span>
                <MagmaSwitch on={Boolean(settings.closeOnLaunch)} onClick={() => onUpdateSettings({ closeOnLaunch: !settings.closeOnLaunch })} />
              </div>
            </div>
          </div>
        )}

        {/* FILES TAB */}
        {tab === 'files' && (
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              ['', 'Abyss Data Root', systemInfo?.dataRoot || '~/.abysslauncher'],
              ['instances', 'All Instances', 'Worlds, mods, configs & logs'],
              ['wardrobe_library/skins', 'Saved Skins Library', 'All previously uploaded skin PNGs'],
              ['wardrobe_library/capes', 'Saved Capes Library', 'All previously uploaded cape PNGs'],
              ['shared', 'Shared Game Cache', 'Versions, libraries & assets'],
              ['runtimes', 'Managed Java Runtimes', 'Eclipse Temurin JDKs'],
            ].map(([sub, title, desc]) => (
              <button key={sub || 'root'} onClick={() => window.abyssAPI?.openFolder?.(sub)} className="magma-card rounded-2xl p-4 text-left flex items-center gap-3">
                <FolderOpen className="w-6 h-6 text-[#D78AD9] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-white">{title}</p>
                  <p className="text-[11px] text-slate-400 truncate">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ACCOUNT TAB */}
        {tab === 'account' && (
          <div className="space-y-4">
            <div className="magma-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 border border-[#A051A2]/30">
              <div>
                <h3 className="text-base font-black text-white">Official Abyss Accounts Website</h3>
                <p className="text-xs text-slate-400 mt-0.5">Claim your unique username, ABY-XXXX-XXXX ID, live Online/Offline friends & cosmetics!</p>
              </div>
              <button onClick={() => { if (window.abyssAPI?.openExternal) window.abyssAPI.openExternal(ABYSS_PORTAL_URL); else window.open(ABYSS_PORTAL_URL, '_blank', 'noopener,noreferrer') }} className="magma-play-btn px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5" /> Open Portal
              </button>
            </div>
            <div className="magma-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2"><Cloud className="w-4 h-4 text-[#D78AD9]" /> Optional Supabase Cloud Sync</h3>
                <span className="text-[10px] font-bold text-slate-400">{isSupabaseConfigured() ? 'Configured' : 'Not set'}</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                <input value={sbUrl} onChange={(e) => setSbUrl(e.target.value)} placeholder="https://YOUR-PROJECT.supabase.co" className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-mono text-white" />
                <input value={sbKey} onChange={(e) => setSbKey(e.target.value)} placeholder="sb_publishable_... (NEVER secret key)" className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-mono text-white" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#D78AD9]" /> Client-safe publishable keys only.</span>
                <button onClick={() => { saveSupabaseConfig(sbUrl, sbKey); setSbSaved('Saved!'); setTimeout(() => setSbSaved(null), 2500) }} className="magma-play-btn px-4 py-1.5 rounded-xl text-xs font-extrabold">Save</button>
              </div>
              {sbSaved && <p className="text-xs text-emerald-300 font-bold">{sbSaved}</p>}
            </div>
          </div>
        )}

        {/* LAUNCHER TAB */}
        {tab === 'launcher' && (
          <div className="space-y-4">
            <div className="magma-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 border border-[#A051A2]/25">
              <div className="flex items-center gap-3">
                <AppWindow className="w-8 h-8 text-[#D78AD9]" />
                <div>
                  <h3 className="text-base font-black text-white">Desktop & Start Menu Shortcut</h3>
                  <p className="text-xs text-slate-400">Pin Abyss Launcher to your Start Menu, Desktop, or Taskbar like a native app.</p>
                  {shortcutMsg && <p className="text-xs text-emerald-300 font-bold mt-1">{shortcutMsg}</p>}
                </div>
              </div>
              <button
                onClick={async () => {
                  const res = await window.abyssAPI?.createShortcuts?.()
                  setShortcutMsg(res?.ok ? `Created: ${(res.created || []).join(' & ')}` : (res?.error || 'Preview mode'))
                }}
                className="magma-play-btn px-4 py-2 rounded-xl text-xs font-extrabold"
              >
                Create Shortcuts
              </button>
            </div>
            <div className="magma-panel rounded-2xl p-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-white">Abyss Launcher PC</h3>
                <p className="text-xs text-[#E2A3E4] font-bold mt-0.5">Created by Abhay (@Abhayni) • v2.0.0 Magma Edition</p>
                <p className="text-[11px] text-slate-400 mt-2 max-w-xl">
                  Built with Electron, React, skinview3d, minecraft-launcher-core, FabricMC Meta & Modrinth API. Companion ideas adapted from millida/launcher (GPL-3.0).
                </p>
              </div>
              <button onClick={() => window.abyssAPI?.openExternal?.('https://github.com/Abhayni/AbyssLauncher-PC')} className="magma-pill px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5">
                GitHub <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
