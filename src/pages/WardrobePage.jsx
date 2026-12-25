import { useState, useMemo, useEffect } from 'react'
import {
  Upload, Trash2, Check, Sparkles, ShoppingBag, Shirt, Pencil, FolderOpen,
  RotateCcw, Search, Layers, Shield, PawPrint, Smile, UserPlus, LogOut,
} from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import { SkinAvatar, CapeThumb } from '../components/MinecraftThumb'
import AbyssAuthCard from '../components/AbyssAuthCard'
import { CAPE_PRESETS } from '../data/presets'

const TOP_TABS = [
  { id: 'skins', label: 'Skins', icon: Shirt },
  { id: 'capes', label: 'Capes', icon: Shield },
  { id: 'shop', label: 'Shop', icon: ShoppingBag },
  { id: 'looks', label: 'Looks', icon: Layers },
  { id: 'pets', label: 'Pets', icon: PawPrint },
  { id: 'emotes', label: 'Emotes', icon: Smile },
  { id: 'accounts', label: 'Account', icon: UserPlus },
]

function formatShortDate(iso) {
  if (!iso) return ''
  try { return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) } catch { return '' }
}

export default function WardrobePage({
  settings,
  accounts,
  activeAccountId,
  onUpdateSettings,
  onAddAccount,
  onSelectAccount,
  onDeleteAccount,
  eco,
  initialTab = 'skins',
}) {
  const [tab, setTab] = useState(initialTab)
  const [searchQ, setSearchQ] = useState('')
  const [skinsLib, setSkinsLib] = useState([])
  const [capesLib, setCapesLib] = useState([])
  const [renamingKey, setRenamingKey] = useState(null)
  const [renameDraft, setRenameDraft] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [toast, setToast] = useState(null)

  useEffect(() => { if (initialTab) setTab(initialTab) }, [initialTab])
  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2600) }

  const refreshLibrary = async () => {
    if (!window.abyssAPI?.listWardrobeAssets) return
    try {
      const res = await window.abyssAPI.listWardrobeAssets()
      setSkinsLib(res?.skins || [])
      setCapesLib(res?.capes || [])
    } catch {}
  }
  useEffect(() => { refreshLibrary() }, [])

  const handleUploadSkin = async () => {
    if (window.abyssAPI?.uploadWardrobeAsset) {
      const res = await window.abyssAPI.uploadWardrobeAsset('skin')
      if (res?.canceled || !res?.ok) return
      setSkinsLib(res.skins || [])
      if (res.latest) {
        onUpdateSettings({
          customSkinData: res.latest.dataUrl,
          activeSkinId: res.latest.id,
          skinModel: res.latest.model || settings.skinModel || 'auto-detect',
        })
        flash(res.addedCount > 1 ? `Saved ${res.addedCount} skins!` : `Equipped "${res.latest.name}"!`)
      }
      return
    }
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customSkinData: picked.dataUrl })
  }

  const handleUploadCape = async () => {
    if (window.abyssAPI?.uploadWardrobeAsset) {
      const res = await window.abyssAPI.uploadWardrobeAsset('cape')
      if (res?.canceled || !res?.ok) return
      setCapesLib(res.capes || [])
      if (res.latest) {
        onUpdateSettings({ customCapeData: res.latest.dataUrl, activeCapeId: res.latest.id, capePreset: 'custom', showCape: true })
        flash(res.addedCount > 1 ? `Saved ${res.addedCount} capes!` : `Equipped cape "${res.latest.name}"!`)
      }
      return
    }
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customCapeData: picked.dataUrl, capePreset: 'custom', showCape: true })
  }

  const equipSavedSkin = async (item) => {
    onUpdateSettings({ customSkinData: item.dataUrl, activeSkinId: item.id, skinModel: item.model || settings.skinModel || 'auto-detect' })
    const res = await window.abyssAPI?.touchWardrobeAsset?.({ type: 'skin', id: item.id })
    if (res?.skins) setSkinsLib(res.skins)
    flash(`Switched to "${item.name}"`)
  }

  const equipSavedCape = async (item) => {
    onUpdateSettings({ customCapeData: item.dataUrl, activeCapeId: item.id, capePreset: 'custom', showCape: true })
    const res = await window.abyssAPI?.touchWardrobeAsset?.({ type: 'cape', id: item.id })
    if (res?.capes) setCapesLib(res.capes)
    flash(`Equipped cape "${item.name}"`)
  }

  const saveRename = async (type, id) => {
    const clean = renameDraft.trim()
    setRenamingKey(null)
    if (!clean) return
    const res = await window.abyssAPI?.renameWardrobeAsset?.({ type, id, name: clean })
    if (res?.skins) setSkinsLib(res.skins)
    if (res?.capes) setCapesLib(res.capes)
    flash(`Renamed to "${clean}"`)
  }

  const deleteSavedAsset = async (type, item) => {
    const res = await window.abyssAPI?.deleteWardrobeAsset?.({ type, id: item.id })
    if (res?.skins) setSkinsLib(res.skins)
    if (res?.capes) setCapesLib(res.capes)
    if (type === 'skin' && (settings.activeSkinId === item.id || settings.customSkinData === item.dataUrl)) {
      onUpdateSettings({ customSkinData: null, activeSkinId: null })
    }
    if (type === 'cape' && (settings.activeCapeId === item.id || settings.customCapeData === item.dataUrl)) {
      onUpdateSettings({ customCapeData: null, activeCapeId: null, capePreset: 'abyss_void' })
    }
    flash(`Removed "${item.name}"`)
  }

  const skinModel = settings.skinModel || 'auto-detect'
  const filteredCatalog = useMemo(() => {
    const q = searchQ.trim().toLowerCase()
    const base = eco?.catalog || []
    let list = base
    if (tab === 'pets') list = base.filter((i) => i.slot === 'shoulder_pet' || i.slot === 'floating_pet')
    else if (tab === 'emotes') list = base.filter((i) => i.slot === 'emote')
    if (q) list = list.filter((i) => `${i.name} ${i.category}`.toLowerCase().includes(q))
    return list
  }, [eco?.catalog, tab, searchQ])

  const filteredSkins = skinsLib.filter((s) => !searchQ.trim() || s.name.toLowerCase().includes(searchQ.trim().toLowerCase()))
  const filteredCapes = capesLib.filter((c) => !searchQ.trim() || c.name.toLowerCase().includes(searchQ.trim().toLowerCase()))

  return (
    <div className="flex-1 flex flex-col px-5 pb-4 gap-3 overflow-hidden page-enter">
      {/* Top Action Strip (exact match to Image 4 top-right buttons) */}
      <div className="flex flex-wrap items-center justify-end gap-2 shrink-0 pt-1">
        <button
          onClick={() => { onUpdateSettings({ customSkinData: null, activeSkinId: null, showCape: false }); flash('Reset skin & hid cape') }}
          className="magma-pill px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200"
        >
          × Remove all
        </button>
        <button
          onClick={() => window.abyssAPI?.openFolder?.('wardrobe_library')}
          className="magma-pill px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5"
        >
          <FolderOpen className="w-3.5 h-3.5 text-orange-300" /> Library
        </button>
        <button
          onClick={tab === 'capes' ? handleUploadCape : handleUploadSkin}
          className="magma-play-btn px-4 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" /> {tab === 'capes' ? 'Upload cape' : 'Upload skin'}
        </button>
      </div>

      {/* Main Split: Left 3D Lava Showcase + Right Icon-Tab Grid (exact match to Image 4) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 min-h-0 overflow-hidden">
        {/* Left: Fiery 3D Showcase Stage */}
        <div className="relative overflow-hidden rounded-3xl border border-orange-500/35 bg-[#120909] flex flex-col items-center justify-end p-4 shadow-[0_18px_46px_rgba(0,0,0,0.65)]">
          <div className="absolute inset-0 bg-cover bg-center opacity-55" style={{ backgroundImage: 'url(./assets/abyss_magma.jpg)' }} />
          <div className="absolute inset-0 magma-rays opacity-85" />
          <div className="relative z-10 flex flex-col items-center">
            <Skin3DShowcase
              skinData={settings.customSkinData}
              skinModel={skinModel}
              capePreset={settings.capePreset}
              customCapeData={settings.customCapeData}
              showCape={settings.showCape}
              characterAnim={settings.characterAnim}
              capeAnim={settings.capeAnim}
              width={300}
              height={390}
              zoom={0.88}
            />
          </div>
          {/* Animation Mini Toggles */}
          <div className="relative z-20 flex gap-1.5 w-full mt-1">
            {[
              ['showCape', 'Cape'],
              ['characterAnim', 'Idle Anim'],
              ['capeAnim', 'Cape Sway'],
            ].map(([k, label]) => (
              <button
                key={k}
                onClick={() => onUpdateSettings({ [k]: !settings[k] })}
                className={`flex-1 py-1.5 rounded-xl text-[10px] font-extrabold border transition ${
                  settings[k] ? 'bg-orange-500/25 border-orange-400 text-orange-100' : 'bg-black/50 border-white/10 text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Icon Tabs + Search + Cards Grid */}
        <div className="flex flex-col gap-3 min-w-0 overflow-hidden">
          {/* Square Icon Tabs (exact match to Image 4) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
            {TOP_TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`min-w-[68px] h-[62px] rounded-2xl border flex flex-col items-center justify-center gap-1 transition shrink-0 ${
                    active
                      ? 'bg-gradient-to-b from-orange-500/25 to-red-900/25 border-orange-400 text-white shadow-[0_0_20px_rgba(249,115,22,0.3)]'
                      : 'bg-[#1a1314]/90 border-white/10 text-slate-400 hover:text-white hover:border-orange-500/35'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'text-orange-400' : ''}`} />
                  <span className="text-[10.5px] font-bold">{label}</span>
                </button>
              )
            })}
          </div>

          {/* Search Row */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search skins, capes or cosmetics..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#181213]/90 border border-white/12 text-xs text-white focus:outline-none focus:border-orange-400"
              />
            </div>
            {tab === 'skins' && (
              <div className="flex gap-1 p-1 rounded-xl bg-[#181213]/90 border border-white/12">
                {[['auto-detect', 'Auto'], ['default', 'Steve'], ['slim', 'Alex']].map(([m, label]) => (
                  <button
                    key={m}
                    onClick={() => onUpdateSettings({ skinModel: m })}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold ${skinModel === m ? 'bg-orange-500/25 text-orange-100 border border-orange-400/50' : 'text-slate-400'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {toast && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-xs font-bold text-emerald-200 shrink-0">
              {toast}
            </div>
          )}

          {/* Grid Panel */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            {/* SKINS TAB (full persistent upload history!) */}
            {(tab === 'skins' || tab === 'looks') && (
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-white">Mine — Saved Skins ({skinsLib.length})</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {/* Default Abyss Skin */}
                  <div
                    onClick={() => { onUpdateSettings({ customSkinData: null, activeSkinId: null }); flash('Equipped Default Abyss') }}
                    className={`rounded-2xl p-3 cursor-pointer flex flex-col items-center gap-2 text-center ${
                      !settings.customSkinData ? 'magma-card-active' : 'magma-card'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-xl bg-black/45 border border-white/10 flex items-center justify-center">
                      <RotateCcw className="w-6 h-6 text-orange-300" />
                    </div>
                    <p className="text-xs font-bold text-white truncate w-full">Default Abyss</p>
                    {!settings.customSkinData && <span className="text-[9px] font-black px-2 py-0.5 rounded bg-orange-500/25 text-orange-200">Equipped</span>}
                  </div>

                  {/* Every Previously Uploaded Skin */}
                  {filteredSkins.map((item) => {
                    const active = settings.activeSkinId === item.id || (settings.customSkinData && settings.customSkinData === item.dataUrl)
                    const isRenaming = renamingKey === `skin:${item.id}`
                    return (
                      <div key={item.id} className={`rounded-2xl p-3 flex flex-col items-center gap-2 text-center ${active ? 'magma-card-active' : 'magma-card'}`}>
                        <SkinAvatar dataUrl={item.dataUrl} size={64} className="rounded-xl border border-orange-500/25 cursor-pointer" />
                        {isRenaming ? (
                          <input
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => saveRename('skin', item.id)}
                            onKeyDown={(e) => e.key === 'Enter' && saveRename('skin', item.id)}
                            autoFocus
                            className="w-full px-1.5 py-0.5 rounded bg-black/60 border border-orange-400 text-[11px] text-white text-center"
                          />
                        ) : (
                          <p className="text-xs font-bold text-white truncate w-full" title={item.name}>{item.name}</p>
                        )}
                        <p className="text-[9.5px] text-slate-400 -mt-1">{formatShortDate(item.lastUsedAt || item.createdAt)}</p>
                        <div className="flex gap-1 w-full">
                          <button onClick={() => equipSavedSkin(item)} className={`flex-1 py-1 rounded-lg text-[10px] font-extrabold ${active ? 'bg-orange-500/25 text-orange-200' : 'magma-play-btn'}`}>
                            {active ? 'Equipped' : 'Equip'}
                          </button>
                          <button onClick={() => { setRenamingKey(`skin:${item.id}`); setRenameDraft(item.name) }} className="p-1 rounded-lg bg-white/10 text-slate-300"><Pencil className="w-3 h-3" /></button>
                          <button onClick={() => deleteSavedAsset('skin', item)} className="p-1 rounded-lg bg-rose-500/15 text-rose-300"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    )
                  })}

                  {/* Upload Skin Glow Card (exact match to Image 4!) */}
                  <button
                    onClick={handleUploadSkin}
                    className="rounded-2xl p-3 border-2 border-dashed border-orange-500/35 hover:border-orange-400 bg-[#1a1111]/70 flex flex-col items-center justify-center gap-2 min-h-[156px] transition group"
                  >
                    <div className="w-12 h-12 rounded-xl border border-orange-500/40 bg-orange-500/10 flex items-center justify-center group-hover:scale-105 transition">
                      <Upload className="w-5 h-5 text-orange-400" />
                    </div>
                    <p className="text-xs font-extrabold text-white">Upload skin</p>
                    <span className="text-[10px] text-slate-400">PNG (saved forever)</span>
                  </button>
                </div>
              </div>
            )}

            {/* CAPES TAB (uploaded history + built-in presets) */}
            {(tab === 'capes' || tab === 'looks') && (
              <div className="space-y-3">
                <p className="text-xs font-extrabold text-white">Capes — Uploaded History ({capesLib.length}) & Built-In</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {filteredCapes.map((item) => {
                    const active = settings.showCape && (settings.activeCapeId === item.id || (settings.customCapeData && settings.customCapeData === item.dataUrl))
                    return (
                      <div key={item.id} className={`rounded-2xl p-3 flex flex-col items-center gap-2 text-center ${active ? 'magma-card-active' : 'magma-card'}`}>
                        <CapeThumb url={item.dataUrl} width={38} height={60} />
                        <p className="text-xs font-bold text-white truncate w-full">{item.name}</p>
                        <div className="flex gap-1 w-full">
                          <button onClick={() => equipSavedCape(item)} className={`flex-1 py-1 rounded-lg text-[10px] font-extrabold ${active ? 'bg-orange-500/25 text-orange-200' : 'magma-play-btn'}`}>
                            {active ? 'Equipped' : 'Equip'}
                          </button>
                          <button onClick={() => deleteSavedAsset('cape', item)} className="p-1 rounded-lg bg-rose-500/15 text-rose-300"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    )
                  })}
                  {CAPE_PRESETS.map((cape) => {
                    const active = settings.capePreset === cape.id && !settings.customCapeData
                    return (
                      <button
                        key={cape.id}
                        onClick={() => onUpdateSettings({ capePreset: cape.id, customCapeData: null, activeCapeId: null, showCape: cape.id !== 'none' })}
                        className={`rounded-2xl p-3 flex flex-col items-center gap-2 text-center ${active ? 'magma-card-active' : 'magma-card'}`}
                      >
                        <CapeThumb url={cape.url} width={38} height={60} fallbackColor={cape.url ? cape.color : '#1e1b1b'} />
                        <p className="text-xs font-bold text-white truncate w-full">{cape.label}</p>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded ${active ? 'bg-orange-500/25 text-orange-200' : 'bg-white/5 text-slate-400'}`}>
                          {active ? 'Equipped' : 'Preset'}
                        </span>
                      </button>
                    )
                  })}
                  <button
                    onClick={handleUploadCape}
                    className="rounded-2xl p-3 border-2 border-dashed border-orange-500/35 hover:border-orange-400 bg-[#1a1111]/70 flex flex-col items-center justify-center gap-2 min-h-[140px]"
                  >
                    <Upload className="w-5 h-5 text-orange-400" />
                    <p className="text-xs font-extrabold text-white">Upload cape</p>
                  </button>
                </div>
              </div>
            )}

            {/* SHOP / PETS / EMOTES TAB */}
            {(tab === 'shop' || tab === 'pets' || tab === 'emotes') && (!eco?.user ? (
              <div className="flex justify-center py-2"><AbyssAuthCard eco={eco} compact onSuccess={flash} /></div>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredCatalog.map((item) => {
                  const owned = (eco.user.ownedCosmetics || []).includes(item.id)
                  const equipped = eco.user.equipped?.[item.slot] === item.id
                  return (
                    <div key={item.id} className={`rounded-2xl p-3.5 flex flex-col gap-2 ${equipped ? 'magma-card-active' : 'magma-card'}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase text-orange-300">{item.rarity}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${item.inGameSupported ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-300'}`}>
                          {item.inGameSupported ? 'IN-GAME' : 'PREVIEW'}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: `linear-gradient(90deg, ${(item.colors || ['#f97316', '#ef4444']).join(', ')})` }} />
                      <p className="text-xs font-extrabold text-white">{item.name}</p>
                      <p className="text-[10px] text-slate-400 line-clamp-2">{item.description}</p>
                      <div className="mt-auto pt-1">
                        {owned ? (
                          <button onClick={() => eco.equipCosmetic(item.slot, equipped ? null : item.id)} className={`w-full py-1.5 rounded-xl text-[11px] font-extrabold ${equipped ? 'bg-white/10 text-orange-200' : 'magma-play-btn'}`}>
                            {equipped ? 'Unequip' : 'Equip'}
                          </button>
                        ) : (
                          <button onClick={() => eco.buyCosmetic(item.id).then(() => flash(`Unlocked ${item.name}!`)).catch((e) => flash(e.message))} className="w-full py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[11px] font-extrabold hover:bg-amber-500/35">
                            Buy ✦ {item.priceCoins}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}

            {/* ACCOUNTS TAB */}
            {tab === 'accounts' && (
              <div className="space-y-4">
                {eco?.user ? (
                  <div className="magma-card rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-black text-white">{eco.user.username} <span className="text-[10px] font-mono text-orange-300 ml-1">{eco.user.abyssId}</span></p>
                      <p className="text-xs text-slate-400">✦ {eco.user.coins ?? 0} ABYSS COINS • Mode: {(eco.user.mode || 'local').toUpperCase()}</p>
                    </div>
                    <button onClick={() => eco.logout()} className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-bold flex items-center gap-1">
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-center"><AbyssAuthCard eco={eco} compact onSuccess={flash} /></div>
                )}

                <div className="magma-card rounded-2xl p-4 space-y-3">
                  <h3 className="text-sm font-extrabold text-white">Minecraft Offline Accounts</h3>
                  <div className="flex gap-2">
                    <input value={newUsername} onChange={(e) => setNewUsername(e.target.value)} placeholder="Add username..." className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white" />
                    <button
                      onClick={async () => {
                        const clean = newUsername.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16)
                        if (!clean) return
                        await onAddAccount(clean); setNewUsername(''); flash(`Added ${clean}`)
                      }}
                      className="magma-play-btn px-4 rounded-xl text-xs font-extrabold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {accounts.map((acc) => (
                      <div key={acc.id} onClick={() => onSelectAccount(acc.id)} className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between ${acc.id === activeAccountId ? 'bg-orange-500/15 border-orange-400/60' : 'bg-white/5 border-white/10'}`}>
                        <span className="text-xs font-bold text-white">{acc.username} <small className="text-slate-400 font-normal">({acc.type})</small></span>
                        <div className="flex items-center gap-2">
                          {acc.id === activeAccountId && <Check className="w-4 h-4 text-orange-300" />}
                          {accounts.length > 1 && <button onClick={(e) => { e.stopPropagation(); onDeleteAccount(acc.id) }} className="text-rose-300"><Trash2 className="w-3.5 h-3.5" /></button>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
