import { useState } from 'react'
import { Users, MessageSquare, Bell, Shield, Search, Send, LogOut, UserPlus, Check, X, Ban, Cloud } from 'lucide-react'
import { ecoApi } from '../lib/abyssEcosystem'
import AbyssAuthCard from '../components/AbyssAuthCard'

const QUICK_EMOJIS = ['🔥', '💜', '⚡', '👑', '🐉', 'GG', '✨']

export default function FriendsPage({ eco }) {
  const [subTab, setSubTab] = useState('friends')
  const [searchQ, setSearchQ] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [activePeerId, setActivePeerId] = useState(null)
  const [chatText, setChatText] = useState('')
  const [notice, setNotice] = useState(null)
  const [err, setErr] = useState(null)

  const flash = (m) => { setNotice(m); setErr(null); setTimeout(() => setNotice(null), 2600) }
  const fail = (e) => { setErr(e?.message || String(e)) }

  const runSearch = async () => {
    if (searchQ.trim().length < 2) return
    if (eco.user?.mode === 'local') {
      fail(new Error('Friend search requires Cloud Sync (Google Cloud / Supabase) or a Custom Server. Click Sign Out to switch!'))
      return
    }
    try {
      const res = await ecoApi.searchUsers(searchQ.trim())
      setSearchResults(res.results || [])
    } catch (e) { fail(e) }
  }

  const openChatWith = async (peerId) => {
    setActivePeerId(peerId)
    setSubTab('chat')
    await eco.openChat(peerId)
  }

  if (!eco.user) {
    return (
      <div className="flex-1 flex items-center justify-center px-5 pb-5 overflow-y-auto page-enter">
        <AbyssAuthCard eco={eco} onSuccess={(m) => flash(m)} />
      </div>
    )
  }

  const isLocal = eco.user.mode === 'local'

  const totalUnread = eco.friends.reduce((s, f) => s + (f.unreadCount || 0), 0)
  const msgs = activePeerId ? (eco.messagesByPeer[activePeerId] || []) : []

  return (
    <div className="flex-1 flex flex-col gap-3 px-5 pb-5 overflow-hidden page-enter">
      {/* Header Bar */}
      <div className="glass-panel rounded-2xl p-3.5 flex items-center justify-between gap-3 border border-cyan-400/25">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-white">{eco.user.username}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-400/15 border border-cyan-400/40 text-cyan-200">
                {eco.user.abyssId}
              </span>
              <span className={`text-[10px] font-bold ${eco.wsConnected ? 'text-emerald-300' : 'text-slate-400'}`}>
                {eco.wsConnected ? '● Live Sync' : '○ Offline'}
              </span>
            </div>
            <p className="text-[11px] text-amber-300 font-bold">✦ {eco.user.coins ?? 0} ABYSS COINS</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {[
            ['friends', `Friends (${eco.friends.length}${eco.incoming.length ? ` • ${eco.incoming.length} req` : ''})`, Users],
            ['chat', `Chat${totalUnread ? ` (${totalUnread})` : ''}`, MessageSquare],
            ['alerts', `Alerts${eco.unreadNotifs ? ` (${eco.unreadNotifs})` : ''}`, Bell],
            ['privacy', 'Privacy', Shield],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setSubTab(id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                subTab === id ? 'bg-cyan-400/25 border border-cyan-400/50 text-cyan-100' : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {(notice || err) && (
        <div className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${err ? 'bg-rose-500/20 text-rose-200' : 'bg-emerald-500/20 text-emerald-200'}`}>
          {err || notice}
        </div>
      )}

      {isLocal && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-amber-100">
            <Cloud className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              You&apos;re in <strong>Local Mode</strong> ({eco.user.email || eco.user.username}) — Wardrobe & Cosmetics Shop work offline! Switch to <strong>Google Cloud (Supabase)</strong> for live online Friends & Chat.
            </span>
          </div>
          <button
            onClick={() => eco.logout()}
            className="px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-[11px] font-bold text-amber-100 flex items-center gap-1 shrink-0"
          >
            <LogOut className="w-3 h-3" />
            Switch Mode
          </button>
        </div>
      )}

      {/* Friends Subtab */}
      {subTab === 'friends' && (
        <div className="flex-1 grid grid-cols-2 gap-3 overflow-hidden">
          <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3 overflow-y-auto">
            <h3 className="text-sm font-bold text-white">Add Friend (Username or Abyss ID)</h3>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                  placeholder="Search username or ABY-XXXX-XXXX..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button onClick={runSearch} className="cyan-play-btn px-3 py-2 rounded-xl text-xs font-bold">Find</button>
            </div>
            {searchResults.map((u) => (
              <div key={u.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">{u.username}</p>
                  <p className="text-[10px] text-cyan-300">{u.abyssId}</p>
                </div>
                {u.isFriend ? (
                  <span className="text-[10px] text-emerald-300 font-bold">Friends</span>
                ) : u.pendingOut ? (
                  <span className="text-[10px] text-amber-300 font-bold">Pending</span>
                ) : (
                  <button
                    onClick={async () => {
                      try { await ecoApi.sendRequest(u.abyssId); await eco.refresh(); flash(`Request sent to ${u.username}!`) } catch (e) { fail(e) }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-400/20 text-cyan-200 text-[11px] font-bold flex items-center gap-1"
                  >
                    <UserPlus className="w-3 h-3" /> Add
                  </button>
                )}
              </div>
            ))}

            {eco.incoming.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <p className="text-xs font-bold text-fuchsia-300">Incoming Requests ({eco.incoming.length})</p>
                {eco.incoming.map((r) => (
                  <div key={r.id} className="p-2 rounded-xl bg-fuchsia-500/10 border border-fuchsia-400/30 flex items-center justify-between">
                    <span className="text-xs text-white font-semibold">{r.from?.username} <small className="text-cyan-300">{r.from?.abyssId}</small></span>
                    <div className="flex gap-1">
                      <button onClick={async () => { await ecoApi.acceptRequest(r.id); await eco.refresh(); flash('Friend added!') }} className="p-1.5 rounded-lg bg-emerald-500/25 text-emerald-200"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={async () => { await ecoApi.rejectRequest(r.id); await eco.refresh() }} className="p-1.5 rounded-lg bg-rose-500/20 text-rose-200"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {eco.outgoing.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <p className="text-xs font-bold text-slate-400">Sent Requests ({eco.outgoing.length})</p>
                {eco.outgoing.map((r) => (
                  <div key={r.id} className="p-2 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-200">{r.to?.username}</span>
                    <button onClick={async () => { await ecoApi.cancelRequest(r.id); await eco.refresh() }} className="text-[11px] text-rose-300">Cancel</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-4 flex flex-col gap-2 overflow-y-auto">
            <h3 className="text-sm font-bold text-white">Friends List</h3>
            {eco.friends.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">Search a friend by username or Abyss ID to start!</p>
            ) : eco.friends.map((f) => (
              <div key={f.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className={f.inGame ? 'text-cyan-300' : f.online ? 'text-emerald-400' : 'text-slate-500'}>●</span>
                    {f.username}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {f.inGame ? `In Game${f.serverIp ? ` • ${f.serverIp}` : ''}` : f.online ? 'Online' : 'Offline'} • {Object.keys(f.equipped || {}).join(', ') || 'Default'}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button onClick={() => openChatWith(f.id)} className="px-2.5 py-1.5 rounded-lg bg-cyan-400/20 text-cyan-200 text-[11px] font-bold">
                    Chat{f.unreadCount ? ` (${f.unreadCount})` : ''}
                  </button>
                  <button onClick={async () => { await ecoApi.removeFriend(f.id); await eco.refresh() }} className="p-1.5 rounded-lg bg-white/5 text-slate-300 hover:bg-rose-500/20"><X className="w-3.5 h-3.5" /></button>
                  <button onClick={async () => { await ecoApi.blockUser(f.id); await eco.refresh(); flash('Blocked') }} className="p-1.5 rounded-lg bg-white/5 text-rose-300 hover:bg-rose-500/25"><Ban className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chat Subtab */}
      {subTab === 'chat' && (
        <div className="flex-1 grid grid-cols-[220px_1fr] gap-3 overflow-hidden">
          <div className="glass-panel rounded-2xl p-2.5 overflow-y-auto space-y-1.5">
            {eco.friends.map((f) => (
              <button
                key={f.id}
                onClick={() => openChatWith(f.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${
                  activePeerId === f.id ? 'bg-cyan-400/25 text-cyan-100 border border-cyan-400/40' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {f.username} {f.unreadCount ? <span className="text-fuchsia-300">({f.unreadCount})</span> : null}
              </button>
            ))}
          </div>
          <div className="glass-panel rounded-2xl p-4 flex flex-col gap-2 overflow-hidden">
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {!activePeerId ? (
                <p className="text-xs text-slate-400 text-center py-16">Select a friend to start chatting in real time.</p>
              ) : msgs.map((m) => {
                const mine = m.fromId === eco.user.id
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] px-3 py-2 rounded-xl text-xs ${mine ? 'bg-gradient-to-r from-fuchsia-500/40 to-cyan-500/35 text-white' : 'bg-white/10 text-slate-100'}`}>
                      <p>{m.body}</p>
                      <p className="text-[9px] text-slate-300 text-right mt-0.5">{mine ? (m.readAt ? '✓✓' : '✓') : ''}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            {activePeerId && (
              <>
                <div className="flex gap-1.5">
                  {QUICK_EMOJIS.map((em) => (
                    <button key={em} onClick={() => setChatText((v) => v + em)} className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-xs">{em}</button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter' && chatText.trim()) {
                        await eco.sendMessage(activePeerId, chatText.trim())
                        setChatText('')
                      }
                    }}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={async () => {
                      if (!chatText.trim()) return
                      await eco.sendMessage(activePeerId, chatText.trim())
                      setChatText('')
                    }}
                    className="cyan-play-btn px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Alerts Subtab */}
      {subTab === 'alerts' && (
        <div className="flex-1 glass-panel rounded-2xl p-4 overflow-y-auto space-y-2">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white">Notifications</h3>
            <button onClick={async () => { await ecoApi.markNotificationsRead(); await eco.refresh() }} className="text-xs text-cyan-300 font-semibold">Mark all read</button>
          </div>
          {eco.notifications.map((n) => (
            <div key={n.id} className={`p-3 rounded-xl bg-white/5 border border-white/10 ${n.read ? 'opacity-60' : ''}`}>
              <p className="text-xs font-bold text-cyan-300">{n.title}</p>
              <p className="text-[11px] text-slate-300">{n.body}</p>
            </div>
          ))}
        </div>
      )}

      {/* Privacy & Account Subtab */}
      {subTab === 'privacy' && (
        <div className="flex-1 glass-panel rounded-2xl p-5 max-w-lg space-y-3 overflow-y-auto">
          <h3 className="text-sm font-bold text-white">Privacy & Account</h3>
          {[
            ['showOnline', 'Show Online Status'],
            ['showServer', 'Show Server IP When In-Game'],
            ['allowFriendRequests', 'Allow Friend Requests'],
            ['allowDms', 'Allow Direct Messages'],
            ['allowGifts', 'Allow Cosmetic Gifts'],
          ].map(([k, label]) => (
            <label key={k} className="flex items-center justify-between text-xs text-slate-200">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={eco.user.privacy?.[k] ?? true}
                onChange={async (e) => {
                  await ecoApi.updatePrivacy({ [k]: e.target.checked })
                  await eco.refresh()
                  flash('Privacy saved!')
                }}
              />
            </label>
          ))}
          <button onClick={() => eco.logout()} className="mt-4 w-full py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs font-bold text-rose-200 flex items-center justify-center gap-2">
            <LogOut className="w-3.5 h-3.5" /> Sign Out (Data Preserved)
          </button>
        </div>
      )}
    </div>
  )
}
