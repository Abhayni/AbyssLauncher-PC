import { useState } from 'react'
import { Upload, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react'
import { WALLPAPER_PRESETS, PARTICLE_EFFECTS } from '../data/presets'

export default function SettingsPage({ settings, systemInfo, onUpdateSettings }) {
  const [javaStatus, setJavaStatus] = useState(null)

  const checkJava = async () => {
    const res = await window.abyssAPI?.checkJava?.(settings.javaPath || 'java')
    setJavaStatus(res)
  }

  const pickWallpaper = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customWallpaperData: picked.dataUrl, wallpaper: 'custom' })
  }

  return (
    <div className="flex-1 flex flex-col gap-4 px-5 pb-5 overflow-y-auto page-enter">
      {/* Appearance & Particles */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-white">Cosmic Appearance & Particles</h2>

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

      {/* Java & System */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-bold text-white">Java Runtime & System</h2>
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
          <button
            onClick={async () => {
              setJavaStatus({ found: true, version: 'Downloading Adoptium Java 21...' })
              const res = await window.abyssAPI?.installJava?.(21)
              if (res?.ok) {
                onUpdateSettings({ javaPath: res.path })
                setJavaStatus({ found: true, version: `Installed Java ${res.major}: ${res.path}` })
              } else {
                setJavaStatus({ found: false, error: res?.error || 'Install failed' })
              }
            }}
            className="px-3 py-2 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border border-fuchsia-400/40 text-xs font-bold text-white"
          >
            Install Java 21
          </button>
          <button
            onClick={async () => {
              setJavaStatus({ found: true, version: 'Downloading Adoptium Java 17...' })
              const res = await window.abyssAPI?.installJava?.(17)
              if (res?.ok) {
                onUpdateSettings({ javaPath: res.path })
                setJavaStatus({ found: true, version: `Installed Java ${res.major}: ${res.path}` })
              } else {
                setJavaStatus({ found: false, error: res?.error || 'Install failed' })
              }
            }}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200"
          >
            Install Java 17
          </button>
        </div>
        {javaStatus && (
          <div className={`text-xs flex items-center gap-2 ${javaStatus.found ? 'text-emerald-300' : 'text-rose-300'}`}>
            {javaStatus.found ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span className="break-all">{javaStatus.found ? javaStatus.version : `Java not found (${javaStatus.error})`}</span>
          </div>
        )}
        {systemInfo && (
          <p className="text-[11px] text-slate-400">
            Platform: {systemInfo.platform} ({systemInfo.arch}) • CPUs: {systemInfo.cpus} • RAM: {systemInfo.totalRamMb} MB • Data: <span className="font-mono text-slate-300">{systemInfo.dataRoot}</span>
          </p>
        )}
      </div>

      {/* About & Acknowledgements */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-extrabold text-white">Abyss Launcher PC</h2>
            <p className="text-xs text-cyan-300 font-semibold mt-0.5">Created by Abhay (@Abhayni) • v1.5.0</p>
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
