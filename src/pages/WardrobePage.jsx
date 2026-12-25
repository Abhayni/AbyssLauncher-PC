import { useState, useMemo, useEffect } from 'react'
import {
  Upload, UserPlus, Trash2, Check, Sparkles, ShoppingBag, Users, LogOut,
  ShieldCheck, Shirt, Pencil, FolderOpen, RotateCcw, Clock,
} from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import { SkinAvatar, CapeThumb } from '../components/MinecraftThumb'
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

function formatShortDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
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
}) {
  const [rightTab, setRightTab] = useState('skins') // 'skins' | 'capes' | 'shop' | 'accounts'
  const [shopCat, setShopCat] = useState('all')
  const [newUsername, setNewUsername] = useState('')
  const [toast, setToast] = useState(null)

  const [skinsLib, setSkinsLib] = useState([])
  const [capesLib, setCapesLib] = useState([])
  const [renamingKey, setRenamingKey] = useState(null) // `${type}:${id}`
  const [renameDraft, setRenameDraft] = useState('')

  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2800) }

  const refreshLibrary = async () => {
    if (!window.abyssAPI?.listWardrobeAssets) return
    try {
      const res = await window.abyssAPI.listWardrobeAssets()
      setSkinsLib(res?.skins || [])
      setCapesLib(res?.capes || [])
    } catch {}
  }

  useEffect(() => {
    refreshLibrary()
  }, [])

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
        flash(res.addedCount > 1 ? `Added ${res.addedCount} skins to your library!` : `Equipped "${res.latest.name}" & saved to library!`)
      }
      return
    }
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) {
      onUpdateSettings({ customSkinData: picked.dataUrl })
      flash('Custom skin applied!')
    }
  }

  const handleUploadCape = async () => {
    if (window.abyssAPI?.uploadWardrobeAsset) {
      const res = await window.abyssAPI.uploadWardrobeAsset('cape')
      if (res?.canceled || !res?.ok) return
      setCapesLib(res.capes || [])
      if (res.latest) {
        onUpdateSettings({
          customCapeData: res.latest.dataUrl,
          activeCapeId: res.latest.id,
          capePreset: 'custom',
          showCape: true,
        })
        flash(res.addedCount > 1 ? `Added ${res.addedCount} capes to your library!` : `Equipped "${res.latest.name}" & saved to library!`)
      }
      return
    }
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) {
      onUpdateSettings({ customCapeData: picked.dataUrl, capePreset: 'custom', showCape: true })
      flash('Custom cape equipped!')
    }
  }

  const equipSavedSkin = async (item) => {
    onUpdateSettings({
      customSkinData: item.dataUrl,
      activeSkinId: item.id,
      skinModel: item.model || settings.skinModel || 'auto-detect',
    })
    if (window.abyssAPI?.touchWardrobeAsset) {
      const res = await window.abyssAPI.touchWardrobeAsset({ type: 'skin', id: item.id })
      if (res?.skins) setSkinsLib(res.skins)
    }
    flash(`Switched to "${item.name}"`)
  }

  const equipSavedCape = async (item) => {
    onUpdateSettings({
      customCapeData: item.dataUrl,
      activeCapeId: item.id,
      capePreset: 'custom',
      showCape: true,
    })
    if (window.abyssAPI?.touchWardrobeAsset) {
      const res = await window.abyssAPI.touchWardrobeAsset({ type: 'cape', id: item.id })
      if (res?.capes) setCapesLib(res.capes)
    }
    flash(`Equipped cape "${item.name}"`)
  }

  const saveRename = async (type, id) => {
    const clean = renameDraft.trim()
    setRenamingKey(null)
    if (!clean || !window.abyssAPI?.renameWardrobeAsset) return
    const res = await window.abyssAPI.renameWardrobeAsset({ type, id, name: clean })
    if (res?.skins) setSkinsLib(res.skins)
    if (res?.capes) setCapesLib(res.capes)
    flash(`Renamed to "${clean}"`)
  }

  const deleteSavedAsset = async (type, item) => {
    if (!window.abyssAPI?.deleteWardrobeAsset) return
    const res = await window.abyssAPI.deleteWardrobeAsset({ type, id: item.id })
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

  const handleModelChange = async (model) => {
    onUpdateSettings({ skinModel: model })
    if (settings.activeSkinId && window.abyssAPI?.setSkinAssetModel) {
      const res = await window.abyssAPI.setSkinAssetModel({ id: settings.activeSkinId, model })
      if (res?.skins) setSkinsLib(res.skins)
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

  const skinModel = settings.skinModel || 'auto-detect'

  return (
    <div className="flex-1 flex gap-4 px-5 pb-5 overflow-hidden page-enter">
      {/* Left: Live 3D Character, Quick Uploads & Recent History Strip */}
      <div className="w-[330px] glass-panel rounded-2xl p-4 flex flex-col items-center justify-between gap-2 shrink-0 border border-white/10">
        <div className="w-full flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-white">3D Wardrobe Studio</h2>
            <p className="text-[10px] text-slate-400">Drag 360° • All uploads saved</p>
          </div>
          {eco?.user && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-black text-amber-300">
              ✦ {eco.user.coins ?? 0}
            </span>
          )}
        </div>

        <Skin3DShowcase
          skinData={settings.customSkinData}
          skinModel={skinModel}
          capePreset={settings.capePreset}
          customCapeData={settings.customCapeData}
          showCape={settings.showCape}
          characterAnim={settings.characterAnim}
          capeAnim={settings.capeAnim}
          width={285}
          height={320}
          zoom={0.85}
        />

        <div className="w-full space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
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

          {/* Quick Previous Skin/Cape Switcher */}
          {(skinsLib.length > 0 || capesLib.length > 0) && (
            <div className="p-2 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" /> Quick Recent Switch
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {skinsLib.slice(0, 4).map((s) => {
                  const active = settings.activeSkinId === s.id || settings.customSkinData === s.dataUrl
                  return (
                    <button
                      key={s.id}
                      onClick={() => equipSavedSkin(s)}
                      title={`Skin: ${s.name}`}
                      className={`p-1 rounded-lg border shrink-0 transition ${active ? 'border-cyan-400 bg-cyan-400/20' : 'border-white/10 bg-white/5 hover:border-white/30'}`}
                    >
                      <SkinAvatar dataUrl={s.dataUrl} size={28} className="rounded" />
                    </button>
                  )
                })}
                {capesLib.slice(0, 3).map((c) => {
                  const active = settings.showCape && (settings.activeCapeId === c.id || settings.customCapeData === c.dataUrl)
                  return (
                    <button
                      key={c.id}
                      onClick={() => equipSavedCape(c)}
                      title={`Cape: ${c.name}`}
                      className={`p-1 rounded-lg border shrink-0 transition ${active ? 'border-fuchsia-400 bg-fuchsia-400/20' : 'border-white/10 bg-white/5 hover:border-white/30'}`}
                    >
                      <CapeThumb url={c.dataUrl} width={18} height={28} className="rounded-sm" />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Clean 4-Tab Studio */}
      <div className="flex-1 flex flex-col gap-3 min-w-0 overflow-hidden">
        {/* Sub-tab bar */}
        <div className="glass-panel rounded-2xl p-2 flex items-center justify-between gap-2 border border-white/10 shrink-0 overflow-x-auto">
          <div className="flex gap-1.5">
            {[
              ['skins', `My Skins (${skinsLib.length})`, Shirt],
              ['capes', `Capes (${capesLib.length})`, Sparkles],
              ['shop', `Shop (${eco?.catalog?.length || 0})`, ShoppingBag],
              ['accounts', 'Accounts', Users],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setRightTab(id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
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
            <div className="hidden xl:flex items-center gap-2 pr-2 shrink-0">
              <span className="text-[11px] font-bold text-white truncate max-w-[120px]">{eco.user.username}</span>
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

        {/* TAB 1: My Skins Library (keeps ALL previously uploaded skins!) */}
        {rightTab === 'skins' && (
          <div className="flex-1 glass-panel rounded-2xl p-4 overflow-y-auto space-y-4 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white">Saved Skins Library</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Every skin PNG you upload is saved permanently on disk — switch back to any previous skin anytime!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.abyssAPI?.openFolder?.('wardrobe_library/skins')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-slate-200 flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Folder
                </button>
                <button
                  onClick={handleUploadSkin}
                  className="cyan-play-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Skin(s)
                </button>
              </div>
            </div>

            {/* Arm Model Selector */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-xs font-semibold text-slate-200">Skin Arm Model</span>
              <div className="flex gap-1.5">
                {[
                  ['auto-detect', 'Auto Detect'],
                  ['default', 'Classic (Steve)'],
                  ['slim', 'Slim (Alex)'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => handleModelChange(val)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition ${
                      skinModel === val
                        ? 'bg-cyan-400/20 border-cyan-400/60 text-cyan-100'
                        : 'bg-black/25 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
              {/* Built-in Default Abyss Skin Card */}
              <div
                onClick={() => { onUpdateSettings({ customSkinData: null, activeSkinId: null }); flash('Reset to default Abyss skin') }}
                className={`p-3 rounded-xl border cursor-pointer flex items-center gap-3 transition ${
                  !settings.customSkinData
                    ? 'bg-cyan-400/15 border-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.16)]'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/15 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5 text-cyan-300" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">Default Abyss</p>
                  <p className="text-[10px] text-slate-400">{!settings.customSkinData ? 'Equipped ✓' : 'Built-in skin'}</p>
                </div>
              </div>

              {/* Previously Uploaded Skins */}
              {skinsLib.map((item) => {
                const active = settings.activeSkinId === item.id || (settings.customSkinData && settings.customSkinData === item.dataUrl)
                const isRenaming = renamingKey === `skin:${item.id}`
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border flex flex-col gap-2 transition ${
                      active
                        ? 'bg-cyan-400/15 border-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.16)]'
                        : 'bg-white/5 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <SkinAvatar dataUrl={item.dataUrl} size={46} className="rounded-lg border border-white/20 shrink-0" />
                      <div className="min-w-0 flex-1">
                        {isRenaming ? (
                          <input
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => saveRename('skin', item.id)}
                            onKeyDown={(e) => { if (e.key === 'Enter') saveRename('skin', item.id) }}
                            autoFocus
                            className="w-full px-1.5 py-0.5 rounded bg-black/60 border border-cyan-400 text-xs text-white"
                          />
                        ) : (
                          <p className="text-xs font-bold text-white truncate" title={item.originalFileName}>{item.name}</p>
                        )}
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {formatShortDate(item.lastUsedAt || item.createdAt)} • {active ? <span className="text-cyan-300 font-bold">ACTIVE</span> : 'Saved'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => equipSavedSkin(item)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold ${active ? 'bg-white/10 text-cyan-200' : 'cyan-play-btn'}`}
                      >
                        {active ? 'Equipped' : 'Equip'}
                      </button>
                      <button
                        onClick={() => { setRenamingKey(`skin:${item.id}`); setRenameDraft(item.name) }}
                        title="Rename"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => deleteSavedAsset('skin', item)}
                        title="Delete"
                        className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {skinsLib.length === 0 && (
              <div className="p-6 rounded-xl border border-dashed border-white/15 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-300">No custom skins uploaded yet</p>
                <p className="text-[11px] text-slate-500">Click &quot;Upload Skin(s)&quot; to add one or multiple Minecraft skin PNGs — they will stay here forever so you can switch back anytime!</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Capes, Built-in Presets & Previous Uploaded Capes Library */}
        {rightTab === 'capes' && (
          <div className="flex-1 glass-panel rounded-2xl p-4 overflow-y-auto space-y-4 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white">Abyss Capes & Upload History</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  All uploaded capes stay saved here so you can swap back to any previous cape in 1 click!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.abyssAPI?.openFolder?.('wardrobe_library/capes')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-slate-200 flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Folder
                </button>
                <button
                  onClick={handleUploadCape}
                  className="cyan-play-btn px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Cape(s)
                </button>
              </div>
            </div>

            {/* Animation Toggles */}
            <div className="grid grid-cols-3 gap-2">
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
                    className={`px-3 py-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition ${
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

            {/* Uploaded Capes History */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">My Uploaded Capes ({capesLib.length})</p>
              </div>
              {capesLib.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-white/15 text-center text-[11px] text-slate-400">
                  Upload any cape PNG — it will stay in your cape library for 1-click switching!
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {capesLib.map((item) => {
                    const active = settings.showCape && (settings.activeCapeId === item.id || (settings.customCapeData && settings.customCapeData === item.dataUrl))
                    const isRenaming = renamingKey === `cape:${item.id}`
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border flex flex-col gap-2 transition ${
                          active
                            ? 'bg-fuchsia-500/15 border-fuchsia-400 shadow-[0_0_14px_rgba(217,70,239,0.16)]'
                            : 'bg-white/5 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <CapeThumb url={item.dataUrl} width={32} height={50} className="shrink-0" />
                          <div className="min-w-0 flex-1">
                            {isRenaming ? (
                              <input
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onBlur={() => saveRename('cape', item.id)}
                                onKeyDown={(e) => { if (e.key === 'Enter') saveRename('cape', item.id) }}
                                autoFocus
                                className="w-full px-1.5 py-0.5 rounded bg-black/60 border border-fuchsia-400 text-xs text-white"
                              />
                            ) : (
                              <p className="text-xs font-bold text-white truncate" title={item.originalFileName}>{item.name}</p>
                            )}
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {formatShortDate(item.lastUsedAt || item.createdAt)} • {active ? <span className="text-fuchsia-300 font-bold">EQUIPPED</span> : 'Saved'}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => equipSavedCape(item)}
                            className={`flex-1 py-1 rounded-lg text-[10px] font-bold ${active ? 'bg-white/10 text-fuchsia-200' : 'cyan-play-btn'}`}
                          >
                            {active ? 'Equipped' : 'Equip'}
                          </button>
                          <button
                            onClick={() => { setRenamingKey(`cape:${item.id}`); setRenameDraft(item.name) }}
                            title="Rename"
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => deleteSavedAsset('cape', item)}
                            title="Delete"
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Built-in Abyss Capes */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Built-In Abyss Capes</p>
              <div className="grid grid-cols-3 gap-2.5">
                {CAPE_PRESETS.map((cape) => {
                  const selected = settings.capePreset === cape.id && !settings.customCapeData
                  return (
                    <button
                      key={cape.id}
                      onClick={() => onUpdateSettings({ capePreset: cape.id, customCapeData: null, activeCapeId: null, showCape: cape.id !== 'none' })}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition ${
                        selected
                          ? 'bg-cyan-400/20 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.16)]'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <CapeThumb url={cape.url} width={30} height={46} fallbackColor={cape.url ? cape.color : 'rgba(100,116,139,0.2)'} className="shrink-0" />
                      <div className="text-left min-w-0">
                        <p className={`text-xs font-bold truncate ${selected ? 'text-cyan-200' : 'text-white'}`}>{cape.label}</p>
                        <p className="text-[10px] text-slate-400">{selected ? 'Equipped ✓' : 'Equip'}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Cosmetics Shop */}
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

        {/* TAB 4: Abyss Account (Gmail/Cloud/Local) + Minecraft Offline Accounts */}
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
