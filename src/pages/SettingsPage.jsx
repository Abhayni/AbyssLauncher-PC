import { useState, useEffect } from 'react'
import { Upload, CheckCircle2, AlertCircle, ExternalLink, AlertTriangle, Cloud, Download, RefreshCw, ShieldCheck, AppWindow } from 'lucide-react'
import { WALLPAPER_PRESETS, PARTICLE_EFFECTS } from '../data/presets'
import { getSupabaseConfig, saveSupabaseConfig, isSupabaseConfigured } from '../lib/abyssSupabase'

export default function SettingsPage({ settings, systemInfo, onUpdateSettings }) {
  const [javaStatus, setJavaStatus] = useState(null)
  const [javaMatrix, setJavaMatrix] = useState({})
  const [installingMajor, setInstallingMajor] = useState(null)
  const [scanningJava, setScanningJava] = useState(false)
  const [shortcutMsg, setShortcutMsg] = useState(null)

  const sbInitial = getSupabaseConfig()
  const [sbUrl, setSbUrl] = useState(sbInitial.url || '')
  const [sbKey, setSbKey] = useState(sbInitial.publishableKey || '')
  const [sbSaved, setSbSaved] = useState(null)

  const envOverrides = systemInfo?.javaEnvOverrides || {}
  const activeOverrides = Object.entries(envOverrides).filter(([, v]) => Boolean(v))

  const scanJavaMatrix = async () => {
    if (!window.abyssAPI?.listAllJava) return
    setScanningJava(true)
    try {
      const res = await window.abyssAPI.listAllJava()
      setJavaMatrix(res || {})
    } finally {
      setScanningJava(false)
    }
  }

  useEffect(() => {
    scanJavaMatrix()
  }, [])

  const checkJava = async () => {
    const res = await window.abyssAPI?.checkJava?.(settings.javaPath || 'java')
    setJavaStatus(res)
  }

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
        setJavaStatus({ found: false, error: res?.error || `Java ${major} install failed` })
      }
    } finally {
      setInstallingMajor(null)
    }
  }

  const pickWallpaper = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customWallpaperData: picked.dataUrl, wallpaper: 'custom' })
  }

  const ignoreJavaEnv = settings.ignoreJavaEnvVars !== false

  return (
    <div className="flex-1 flex flex-col gap-4 px-5 pb-5 overflow-y-auto page-enter">
      {/* Java Runtime & _JAVA_OPTIONS Fix */}
      <div className="glass-panel rounded-2xl p-5 space-y-4 border border-cyan-400/20">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-white">Java Runtime Center</h2>
            <p className="text-[11px] text-slate-400">Auto-detects & installs Eclipse Temurin JDKs per Minecraft version (8 / 17 / 21 / 25).</p>
          </div>
          <button
            onClick={scanJavaMatrix}
            disabled={scanningJava}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-cyan-200 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanningJava ? 'animate-spin' : ''}`} />
            Rescan
          </button>
        </div>

        {/* Detected _JAVA_OPTIONS Warning */}
        {activeOverrides.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/40 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-amber-200">Conflicting Windows Java Environment Detected!</p>
                {activeOverrides.map(([k, v]) => (
                  <p key={k} className="text-[11px] font-mono text-amber-100/90 break-all mt-0.5">{k}={v}</p>
                ))}
                <p className="text-[10px] text-amber-200/80 mt-1">
                  This usually causes <strong>&quot;Initial heap size set to a larger value than the maximum heap size&quot;</strong> (exit code 1). Keep bypass ON!
                </p>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ ignoreJavaEnvVars: !ignoreJavaEnv })}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border shrink-0 ${
                ignoreJavaEnv ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200' : 'bg-rose-500/20 border-rose-400/40 text-rose-200'
              }`}
            >
              {ignoreJavaEnv ? 'Auto-Bypass: ON ✓' : 'Auto-Bypass: OFF'}
            </button>
          </div>
        )}

        {/* Installed Java Runtimes Matrix */}
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { major: 8, label: 'Java 8', desc: 'MC 1.16.5 & older' },
            { major: 17, label: 'Java 17', desc: 'MC 1.17 – 1.20.4' },
            { major: 21, label: 'Java 21', desc: 'MC 1.20.5 – 1.21.x' },
            { major: 25, label: 'Java 25', desc: 'MC 26.x / Snapshots' },
          ].map(({ major, label, desc }) => {
            const info = javaMatrix[major]
            const ready = info?.ok
            return (
              <div
                key={major}
                className={`p-3 rounded-xl border flex flex-col gap-1.5 ${
                  ready ? 'bg-emerald-500/10 border-emerald-400/35' : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-white">{label}</span>
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${ready ? 'bg-emerald-500/25 text-emerald-200' : 'bg-slate-600/40 text-slate-300'}`}>
                    {ready ? 'READY' : 'MISSING'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">{desc}</p>
                {ready ? (
                  <button
                    onClick={() => onUpdateSettings({ javaPath: info.path })}
                    className="mt-1 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-cyan-200 truncate px-2"
                    title={info.path}
                  >
                    Use Detected
                  </button>
                ) : (
                  <button
                    disabled={installingMajor !== null}
                    onClick={() => installMajor(major)}
                    className="mt-1 py-1 rounded-lg bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border border-fuchsia-400/40 text-[10px] font-bold text-white flex items-center justify-center gap-1 disabled:opacity-50"
                  >
                    <Download className="w-3 h-3" />
                    {installingMajor === major ? 'Installing...' : `Install`}
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {/* Custom Java Binary Path */}
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={settings.javaPath}
            onChange={(e) => onUpdateSettings({ javaPath: e.target.value })}
            placeholder="java"
            className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-950/70 border border-white/15 text-xs font-mono text-cyan-200"
          />
          <button onClick={checkJava} className="cyan-play-btn px-4 py-2 rounded-xl text-xs font-extrabold">
            Verify
          </button>
          <button
            onClick={async () => {
              const res = await window.abyssAPI?.autoFindJava?.('1.21.4')
              if (res?.ok) {
                onUpdateSettings({ javaPath: res.path })
                setJavaStatus({ found: true, version: `Found Java ${res.major}: ${res.path}` })
              } else {
                setJavaStatus({ found: false, error: res?.error || 'Java 21 not found' })
              }
            }}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-cyan-200"
          >
            Auto-Find
          </button>
        </div>
        {javaStatus && (
          <div className={`text-xs flex items-center gap-2 ${javaStatus.found ? 'text-emerald-300' : 'text-rose-300'}`}>
            {javaStatus.found ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span className="break-all">{javaStatus.found ? javaStatus.version : `Java not found (${javaStatus.error})`}</span>
          </div>
        )}

        {/* Extra Launcher Toggles */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
          <button
            onClick={() => onUpdateSettings({ ignoreJavaEnvVars: !ignoreJavaEnv })}
            className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition ${
              ignoreJavaEnv ? 'bg-cyan-400/15 border-cyan-400/50 text-cyan-100' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span>Bypass _JAVA_OPTIONS (Fixes Code 1)</span>
            <span className="text-[10px] font-black">{ignoreJavaEnv ? 'ON' : 'OFF'}</span>
          </button>
          <button
            onClick={() => onUpdateSettings({ closeOnLaunch: !settings.closeOnLaunch })}
            className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition ${
              settings.closeOnLaunch ? 'bg-cyan-400/15 border-cyan-400/50 text-cyan-100' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span>Minimize Launcher on Play</span>
            <span className="text-[10px] font-black">{settings.closeOnLaunch ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {systemInfo && (
          <p className="text-[11px] text-slate-400">
            Platform: {systemInfo.platform} ({systemInfo.arch}) • CPUs: {systemInfo.cpus} • RAM: {systemInfo.totalRamMb} MB • Data: <span className="font-mono text-slate-300">{systemInfo.dataRoot}</span>
          </p>
        )}
      </div>

      {/* Cloud Sync (Gmail / Google OAuth via Supabase) */}
      <div className="glass-panel rounded-2xl p-5 space-y-3 border border-fuchsia-400/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-fuchsia-300" />
            <h2 className="text-base font-extrabold text-white">Gmail & Cloud Sync (Supabase)</h2>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSupabaseConfigured() ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'}`}>
            {isSupabaseConfigured() ? 'Connected' : 'Not Configured'}
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          Connect your Supabase project to enable <strong>Sign in with Google (Gmail)</strong>, real-time cross-platform Friends, Chat & Cosmetics sync between PC and Android.
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            value={sbUrl}
            onChange={(e) => setSbUrl(e.target.value)}
            placeholder="https://YOUR-PROJECT.supabase.co"
            className="px-3 py-2 rounded-xl bg-slate-950/70 border border-white/15 text-xs font-mono text-white"
          />
          <input
            type="text"
            value={sbKey}
            onChange={(e) => setSbKey(e.target.value)}
            placeholder="sb_publishable_... (NEVER secret key)"
            className="px-3 py-2 rounded-xl bg-slate-950/70 border border-white/15 text-xs font-mono text-white"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Only client-safe Publishable Keys are stored locally.
          </span>
          <button
            onClick={() => {
              saveSupabaseConfig(sbUrl, sbKey)
              setSbSaved('Saved! Open Friends or Wardrobe → Google Cloud tab to sign in.')
              setTimeout(() => setSbSaved(null), 3500)
            }}
            className="cyan-play-btn px-4 py-1.5 rounded-xl text-xs font-extrabold"
          >
            Save Cloud Keys
          </button>
        </div>
        {sbSaved && <p className="text-[11px] text-emerald-300 font-semibold">{sbSaved}</p>}
      </div>

      {/* Appearance & Particles */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-extrabold text-white">Cosmic Appearance & Particles</h2>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300">Backdrop Wallpaper</span>
            <button onClick={pickWallpaper} className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-cyan-200 flex items-center gap-1.5">
              <Upload className="w-3 h-3" />
              Upload Custom
            </button>
          </div>
          <div className="grid grid-cols-6 gap-2.5">
            {WALLPAPER_PRESETS.map((wp) => {
              const active = settings.wallpaper === wp.id && !settings.customWallpaperData
              return (
                <button
                  key={wp.id}
                  onClick={() => onUpdateSettings({ wallpaper: wp.id, customWallpaperData: null })}
                  className={`p-1.5 rounded-xl border transition ${active ? 'border-cyan-400 bg-cyan-400/15' : 'border-white/10 hover:border-white/30'}`}
                >
                  <div
                    className="h-12 w-full rounded-lg bg-cover bg-center"
                    style={wp.image ? { backgroundImage: `url(${wp.image})` } : { background: wp.gradient }}
                  />
                  <span className={`block text-[11px] mt-1.5 font-medium truncate ${active ? 'text-cyan-300' : 'text-slate-300'}`}>
                    {wp.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-300 block mb-2">Background Particle Animation</span>
          <div className="flex flex-wrap gap-2">
            {PARTICLE_EFFECTS.map((ef) => (
              <button
                key={ef.id}
                onClick={() => onUpdateSettings({ particleEffect: ef.id })}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  settings.particleEffect === ef.id
                    ? 'bg-cyan-400/25 border-cyan-400 text-cyan-100'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {ef.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop App & Start Menu Shortcuts */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 border border-cyan-400/20">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/35 flex items-center justify-center shrink-0">
            <AppWindow className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Desktop App & Shortcuts</h2>
            <p className="text-[11px] text-slate-400 mt-0.5 max-w-xl">
              Open Abyss Launcher straight from your <strong>Start Menu</strong>, <strong>Desktop</strong>, or <strong>Taskbar</strong> without hunting for the file in Explorer!
              (Use the <span className="text-cyan-300 font-semibold">Setup.exe</span> installer for automatic Add/Remove Programs registration.)
            </p>
            {shortcutMsg && <p className="text-[11px] text-emerald-300 font-semibold mt-1">{shortcutMsg}</p>}
          </div>
        </div>
        <button
          onClick={async () => {
            const res = await window.abyssAPI?.createShortcuts?.()
            if (res?.ok) {
              setShortcutMsg(`Created shortcuts in: ${(res.created || []).join(' & ')}! Now you can search "Abyss Launcher" in Start Menu or pin to Taskbar.`)
            } else {
              setShortcutMsg(res?.error || 'Could not create shortcuts in preview mode.')
            }
          }}
          className="cyan-play-btn px-4 py-2 rounded-xl text-xs font-extrabold shrink-0"
        >
          Create Desktop & Start Menu Shortcut
        </button>
      </div>

      {/* About & Acknowledgements */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-extrabold text-white">Abyss Launcher PC</h2>
            <p className="text-xs text-cyan-300 font-semibold mt-0.5">Created by Abhay (@Abhayni) • v1.7.0</p>
            <p className="text-[11px] text-slate-400 mt-2 max-w-xl">
              Acknowledgements: Abhay (@Abhayni) — Design, Cosmic UI, Capes & FPS Mod Flow. Powered by open-source technologies: Electron, React, skinview3d, minecraft-launcher-core, FabricMC Meta, Modrinth API & Supabase. Companion ideas adapted from millida/launcher (GPL-3.0).
            </p>
          </div>
          <button
            onClick={() => window.abyssAPI?.openExternal?.('https://github.com/Abhayni/AbyssLauncher')}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            GitHub
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
