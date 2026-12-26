import { useState } from 'react'
import {
  Users, Mail, Gift, Trophy, Search, Send, LogOut, UserPlus, Check, X, Ban,
  Link2, Server, MessageSquare, Eye, ExternalLink,
} from 'lucide-react'
import { ecoApi } from '../lib/abyssEcosystem'
import { ABYSS_PORTAL_URL } from '../lib/localAbyssCatalog'
import AbyssAuthCard from '../components/AbyssAuthCard'

const QUICK_EMOJIS = ['🔥', '💜', '⚡', '👑', '🐉', 'GG', '✨']

export default function FriendsPage({ eco }) {
  const [subTab, setSubTab] = useState('friends') // friends | requests | invite | messages
  const [searchQ, setSearchQ] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [activePeerId, setActivePeerId] = useState(null)
  const [chatText, setChatText] = useState('')
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [notice, setNotice] = useState(null)
  const [err, setErr] = useState(null)

  const flash = (m) => { setNotice(m); setErr(null); setTimeout(() => setNotice(null), 2800) }
  const fail = (e) => { setErr(e?.message || String(e)) }

  const openPortal = () => {
    if (window.abyssAPI?.openExternal) window.abyssAPI.openExternal(ABYSS_PORTAL_URL)
    else window.open(ABYSS_PORTAL_URL, '_blank', 'noopener,noreferrer')
  }

  const runSearch = async () => {
    if (searchQ.trim().length < 2) return
    if (!eco.user) { setShowAuthModal(true); return }
    if (eco.user.mode === 'local') {
      fail(new Error('Live friend search works when signed in with Abyss ID + Password!'))
      return
    }
    try {
      const res = await eco.searchUsers(searchQ.trim())
      setSearchResults(res.results || [])
    } catch (e) { fail(e) }
  }

  const openChatWith = async (peerId) => {
    setActivePeerId(peerId)
    setSubTab('messages')
    await eco.openChat(peerId)
  }

  const displayName = eco.user?.username || 'Player'
  const totalUnread = eco.friends.reduce((s, f) => s + (f.unreadCount || 0), 0)
  const msgs = activePeerId ? (eco.messagesByPeer[activePeerId] || []) : []

  return (
    <div className="flex-1 flex flex-col px-5 pb-5 gap-4 overflow-hidden page-enter">
      {/* Header Title + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h1 className="text-2xl font-black text-white tracking-tight">Friends</h1>
        <div className="relative w-full max-w-[260px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runSearch()}
            placeholder="Friend's nickname"
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-white focus:outline-none focus:border-orange-400"
          />
        </div>
      </div>

      {/* Sub-Tabs Row (exact match to Image 3) */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          {[
            ['friends', 'Friends', Users],
            ['requests', `Requests${eco.incoming.length ? ` (${eco.incoming.length})` : ''}`, Mail],
            ['invite', 'Invite', Gift],
            ['top', 'Top', Trophy],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setSubTab(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
                subTab === id
                  ? 'bg-orange-500/20 border-orange-400 text-orange-100 shadow-[0_0_16px_rgba(249,115,22,0.22)]'
                  : 'magma-pill text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-orange-400" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="magma-pill px-3 py-2 rounded-xl text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> {eco.wsConnected ? 'Online' : 'Local'}
          </span>
          <button
            onClick={() => setSubTab('messages')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
              subTab === 'messages' ? 'bg-orange-500/20 border-orange-400 text-orange-100' : 'magma-pill text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-orange-400" />
            Messages{totalUnread ? ` (${totalUnread})` : ''}
          </button>
          {eco.user && (
            <button onClick={() => eco.logout()} title="Switch Account / Sign Out" className="magma-pill p-2 rounded-xl text-slate-300 hover:text-rose-300">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Play With Friends Hero Banner (exact match to Image 3) */}
      <div className="relative overflow-hidden rounded-2xl border border-orange-500/35 bg-gradient-to-r from-[#2c1512] via-[#1c1010] to-[#3a160c] px-5 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="space-y-2">
          <h2 className="text-base font-black text-white">Play with friends</h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => (eco.user ? runSearch() : setShowAuthModal(true))}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white"
            >
              + Nickname
            </button>
            <button
              onClick={() => { navigator.clipboard?.writeText(eco.user?.abyssId || ABYSS_PORTAL_URL).catch(() => {}); flash('Copied Abyss ID / Link!') }}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white flex items-center gap-1"
            >
              <Link2 className="w-3 h-3" /> Link
            </button>
            <button
              onClick={openPortal}
              className="magma-play-btn px-4 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5"
            >
              <Server className="w-3.5 h-3.5" /> Open Abyss Accounts Portal
            </button>
          </div>
        </div>
        {eco.user && (
          <div className="text-right">
            <p className="text-xs font-extrabold text-white">{eco.user.username}</p>
            <p className="text-[11px] font-mono text-orange-300">{eco.user.abyssId}</p>
          </div>
        )}
      </div>

      {(notice || err) && (
        <div className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 ${err ? 'bg-rose-500/20 text-rose-200 border border-rose-400/35' : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'}`}>
          {err || notice}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        {subTab === 'friends' && (eco.friends.length === 0 ? (
          /* Signature Pixel Flame Mascot Centerpiece (exact match to Image 3!) */
          <div className="flex-1 flex flex-col items-center justify-center py-2">
            <img
              src="./assets/abyss_flame_mascot.png"
              alt="Abyss Flame Mascot"
              className="w-32 h-auto mascot-float drop-shadow-[0_12px_28px_rgba(255,95,20,0.45)]"
            />
            <div className="mt-2 magma-card rounded-2xl px-8 py-5 border border-orange-500/50 text-center space-y-3 shadow-[0_0_32px_rgba(255,80,25,0.2)]">
              <h3 className="text-base font-black text-white">Invite a friend?</h3>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => (eco.user ? runSearch() : setShowAuthModal(true))}
                  className="magma-play-btn px-5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" /> Find by nick
                </button>
                {!eco.user && (
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="magma-pill px-4 py-2 rounded-xl text-xs font-bold text-orange-200"
                  >
                    Sign In
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Others can find you by the nickname <span className="text-white font-bold">{displayName}</span>
                {eco.user?.abyssId ? ` (${eco.user.abyssId})` : ''}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...eco.friends].sort((a, b) => (b.inGame ? 2 : b.online ? 1 : 0) - (a.inGame ? 2 : a.online ? 1 : 0)).map((f) => (
              <div key={f.id} className="magma-card rounded-2xl p-4 flex items-center justify-between gap-2">
                <span className={`friend-avatar ${f.inGame ? 'is-game' : f.online ? 'is-online' : ''}`} aria-hidden="true">
                  {(f.username || '?').charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-white flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${f.inGame ? 'bg-cyan-400' : f.online ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    <span className="truncate">{f.username}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {f.inGame ? `In Game${f.serverIp ? ` • ${f.serverIp}` : ''}` : f.online ? 'Online' : 'Offline'}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button onClick={() => openChatWith(f.id)} className="magma-play-btn px-3 py-1.5 rounded-lg text-[11px] font-bold">
                    Chat{f.unreadCount ? ` (${f.unreadCount})` : ''}
                  </button>
                  <button onClick={() => eco.removeFriend(f.id).then(() => eco.refresh()).catch(fail)} className="p-1.5 rounded-lg bg-white/5 text-slate-300 hover:bg-rose-500/25"><X className="w-3.5 h-3.5" /></button>
                  {eco.user?.mode !== 'portal' && (
                    <button onClick={() => ecoApi.blockUser(f.id).then(() => eco.refresh())} className="p-1.5 rounded-lg bg-white/5 text-rose-300 hover:bg-rose-500/25"><Ban className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}

        {subTab === 'requests' && (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="magma-card rounded-2xl p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-orange-300">Incoming Requests ({eco.incoming.length})</h3>
              {eco.incoming.length === 0 ? <p className="text-xs text-slate-500 py-6 text-center">No incoming requests.</p> : eco.incoming.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{r.fromUsername || r.from?.username} <small className="text-orange-300">{r.fromAbyssId || r.from?.abyssId}</small></span>
                  <div className="flex gap-1.5">
                    <button onClick={() => eco.acceptRequest(r.id).then(() => flash('Friend added!')).catch(fail)} className="p-1.5 rounded-lg bg-emerald-500/25 text-emerald-200"><Check className="w-3.5 h-3.5" /></button>
                    <button onClick={() => eco.rejectRequest(r.id).catch(fail)} className="p-1.5 rounded-lg bg-rose-500/20 text-rose-200"><X className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="magma-card rounded-2xl p-4 space-y-2.5">
              <h3 className="text-sm font-extrabold text-slate-300">Search Results ({searchResults.length})</h3>
              {searchResults.length === 0 ? <p className="text-xs text-slate-500 py-6 text-center">Use &quot;Friend&apos;s nickname&quot; search above.</p> : searchResults.map((u) => (
                <div key={u.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">{u.username}</p>
                    <p className="text-[10px] text-orange-300">{u.abyssId}</p>
                  </div>
                  <button onClick={() => eco.sendRequest(u.abyssId).then(() => flash(`Request sent to ${u.username}!`)).catch(fail)} className="magma-play-btn px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1">
                    <UserPlus className="w-3 h-3" /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(subTab === 'invite' || subTab === 'top') && (
          <div className="magma-panel rounded-3xl p-8 text-center max-w-md mx-auto space-y-3 my-auto border border-orange-500/30">
            <img src="./assets/abyss_flame_mascot.png" alt="" className="w-20 h-auto mx-auto mascot-float" />
            <h3 className="text-lg font-black text-white">{subTab === 'invite' ? 'Share Your Abyss ID' : 'Abyss Live Portal'}</h3>
            <p className="text-xs text-slate-400">
              {subTab === 'invite'
                ? 'Open the live Abyss Accounts Website to claim your unique username, invite friends, and track online status!'
                : 'See live Online / In-Game / Offline friends and shop 16 cosmetics on the official portal.'}
            </p>
            <button onClick={openPortal} className="magma-play-btn px-5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" /> Open Abyss Portal
            </button>
          </div>
        )}

        {subTab === 'messages' && (
          <div className="flex-1 grid grid-cols-[200px_1fr] gap-3 min-h-[260px]">
            <div className="magma-card rounded-2xl p-2.5 space-y-1.5 overflow-y-auto">
              {eco.friends.length === 0 ? <p className="text-xs text-slate-500 p-3 text-center">No chats yet.</p> : eco.friends.map((f) => (
                <button
                  key={f.id}
                  onClick={() => openChatWith(f.id)}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-bold flex items-center justify-between ${activePeerId === f.id ? 'bg-orange-500/20 border border-orange-400/50 text-white' : 'text-slate-300 hover:bg-white/5'}`}
                >
                  <span className="truncate">{f.username}</span>
                  {f.unreadCount > 0 && <span className="px-1.5 py-0.5 rounded-full bg-orange-500 text-[9px] text-white">{f.unreadCount}</span>}
                </button>
              ))}
            </div>
            <div className="magma-card rounded-2xl p-4 flex flex-col">
              {!activePeerId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-xs text-slate-400 gap-2">
                  <span>Select a friend or open the live Portal for real-time chat.</span>
                  <button onClick={openPortal} className="magma-play-btn px-4 py-1.5 rounded-xl text-[11px] font-bold">Open Live Chat on Portal</button>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto space-y-2 pb-2">
                    {msgs.map((m) => (
                      <div key={m.id} className={`flex ${m.fromId === eco.user?.id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-3 py-1.5 rounded-xl text-xs max-w-[75%] ${m.fromId === eco.user?.id ? 'bg-orange-500/30 border border-orange-400/40 text-white' : 'bg-white/10 text-slate-100'}`}>
                          {m.body}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-1 pb-1.5">
                    {QUICK_EMOJIS.map((em) => (
                      <button key={em} onClick={() => setChatText((t) => `${t}${t ? ' ' : ''}${em}`)} className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-xs">{em}</button>
                    ))}
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault()
                      if (!chatText.trim()) return
                      const t = chatText.trim(); setChatText('')
                      await eco.sendMessage(activePeerId, t)
                    }}
                    className="flex gap-2"
                  >
                    <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Type message..." className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white" />
                    <button type="submit" className="magma-play-btn px-4 rounded-xl"><Send className="w-4 h-4" /></button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sign In / Link Portal Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={() => setShowAuthModal(false)}>
          <div onClick={(e) => e.stopPropagation()} className="relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute -top-2 -right-2 z-10 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
            <AbyssAuthCard eco={eco} onSuccess={(m) => { flash(m); setShowAuthModal(false) }} />
          </div>
        </div>
      )}
    </div>
  )
}
