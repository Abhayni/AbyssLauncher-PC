import { useState } from 'react'
import {
  Minus, Square, X, Eye, EyeOff, ExternalLink, AlertCircle,
  Loader2, Github, Globe, ShieldCheck,
} from 'lucide-react'
import { AbyssVortexIcon } from '../components/TitleBar'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'

export default function LoginGatePage({ checking = false, onLoginPortal }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  const api = window.abyssAPI
  const openUrl = (url) => {
    if (api?.openExternal) api.openExternal(url)
    else window.open(url, '_blank', 'noopener,noreferrer')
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
    <div className="relative h-screen w-screen overflow-hidden flex flex-col bg-[#060305] text-[#D2D2D2] select-none">
      {/* Minimal frameless window chrome bar */}
      <header
        onDoubleClick={() => api?.maximize?.()}
        className="drag-region relative z-30 flex items-center justify-between h-9 px-3.5 bg-[#060305] border-b border-white/[0.06] shrink-0"
      >
        <div className="flex items-center gap-2 pointer-events-none text-[11px] font-semibold text-[#7E7980]">
          <AbyssVortexIcon className="w-3.5 h-3.5" />
          <span className="text-white font-bold">Abyss Client</span>
          <span className="h-3 w-px bg-white/10" />
          <span>Build 3.0.0</span>
        </div>
        <div className="no-drag flex items-center gap-1">
          <button
            onClick={() => api?.minimize?.()}
            title="Minimize"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#9A959B] hover:text-white hover:bg-white/[0.08]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => api?.maximize?.()}
            title="Maximize"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#9A959B] hover:text-white hover:bg-white/[0.08]"
          >
            <Square className="w-3 h-3" />
          </button>
          <button
            onClick={() => api?.close?.()}
            title="Close"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#9A959B] hover:text-white hover:bg-[#E03E3E]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Exact 50/50 Split Noctra Login Layout */}
      <main className="flex-1 grid md:grid-cols-2 min-h-0">
        {/* Left Half — Solid Beyond Black (#060305) */}
        <section className="relative flex flex-col items-center justify-between px-8 py-10 bg-[#060305] overflow-y-auto">
          <div className="h-2" />

          {checking ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <AbyssVortexIcon className="w-12 h-12 animate-pulse" />
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Loader2 className="w-4 h-4 text-[#A051A2] animate-spin" />
                Restoring Abyss session...
              </div>
              <p className="text-xs text-[#7E7980]">Syncing profile, friends & locker cosmetics</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="w-full max-w-[330px] flex flex-col items-center page-enter">
              {/* Brand Mark & Wordmark */}
              <div className="flex flex-col items-center mb-7">
                <AbyssVortexIcon className="w-11 h-11 mb-3" />
                <h1 className="text-[28px] font-light tracking-tight text-[#E8E5E9]">
                  Abyss <span className="font-extrabold text-white">Client</span>
                </h1>
                <p className="text-[12px] text-[#7E7980] mt-1">
                  One account across Website, Launcher & In-Game
                </p>
              </div>

              {/* Clean ID + Password Inputs */}
              <div className="w-full space-y-2.5">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Abyss ID (ABY-XXXX-XXXX) or username"
                  autoFocus
                  autoComplete="username"
                  className="w-full h-11 px-3.5 rounded-[10px] bg-[#0F0A0E] border border-white/[0.09] text-[13px] text-white placeholder:text-[#666068] focus:outline-none focus:border-[#A051A2] focus:shadow-[0_0_16px_rgba(160,81,162,0.22)] transition"
                />
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Launcher password"
                    autoComplete="current-password"
                    className="w-full h-11 pl-3.5 pr-10 rounded-[10px] bg-[#0F0A0E] border border-white/[0.09] text-[13px] text-white placeholder:text-[#666068] focus:outline-none focus:border-[#A051A2] focus:shadow-[0_0_16px_rgba(160,81,162,0.22)] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    title={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E7980] hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {err && (
                <div className="w-full mt-3 flex items-start gap-2 text-[11.5px] text-rose-200 bg-[#E03E3E]/15 border border-[#E03E3E]/40 rounded-[10px] px-3 py-2.5">
                  <AlertCircle className="w-4 h-4 text-[#E03E3E] shrink-0 mt-0.5" />
                  <span>{err}</span>
                </div>
              )}

              {/* Signature Noctra White Primary Pill CTA */}
              <button
                type="submit"
                disabled={busy || !identifier.trim() || !password}
                className="mt-4 w-full h-11 rounded-[10px] bg-[#ECEAEC] hover:bg-white text-[#0B070A] text-[13px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_24px_rgba(255,255,255,0.10)] transition disabled:opacity-70"
              >
                {busy ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                ) : (
                  <>
                    Log in with <span className="font-black text-[#A051A2]">Abyss</span>
                  </>
                )}
              </button>

              {/* Secondary Noctra Dark Outlined Buttons */}
              <div className="w-full grid grid-cols-2 gap-2.5 mt-2.5">
                <button
                  type="button"
                  onClick={() => openUrl('https://github.com/Abhayni/AbyssLauncher-PC')}
                  className="h-10 rounded-[10px] bg-[#0D090C] hover:bg-[#161015] border border-white/[0.09] hover:border-[#A051A2]/50 text-[12px] font-semibold text-[#D2D2D2] flex items-center justify-center gap-1.5 transition"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </button>
                <button
                  type="button"
                  onClick={() => openUrl(ABYSS_PORTAL_URL)}
                  className="h-10 rounded-[10px] bg-[#0D090C] hover:bg-[#161015] border border-white/[0.09] hover:border-[#A051A2]/50 text-[12px] font-semibold text-[#D2D2D2] flex items-center justify-center gap-1.5 transition"
                >
                  <Globe className="w-3.5 h-3.5 text-[#D78AD9]" />
                  Website
                </button>
              </div>

              <p className="mt-5 text-[10.5px] text-[#6F6971] text-center flex items-start justify-center gap-1.5 leading-relaxed max-w-[300px]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#A051A2] shrink-0 mt-0.5" />
                <span>
                  Create your account or reset password at <strong className="text-[#B8B2BA]">abhayni.github.io/abyss-accounts</strong>. Session auto-syncs into Minecraft on launch.
                </span>
              </p>
            </form>
          )}

          {/* Footer Links */}
          <div className="flex items-center gap-3 text-[11px] text-[#5F5961]">
            <button onClick={() => openUrl(ABYSS_PORTAL_URL)} className="hover:text-[#D2D2D2] transition">Portal</button>
            <span>•</span>
            <button onClick={() => openUrl('https://github.com/Abhayni/AbyssLauncher-PC/releases')} className="hover:text-[#D2D2D2] transition">Releases</button>
            <span>•</span>
            <button onClick={() => openUrl('https://github.com/Abhayni/AbyssEssentials')} className="hover:text-[#D2D2D2] transition">100% Free</button>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </div>
        </section>

        {/* Right Half — Atmospheric Purple-Lit Obsidian Voxel Showcase */}
        <section
          className="relative hidden md:flex items-center justify-center overflow-hidden border-l border-white/[0.06]"
          style={{
            backgroundImage: 'url(./assets/abyss_space.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Deep purple-obsidian lantern atmospheric grading */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 28% 58%, rgba(188, 72, 198, 0.55) 0%, rgba(120, 42, 130, 0.25) 28%, transparent 55%),' +
                'radial-gradient(circle at 76% 42%, rgba(160, 81, 162, 0.48) 0%, transparent 48%),' +
                'linear-gradient(135deg, rgba(6, 3, 5, 0.78) 0%, rgba(28, 10, 32, 0.58) 50%, rgba(6, 3, 5, 0.86) 100%)',
            }}
          />

          {/* Floating Minimal Glowing Geometric Emblem Cube */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-32 h-32 rounded-3xl bg-[#0B060B]/70 border border-[#D78AD9]/40 backdrop-blur-md flex items-center justify-center shadow-[0_0_90px_rgba(160,81,162,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] mascot-float">
              <AbyssVortexIcon className="w-16 h-16 drop-shadow-[0_0_24px_rgba(255,255,255,0.55)]" />
            </div>
            {/* Decorative lantern glow orbs */}
            <div className="mt-8 flex items-center gap-6">
              <span className="w-3 h-4 rounded-sm bg-[#E88AEB] shadow-[0_0_28px_8px_rgba(196,82,202,0.65)]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E6CBE8]/80">
                Obsidian • Fast • Free
              </span>
              <span className="w-3 h-4 rounded-sm bg-[#E88AEB] shadow-[0_0_28px_8px_rgba(196,82,202,0.65)]" />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
