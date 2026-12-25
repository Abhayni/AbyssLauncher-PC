import { useState } from 'react'
import {
  Minus, Square, X, KeyRound, Eye, EyeOff, ExternalLink, AlertCircle, ShieldCheck,
  Sparkles, Loader2,
} from 'lucide-react'
import { AbyssVortexIcon } from '../components/TitleBar'
import ParticleCanvas from '../components/ParticleCanvas'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'

export default function LoginGatePage({ checking = false, onLoginPortal }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  const api = window.abyssAPI
  const openWebsite = () => {
    if (api?.openExternal) api.openExternal(ABYSS_PORTAL_URL)
    else window.open(ABYSS_PORTAL_URL, '_blank', 'noopener,noreferrer')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!identifier.trim() || !password) return
    setBusy(true)
    setErr(null)
    try {
      await onLoginPortal(identifier.trim(), password)
    } catch (ex) {
      setErr(ex?.message || 'Could not sign in. Check your Abyss ID / Username & Password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="relative h-screen w-screen overflow-hidden flex flex-col text-slate-100 select-none"
      style={{
        backgroundImage: 'url(./assets/abyss_magma.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Warm volcanic obsidian vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(255,90,30,0.12) 0%, rgba(12,6,7,0.58) 65%, rgba(6,3,4,0.88) 100%)',
        }}
      />
      <div className="absolute inset-0 magma-rays opacity-70 pointer-events-none z-0" />
      <ParticleCanvas effect="ABYSS_EMBERS" />

      {/* Native Window Chrome Bar */}
      <header
        onDoubleClick={() => api?.maximize?.()}
        className="drag-region relative z-30 flex items-center justify-between h-9 px-3 bg-[#120d0e]/92 border-b border-white/[0.06] shrink-0"
      >
        <div className="w-24" />
        <div className="flex items-center gap-2 pointer-events-none">
          <AbyssVortexIcon className="w-4 h-4" />
          <span className="text-[12px] font-black tracking-[0.14em] text-white">ABYSS LAUNCHER</span>
        </div>
        <div className="no-drag flex items-center gap-0.5 w-24 justify-end">
          <button onClick={() => api?.minimize?.()} title="Minimize" className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10">
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => api?.maximize?.()} title="Maximize" className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10">
            <Square className="w-3 h-3" />
          </button>
          <button onClick={() => api?.close?.()} title="Close" className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-rose-600/90">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Centered Magma Login Gate */}
      <main className="relative z-20 flex-1 flex items-center justify-center p-5">
        {checking ? (
          <div className="magma-panel rounded-3xl px-10 py-8 border border-orange-500/35 flex flex-col items-center gap-3 text-center">
            <AbyssVortexIcon className="w-12 h-12 animate-pulse" />
            <div className="flex items-center gap-2 text-sm font-black text-white">
              <Loader2 className="w-4 h-4 text-orange-400 animate-spin" />
              Signing in to Abyss...
            </div>
            <p className="text-xs text-slate-400">Syncing your account, friends & cosmetics</p>
          </div>
        ) : (
          <div className="w-full max-w-[820px] grid md:grid-cols-[0.9fr_1.1fr] rounded-3xl overflow-hidden border border-orange-500/40 bg-[#140c0d]/88 backdrop-blur-xl shadow-[0_28px_80px_rgba(0,0,0,0.78),0_0_48px_rgba(255,95,30,0.16)] page-enter">
            {/* Left Showcase Panel */}
            <div className="relative hidden md:flex flex-col items-center justify-center p-7 border-r border-orange-500/20 bg-gradient-to-b from-[#2a120f]/75 via-[#180d0e]/80 to-[#0e0708]/95 overflow-hidden text-center">
              <img
                src="./assets/abyss_flame_mascot.png"
                alt="Abyss Flame Mascot"
                className="w-36 h-auto mascot-float drop-shadow-[0_14px_32px_rgba(255,100,25,0.55)]"
              />
              <h1 className="text-2xl font-black text-white tracking-tight mt-3">ABYSS LAUNCHER</h1>
              <p className="text-xs text-orange-200/85 font-semibold mt-1">Magma Edition v2.3</p>
              <p className="text-[11px] text-slate-400 mt-3 leading-relaxed max-w-[230px]">
                High-FPS Minecraft Java launcher with 28 cosmetics, live Friends, Chat & Modrinth Shaders.
              </p>
              <button
                type="button"
                onClick={openWebsite}
                className="mt-5 px-4 py-2 rounded-xl bg-white/10 hover:bg-orange-500/25 border border-orange-400/35 text-[11px] font-bold text-orange-100 flex items-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                abyss-launcher.cloud.run
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

            {/* Right Clean ID + Password Form */}
            <form onSubmit={handleSubmit} className="p-7 sm:p-8 flex flex-col justify-center gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500/30 to-red-600/30 border border-orange-400/50 flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4 text-orange-300" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white leading-tight">Sign In</h2>
                    <p className="text-[11.5px] text-slate-400">Enter your Abyss ID / Username & Password</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-orange-200/85">
                    Abyss ID or Username
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="ABY-XXXX-XXXX or username"
                    autoFocus
                    autoComplete="username"
                    className="mt-1.5 w-full px-3.5 py-3 rounded-xl bg-black/60 border border-white/15 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400 focus:shadow-[0_0_18px_rgba(255,107,43,0.22)] transition"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-orange-200/85">
                    Launcher Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password set on Website Settings"
                      autoComplete="current-password"
                      className="w-full pl-3.5 pr-10 py-3 rounded-xl bg-black/60 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400 focus:shadow-[0_0_18px_rgba(255,107,43,0.22)] transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      title={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {err && (
                <div className="flex items-start gap-2 text-xs text-rose-200 bg-rose-500/15 border border-rose-400/40 rounded-xl px-3.5 py-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{err}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy || !identifier.trim() || !password}
                className="magma-play-btn w-full h-12 rounded-2xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
              >
                {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing In...</> : 'Sign In & Open Launcher'}
              </button>

              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <button
                  type="button"
                  onClick={openWebsite}
                  className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-orange-500/20 border border-white/12 hover:border-orange-400/45 text-xs font-bold text-orange-200 flex items-center justify-center gap-2 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Create Account / Set Password on Website
                </button>
                <p className="text-[10px] text-slate-400 flex items-start gap-1.5 leading-relaxed">
                  <ShieldCheck className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                  <span>
                    Login with the ID & password from <strong>abyss-launcher.cloud.run → Settings</strong>.
                    Official Mojang online-mode servers still require a licensed Microsoft account.
                  </span>
                </p>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
