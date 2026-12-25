import { useState } from 'react'
import {
  KeyRound, Sparkles, Server, ShieldCheck, ExternalLink, CheckCircle2,
  AlertCircle, Globe, Eye, EyeOff, User,
} from 'lucide-react'
import { getEcoUrl, setEcoUrl } from '../lib/abyssEcosystem'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'

export default function AbyssAuthCard({ eco, onSuccess, compact = false }) {
  const [tab, setTab] = useState('portal') // 'portal' | 'local' | 'server'
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [backendUrl, setBackendUrl] = useState(getEcoUrl())
  const [authMode, setAuthMode] = useState('login')

  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const [msg, setMsg] = useState(null)

  const openWebsite = () => {
    if (window.abyssAPI?.openExternal) window.abyssAPI.openExternal(ABYSS_PORTAL_URL)
    else window.open(ABYSS_PORTAL_URL, '_blank', 'noopener,noreferrer')
  }

  const run = async (fn) => {
    setBusy(true)
    setErr(null)
    setMsg(null)
    try {
      await fn()
    } catch (e) {
      setErr(e?.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`magma-panel rounded-3xl ${compact ? 'p-4' : 'p-6'} w-full max-w-md border border-orange-500/40 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)]`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500/30 to-red-600/30 border border-orange-400/45 flex items-center justify-center">
            <KeyRound className="w-4 h-4 text-orange-300" />
          </div>
          <div>
            <h2 className="text-base font-black text-white">Sign In — Abyss Account</h2>
            <p className="text-[11px] text-slate-400">Live ID/Pass Sync • Capes • Friends • Coins</p>
          </div>
        </div>
        <button
          onClick={openWebsite}
          className="px-2.5 py-1.5 rounded-lg bg-orange-500/15 hover:bg-orange-500/30 border border-orange-400/35 text-[10px] font-extrabold text-orange-200 flex items-center gap-1 shrink-0"
        >
          Website <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10">
        {[
          { id: 'portal', label: 'ID + Password', icon: Globe },
          { id: 'local', label: 'Local Profile', icon: User },
          { id: 'server', label: 'Custom Host', icon: Server },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setErr(null); setMsg(null) }}
            className={`py-2 px-1.5 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 transition ${
              tab === id
                ? 'bg-orange-500/25 border border-orange-400/60 text-orange-100'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Live Abyss Website ID + Password Login */}
      {tab === 'portal' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(async () => {
              const prof = await eco.loginPortal(identifier.trim(), password)
              onSuccess?.(`Welcome ${prof.username}! (${prof.abyssId}) Live sync active.`)
            })
          }}
          className="space-y-3"
        >
          <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-[11px] text-orange-100/90 leading-relaxed">
            Set your password on <strong>abyss-launcher.cloud.run</strong> → <strong>Settings → Launcher Login ID & Password</strong>, then sign in here for live friends, chat, coins & cosmetics!
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-300">Abyss ID or Username</label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. ABY-XXXX-XXXX or AbhayOG"
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-black/55 border border-white/15 text-xs text-white focus:outline-none focus:border-orange-400"
              autoFocus
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-300">Launcher Password</label>
            <div className="relative mt-1">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password set in Website Settings"
                className="w-full pl-3 pr-9 py-2.5 rounded-xl bg-black/55 border border-white/15 text-xs text-white focus:outline-none focus:border-orange-400"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || !identifier.trim() || !password}
            className="magma-play-btn w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
          >
            {busy ? 'Signing In...' : 'Sign In with Abyss ID'}
          </button>
          <button
            type="button"
            onClick={openWebsite}
            className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-bold text-orange-200 flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" /> Create Account / Reset Password on Website
          </button>
        </form>
      )}

      {/* TAB 2: Instant Offline Local Profile */}
      {tab === 'local' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
            Offline preview profile on this PC only — unlocks local 1,000 coins & wardrobe. Use <strong>ID + Password</strong> for live friends & sync!
          </p>
          <div>
            <label className="text-[11px] font-bold text-slate-300">Display Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Abhay"
              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-xs text-white focus:outline-none focus:border-orange-400"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-300">Gmail (optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-xs text-white focus:outline-none focus:border-orange-400"
            />
          </div>
          <button
            disabled={busy || (!username.trim() && !email.trim())}
            onClick={() => run(async () => {
              await eco.signInLocal({ username: username || email.split('@')[0], email })
              onSuccess?.('Local profile ready! (+1,000 coins preview)')
            })}
            className="magma-play-btn w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
          >
            Continue Offline
          </button>
        </div>
      )}

      {/* TAB 3: Optional Self-Hosted AbyssBackend */}
      {tab === 'server' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-slate-400">
            Advanced: connect to a self-hosted <span className="text-orange-300 font-semibold">AbyssBackend</span> server.
          </p>
          <input
            type="text"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            onBlur={() => setEcoUrl(backendUrl)}
            placeholder="https://your-abyss-backend.example.com"
            className="w-full px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-xs text-white font-mono"
          />
          <input
            type="text"
            placeholder="Username or Abyss ID (ABY-...)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-xs text-white"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/55 border border-white/15 text-xs text-white"
          />
          <button
            disabled={busy}
            onClick={() => run(async () => {
              setEcoUrl(backendUrl)
              if (authMode === 'login') await eco.login(username, password)
              else await eco.register(username, password)
              onSuccess?.('Connected to AbyssBackend!')
            })}
            className="magma-play-btn w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
          >
            {authMode === 'login' ? 'Connect & Sign In' : 'Register on Server'}
          </button>
          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            className="w-full py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-slate-300"
          >
            {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign In'}
          </button>
        </div>
      )}

      {err && (
        <div className="flex items-start gap-2 text-[11px] text-rose-300 bg-rose-500/15 border border-rose-400/35 rounded-xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span className="break-words">{err}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-start gap-2 text-[11px] text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 rounded-xl px-3 py-2">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      )}

      <div className="flex items-start gap-2 pt-2 border-t border-white/10 text-[10px] text-slate-400 leading-relaxed">
        <ShieldCheck className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
        <span>
          <strong>Note:</strong> Abyss Account powers live Wardrobe, Capes, Coins & Friends. Official Mojang online-mode servers still require a licensed Microsoft Account.
        </span>
      </div>
    </div>
  )
}
