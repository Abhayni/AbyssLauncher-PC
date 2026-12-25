import { useState, useMemo } from 'react'
import { Upload, UserPlus, Trash2, Check, Sparkles, ShoppingBag, Users, LogOut, ShieldCheck } from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import AbyssAuthCard from '../components/AbyssAuthCard'
import { CAPE_PRESETS } from '../data/presets'

const SHOP_CATS = [
  { id: 'all', label: 'All' },
  { id: 'cape', label: 'Capes' },
  { id: 'wings', label: 'Wings' },
  { id: 'head', label: 'Hats/Masks' },
  { id: 'pet', label: 'Pets' },
  { id: 'aura', label: 'Auras/Trails' },
  { id: 'emote', label: 'Emotes' },
]

export default function WardrobePage({
  settings,
  accounts,
  activeAccountId,
  onUpdateSettings,
  onAddAccount,
  onSelectAccount,
  onDeleteAccount,
  eco,
}) {
  const [rightTab, setRightTab] = useState('capes') // 'capes' | 'shop' | 'accounts'
  const [shopCat, setShopCat] = useState('all')
  const [newUsername, setNewUsername] = useState('')
  const [toast, setToast] = useState(null)

  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2600) }

  const handleUploadSkin = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) {
      onUpdateSettings({ customSkinData: picked.dataUrl })
      flash('Custom skin applied!')
    }
  }

  const handleUploadCape = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) {
      onUpdateSettings({ customCapeData: picked.dataUrl, capePreset: 'custom', showCape: true })
      flash('Custom cape equipped!')
    }
  }

  const submitAccount = async () => {
    const clean = newUsername.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16)
    if (!clean) return
    await onAddAccount(clean)
    setNewUsername('')
    flash(`Added offline account ${clean}`)
  }

  const filteredCatalog = useMemo(() => {
    const list = eco?.catalog || []
    if (shopCat === 'all') return list
    if (shopCat === 'wings') return list.filter((i) => i.slot === 'wings')
    if (shopCat === 'head') return list.filter((i) => i.slot === 'head' || i.slot === 'face')
    if (shopCat === 'pet') return list.filter((i) => i.slot === 'shoulder_pet' || i.slot === 'floating_pet')
    if (shopCat === 'aura') return list.filter((i) => ['aura', 'particles', 'trail', 'name_tag'].includes(i.slot))
    return list.filter((i) => i.slot === shopCat || i.category === shopCat)
  }, [eco?.catalog, shopCat])

  return (
    <div className="flex-1 flex gap-4 px-5 pb-5 overflow-hidden page-enter">
      {/* Left: Large Live 3D Character & Cape Viewer */}
      <div className="w-[340px] glass-panel rounded-2xl p-4 flex flex-col items-center justify-between shrink-0 border border-white/10">
        <div className="w-full flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-white">3D Wardrobe Studio</h2>
            <p className="text-[10px] text-slate-400">Drag 360° • Live Cape & Skin</p>
          </div>
          {eco?.user && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-black text-amber-300">
              ✦ {eco.user.coins ?? 0}
            </span>
          )}
        </div>

        <Skin3DShowcase
          skinData={settings.customSkinData}
          capePreset={settings.capePreset}
          customCapeData={settings.customCapeData}
          showCape={settings.showCape}
          characterAnim={settings.characterAnim}
          capeAnim={settings.capeAnim}
          width={295}
          height={370}
          zoom={0.86}
        />

        <div className="w-full grid grid-cols-2 gap-2">
          <button
            onClick={handleUploadSkin}
            className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-300" />
            Skin PNG
          </button>
          <button
            onClick={handleUploadCape}
            className="py-2 rounded-xl bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-400/40 text-xs font-bold text-cyan-100 flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-300" />
            Cape PNG
          </button>
        </div>
      </div>

      {/* Right: Clean Tabbed Panel */}
      <div className="flex-1 flex flex-col gap-3 min-w-0 overflow-hidden">
        {/* Sub-tab bar */}
        <div className="glass-panel rounded-2xl p-2 flex items-center justify-between gap-2 border border-white/10 shrink-0">
          <div className="flex gap-1.5">
            {[
              ['capes', 'Capes & Anim', Sparkles],
              ['shop', `Cosmetics Shop (${eco?.catalog?.length || 0})`, ShoppingBag],
              ['accounts', 'Accounts & Gmail', Users],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setRightTab(id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  rightTab === id
                    ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-100'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {eco?.user && (
            <div className="flex items-center gap-2 pr-2">
              <span className="text-[11px] font-bold text-white truncate max-w-[140px]">{eco.user.username}</span>
              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                eco.user.mode === 'supabase' ? 'bg-emerald-500/20 text-emerald-300' :
                eco.user.mode === 'backend' ? 'bg-cyan-400/20 text-cyan-200' :
                'bg-amber-500/20 text-amber-200'
              }`}>
                {eco.user.mode === 'supabase' ? 'CLOUD' : eco.user.mode === 'backend' ? 'LIVE' : 'LOCAL'}
              </span>
            </div>
          )}
        </div>

        {toast && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-xs font-semibold text-emerald-200 shrink-0">
            {toast}
          </div>
        )}

        {/* TAB 1: Capes & Animations */}
        {rightTab === 'capes' && (
          <div className="flex-1 glass-panel rounded-2xl p-4 overflow-y-auto space-y-4 border border-white/10">
            <div>
              <h3 className="text-sm font-extrabold text-white">Abyss Capes Studio</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Syncs locally to your Abyss Wardrobe Mod instances (official Mojang servers show Mojang-verified capes to other players).
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {CAPE_PRESETS.map((cape) => {
                const selected = settings.capePreset === cape.id && !settings.customCapeData
                return (
                  <button
                    key={cape.id}
                    onClick={() => onUpdateSettings({ capePreset: cape.id, customCapeData: null, showCape: cape.id !== 'none' })}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition ${
                      selected
                        ? 'bg-cyan-400/20 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.16)]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div
                      className="w-8 h-12 rounded-md border border-white/20 shrink-0"
                      style={{
                        background: cape.url ? `linear-gradient(160deg, ${cape.color}, #0f172a)` : 'rgba(100,116,139,0.2)',
                      }}
                    />
                    <div className="text-left min-w-0">
                      <p className={`text-xs font-bold truncate ${selected ? 'text-cyan-200' : 'text-white'}`}>{cape.label}</p>
                      <p className="text-[10px] text-slate-400">{selected ? 'Equipped ✓' : 'Equip'}</p>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              {[
                { key: 'showCape', label: 'Show Cape' },
                { key: 'characterAnim', label: 'Character Anim' },
                { key: 'capeAnim', label: 'Cape Anim' },
              ].map(({ key, label }) => {
                const on = settings[key]
                return (
                  <button
                    key={key}
                    onClick={() => onUpdateSettings({ [key]: !on })}
                    className={`px-3 py-3 rounded-xl border flex items-center justify-between text-xs font-bold transition ${
                      on ? 'bg-cyan-400/15 border-cyan-400/60 text-cyan-100' : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`w-8 h-[18px] rounded-full p-0.5 flex items-center transition ${on ? 'bg-cyan-400 justify-end' : 'bg-slate-700 justify-start'}`}>
                      <span className="w-3.5 h-3.5 rounded-full bg-[#06111e]" />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Cosmetics Shop (Works immediately offline OR with Gmail Cloud!) */}
        {rightTab === 'shop' && (
          <div className="flex-1 glass-panel rounded-2xl p-4 overflow-y-auto space-y-3 border border-fuchsia-400/25">
            {!eco?.user ? (
              <div className="flex items-center justify-center py-2">
                <AbyssAuthCard eco={eco} compact onSuccess={(m) => flash(m)} />
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {SHOP_CATS.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setShopCat(c.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                          shopCat === c.id
                            ? 'bg-fuchsia-500/25 border border-fuchsia-400/50 text-fuchsia-100'
                            : 'bg-white/5 border border-transparent text-slate-400 hover:text-white'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => eco.refresh()}
                    className="px-3 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-cyan-200 hover:bg-white/15"
                  >
                    Sync
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {filteredCatalog.map((item) => {
                    const owned = (eco.user.ownedCosmetics || []).includes(item.id)
                    const equipped = eco.user.equipped?.[item.slot] === item.id
                    const fav = (eco.user.favorites || []).includes(item.id)
                    return (
                      <div key={item.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1.5 hover:border-fuchsia-400/35 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-black uppercase text-fuchsia-300">{item.rarity} • {item.category.replace('_', ' ')}</span>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${item.inGameSupported ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600/35 text-slate-300'}`}>
                              {item.inGameSupported ? 'IN-GAME' : 'PREVIEW'}
                            </span>
                            <button
                              onClick={() => eco.toggleFavorite(item.id)}
                              className={`text-xs ${fav ? 'text-amber-300' : 'text-slate-500'}`}
                            >
                              {fav ? '★' : '☆'}
                            </button>
                          </div>
                        </div>
                        <div className="h-1.5 rounded-full" style={{ background: `linear-gradient(90deg, ${(item.colors || ['#a855f7', '#00e5ff']).join(', ')})` }} />
                        <p className="text-xs font-bold text-white">{item.name}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{item.description}</p>
                        <div className="flex gap-1.5 mt-1">
                          {owned ? (
                            <button
                              onClick={() => { eco.equipCosmetic(item.slot, equipped ? null : item.id); flash(equipped ? `Unequipped ${item.name}` : `Equipped ${item.name}!`) }}
                              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold ${equipped ? 'bg-white/10 text-slate-200' : 'cyan-play-btn'}`}
                            >
                              {equipped ? 'Unequip' : 'Equip'}
                            </button>
                          ) : (
                            <button
                              onClick={async () => {
                                try {
                                  await eco.buyCosmetic(item.id)
                                  flash(`Unlocked ${item.name}!`)
                                } catch (e) {
                                  flash(e?.message || 'Not enough coins')
                                }
                              }}
                              className="flex-1 py-1.5 rounded-lg bg-fuchsia-500/30 border border-fuchsia-400/50 text-[11px] font-bold text-white hover:bg-fuchsia-500/45"
                            >
                              Buy ✦ {item.priceCoins}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: Abyss Account (Gmail/Cloud/Local) + Minecraft Offline Accounts */}
        {rightTab === 'accounts' && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {eco?.user ? (
              <div className="glass-panel rounded-2xl p-4 border border-cyan-400/30 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{eco.user.username}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/15 text-cyan-200">{eco.user.abyssId}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {eco.user.email || 'No Gmail attached'} • ✦ {eco.user.coins ?? 0} ABYSS COINS • Mode: <span className="uppercase font-bold text-cyan-300">{eco.user.mode || 'local'}</span>
                  </p>
                </div>
                <button
                  onClick={() => eco.logout()}
                  className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex justify-center">
                <AbyssAuthCard eco={eco} compact onSuccess={(m) => flash(m)} />
              </div>
            )}

            <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-3">
              <div>
                <h3 className="text-sm font-extrabold text-white">Minecraft Game Accounts (Offline / Local)</h3>
                <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  For official servers (Hypixel etc.), Minecraft requires Microsoft auth; Gmail cannot join online-mode Mojang servers.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitAccount()}
                  placeholder="Add Minecraft username (e.g. Abhay)..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950/70 border border-white/15 text-xs text-white"
                />
                <button onClick={submitAccount} className="cyan-play-btn px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {accounts.map((acc) => {
                  const active = acc.id === activeAccountId
                  return (
                    <div
                      key={acc.id}
                      onClick={() => onSelectAccount(acc.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition ${
                        active ? 'bg-cyan-400/15 border-cyan-400/60' : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/15 flex items-center justify-center text-xs font-bold text-cyan-200">
                          {acc.username.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{acc.username}</p>
                          <p className="text-[10px] text-slate-400 capitalize">{acc.type} • {acc.uuid?.slice(0, 8)}…</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {active && <Check className="w-4 h-4 text-cyan-300" />}
                        {accounts.length > 1 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); onDeleteAccount(acc.id) }}
                            className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
