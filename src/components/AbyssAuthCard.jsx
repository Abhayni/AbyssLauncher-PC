import { useState } from 'react'
import { Mail, Sparkles, Cloud, Server, ShieldCheck, ExternalLink, CheckCircle2, AlertCircle, Globe } from 'lucide-react'
import { getEcoUrl, setEcoUrl } from '../lib/abyssEcosystem'
import { ABYSS_PORTAL_URL, fetchPortalPlayer } from '../lib/localAbyssCatalog'
import { getSupabaseConfig, saveSupabaseConfig, isSupabaseConfigured, abyssSupabase } from '../lib/abyssSupabase'

export default function AbyssAuthCard({ eco, onSuccess, compact = false }) {
  const [tab, setTab] = useState('local') // 'local' | 'cloud' | 'server'
  const [portalRef, setPortalRef] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [backendUrl, setBackendUrl] = useState(getEcoUrl())

  const sbCfg = getSupabaseConfig()
  const [sbUrl, setSbUrl] = useState(sbCfg.url || '')
  const [sbKey, setSbKey] = useState(sbCfg.publishableKey || '')
  const [showSbSetup, setShowSbSetup] = useState(!isSupabaseConfigured())
  const [oauthUrlPaste, setOauthUrlPaste] = useState('')
  const [awaitingOauth, setAwaitingOauth] = useState(false)

  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const [msg, setMsg] = useState(null)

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
    <div className={`glass-panel rounded-2xl ${compact ? 'p-4' : 'p-6'} w-full max-w-md border border-cyan-400/35 space-y-4`}>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400/30 to-fuchsia-500/30 border border-cyan-400/40 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-cyan-200" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Sign In — Abyss Account</h2>
            <p className="text-[11px] text-slate-400">Cosmetics, Capes, Wardrobe, Coins & Social</p>
          </div>
        </div>
      </div>

      {/* Live Abyss Accounts Portal Banner */}
      <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-500/15 to-fuchsia-500/15 border border-cyan-400/35 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-cyan-200 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" /> Official Abyss Accounts Website
          </span>
          <button
            onClick={() => {
              if (window.abyssAPI?.openExternal) window.abyssAPI.openExternal(ABYSS_PORTAL_URL)
              else window.open(ABYSS_PORTAL_URL, '_blank', 'noopener,noreferrer')
            }}
            className="px-2.5 py-1 rounded-lg bg-cyan-400/25 hover:bg-cyan-400/40 text-[10px] font-extrabold text-cyan-100 flex items-center gap-1"
          >
            Open Website <ExternalLink className="w-3 h-3" />
          </button>
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={portalRef}
            onChange={(e) => setPortalRef(e.target.value)}
            placeholder="Link Portal Username or ABY-XXXX-XXXX"
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/15 text-[11px] text-white"
          />
          <button
            disabled={busy || !portalRef.trim()}
            onClick={() => run(async () => {
              const data = await fetchPortalPlayer(portalRef)
              const p = data.player
              await eco.signInLocal({ username: p.username, email: '', abyssId: p.abyssId, equipped: p.equipped })
              setMsg(`Linked ${p.username} (${p.abyssId}) from Abyss Portal! Status: ${p.status}. Full chat/purchases stay on the Portal website.`)
              onSuccess?.(`Linked ${p.username} (${p.abyssId})!`)
            })}
            className="px-3 py-1.5 rounded-lg cyan-play-btn text-[11px] font-extrabold disabled:opacity-50"
          >
            Link ID
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/35 border border-white/10">
        {[
          { id: 'local', label: 'Instant Gmail', icon: Mail },
          { id: 'cloud', label: 'Google Cloud', icon: Cloud },
          { id: 'server', label: 'Custom Host', icon: Server },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setErr(null); setMsg(null) }}
            className={`py-2 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${
              tab === id
                ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-100'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Instant Local Abyss Profile (Gmail + Username — works immediately with ZERO server!) */}
      {tab === 'local' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-emerald-300/90 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-3 py-2">
            Works <strong>immediately</strong> on this PC — unlocks <strong>1000 ABYSS COINS</strong>, Wardrobe & Cosmetics Shop right away! (Local mode until Cloud Sync is connected.)
          </p>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Your Gmail (optional, saved on profile)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="abhay@gmail.com"
              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Display Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  run(async () => {
                    await eco.signInLocal({ username: username || email.split('@')[0], email })
                    onSuccess?.('Signed in! (+1000 ABYSS COINS unlocked)')
                  })
                }
              }}
              placeholder="e.g. Abhayop0012"
              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            disabled={busy || (!username.trim() && !email.trim())}
            onClick={() => run(async () => {
              await eco.signInLocal({ username: username || email.split('@')[0], email })
              onSuccess?.('Signed in! (+1000 ABYSS COINS unlocked)')
            })}
            className="cyan-play-btn w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
          >
            Continue to Wardrobe & Cosmetics
          </button>
        </div>
      )}

      {/* TAB 2: Real Gmail / Google OAuth via Supabase */}
      {tab === 'cloud' && (
        <div className="space-y-2.5">
          {showSbSetup && (
            <div className="p-3 rounded-xl bg-white/5 border border-fuchsia-400/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-fuchsia-200">Supabase Project Keys (Client-Safe)</span>
                {isSupabaseConfigured() && (
                  <button onClick={() => setShowSbSetup(false)} className="text-[10px] text-slate-400 hover:text-white">Hide</button>
                )}
              </div>
              <input
                type="text"
                value={sbUrl}
                onChange={(e) => setSbUrl(e.target.value)}
                placeholder="https://YOUR-PROJECT.supabase.co"
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/15 text-[11px] text-white font-mono"
              />
              <input
                type="text"
                value={sbKey}
                onChange={(e) => setSbKey(e.target.value)}
                placeholder="sb_publishable_... (NEVER secret key!)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/45 border border-white/15 text-[11px] text-white font-mono"
              />
              <button
                onClick={() => {
                  saveSupabaseConfig(sbUrl, sbKey)
                  setShowSbSetup(false)
                  setMsg('Supabase connected! You can sign in with Gmail or Google now.')
                }}
                className="w-full py-1.5 rounded-lg bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border border-fuchsia-400/40 text-[11px] font-bold text-fuchsia-100"
              >
                Save Cloud Config
              </button>
            </div>
          )}

          {!showSbSetup && (
            <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-emerald-200">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Supabase ready</span>
              <button onClick={() => setShowSbSetup(true)} className="text-[10px] underline">Edit keys</button>
            </div>
          )}

          <button
            disabled={busy || !isSupabaseConfigured()}
            onClick={() => run(async () => {
              await abyssSupabase.signInWithGoogle()
              setAwaitingOauth(true)
              setMsg('Browser opened for Google sign-in. After login, paste the redirected URL below.')
            })}
            className="w-full py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-45"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Continue with Google (Gmail)
          </button>

          {awaitingOauth && (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={oauthUrlPaste}
                onChange={(e) => setOauthUrlPaste(e.target.value)}
                placeholder="Paste redirected URL (?code=... or #access_token=...)"
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/45 border border-cyan-400/40 text-[11px] text-white"
              />
              <button
                onClick={() => run(async () => {
                  await abyssSupabase.completeOAuthFromUrl(oauthUrlPaste)
                  await eco.signInSupabaseSession()
                  onSuccess?.('Signed in with Google!')
                })}
                className="px-3 py-1.5 rounded-lg cyan-play-btn text-[11px] font-bold"
              >
                Finish
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span className="flex-1 h-px bg-white/10" /> OR GMAIL + PASSWORD <span className="flex-1 h-px bg-white/10" />
          </div>

          <input
            type="email"
            placeholder="Gmail address (you@gmail.com)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          {authMode === 'register' && (
            <input
              type="text"
              placeholder="Username (e.g. Abhay)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          )}
          <input
            type="password"
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <button
            disabled={busy || !isSupabaseConfigured()}
            onClick={() => run(async () => {
              if (authMode === 'login') await eco.signInSupabaseEmail(email, password)
              else await eco.signUpSupabaseEmail(email, password, username || email.split('@')[0])
              onSuccess?.(authMode === 'login' ? 'Signed in with Gmail!' : 'Cloud account created! Check Gmail if confirmation is enabled.')
            })}
            className="cyan-play-btn w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-45"
          >
            {authMode === 'login' ? 'Sign In with Gmail' : 'Register with Gmail'}
          </button>
          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            className="w-full py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-slate-300"
          >
            {authMode === 'login' ? 'New here? Create Cloud Account' : 'Already registered? Sign In'}
          </button>
        </div>
      )}

      {/* TAB 3: Optional Self-Hosted AbyssBackend Server */}
      {tab === 'server' && (
        <div className="space-y-2.5">
          <p className="text-[11px] text-slate-400">
            Advanced: only use this if you are running your own <span className="text-cyan-300 font-semibold">AbyssBackend</span> server.
          </p>
          <input
            type="text"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            onBlur={() => setEcoUrl(backendUrl)}
            placeholder="https://your-abyss-backend.example.com"
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white font-mono"
          />
          <input
            type="text"
            placeholder="Username or Abyss ID (ABY-...)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
          />
          <button
            disabled={busy}
            onClick={() => run(async () => {
              setEcoUrl(backendUrl)
              if (authMode === 'login') await eco.login(username, password)
              else await eco.register(username, password)
              onSuccess?.('Connected to AbyssBackend!')
            })}
            className="cyan-play-btn w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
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
        <div className="flex items-start gap-2 text-[11px] text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span className="break-words">{err}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-start gap-2 text-[11px] text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 rounded-xl px-3 py-2">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      )}

      <div className="flex items-start gap-2 pt-2 border-t border-white/10 text-[10px] text-slate-400 leading-relaxed">
        <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          <strong>Note:</strong> Gmail / Abyss Account powers Wardrobe, Capes & Friends. Official Minecraft servers (like Hypixel) still require a licensed Microsoft Account.
        </span>
      </div>
    </div>
  )
}
