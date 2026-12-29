import { useState, useMemo, useEffect, useRef } from 'react'
import {
  Upload, Trash2, Check, ShoppingBag, Shirt, Pencil, FolderOpen,
  RotateCcw, Search, Layers, Shield, PawPrint, Smile, UserPlus, LogOut,
} from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import { SkinAvatar, CapeThumb } from '../components/MinecraftThumb'
import CosmeticPreview, { RARITY_STYLE } from '../components/CosmeticPreview'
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

const SHOP_CATS = [
  ['all', 'All'],
  ['cape', 'Capes'],
  ['wings', 'Wings'],
  ['back', 'Back'],
  ['head', 'Head/Face'],
  ['pet', 'Pets'],
  ['aura', 'Auras/Trails'],
  ['emote', 'Emotes'],
]

function formatShortDate(iso) {
  if (!iso) return ''
  try { return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) } catch { return '' }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Could not read selected image file'))
    reader.readAsDataURL(file)
  })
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
  const [shopCat, setShopCat] = useState('all')
  const [searchQ, setSearchQ] = useState('')
  const [skinsLib, setSkinsLib] = useState([])
  const [capesLib, setCapesLib] = useState([])
  const [renamingKey, setRenamingKey] = useState(null)
  const [renameDraft, setRenameDraft] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [toast, setToast] = useState(null)
  const [errToast, setErrToast] = useState(null)
  const [previewEquipped, setPreviewEquipped] = useState({})
  const skinFileRef = useRef(null)
  const capeFileRef = useRef(null)

  useEffect(() => { if (initialTab) setTab(initialTab) }, [initialTab])
  const flash = (m) => { setErrToast(null); setToast(m); setTimeout(() => setToast(null), 3000) }
  const fail = (m) => { setToast(null); setErrToast(m); setTimeout(() => setErrToast(null), 4200) }
  const mergedEquipped = useMemo(() => ({ ...(eco?.user?.equipped || {}), ...previewEquipped }), [eco?.user?.equipped, previewEquipped])
  const hasPreviewOverride = Object.keys(previewEquipped).length > 0

  const refreshLibrary = async () => {
    if (!window.abyssAPI?.listWardrobeAssets) return
    try {
      const res = await window.abyssAPI.listWardrobeAssets()
      setSkinsLib(res?.skins || [])
      setCapesLib(res?.capes || [])
    } catch {}
  }
  useEffect(() => { refreshLibrary() }, [])

  // Guaranteed dual-path Upload (Native Electron IPC -> HTML file input fallback!)
  const handleFileInputFallback = async (type, file) => {
    if (!file) return
    try {
      const dataUrl = await readFileAsDataUrl(file)
      const label = file.name.replace(/\.[^.]+$/, '')
      if (window.abyssAPI?.saveWardrobeAsset) {
        const res = await window.abyssAPI.saveWardrobeAsset({ type, dataUrl, name: label })
        if (type === 'skin' && res?.skins) setSkinsLib(res.skins)
        if (type === 'cape' && res?.capes) setCapesLib(res.capes)
        if (res?.item) {
          if (type === 'skin') {
            onUpdateSettings({ customSkinData: res.item.dataUrl, activeSkinId: res.item.id })
          } else {
            onUpdateSettings({ customCapeData: res.item.dataUrl, activeCapeId: res.item.id, capePreset: 'custom', showCape: true })
          }
          flash(`Saved & equipped "${res.item.name}"!`)
          return
        }
      }
      if (type === 'skin') onUpdateSettings({ customSkinData: dataUrl })
      else onUpdateSettings({ customCapeData: dataUrl, capePreset: 'custom', showCape: true })
      flash(`Equipped "${label}"!`)
    } catch (e) {
      fail(e?.message || 'Upload failed')
    }
  }

  const handleUploadSkin = async () => {
    try {
      if (window.abyssAPI?.uploadWardrobeAsset) {
        const res = await window.abyssAPI.uploadWardrobeAsset('skin')
        if (res?.canceled) return
        if (res?.ok && res?.latest) {
          setSkinsLib(res.skins || [])
          onUpdateSettings({
            customSkinData: res.latest.dataUrl,
            activeSkinId: res.latest.id,
            skinModel: res.latest.model || settings.skinModel || 'auto-detect',
          })
          flash(res.addedCount > 1 ? `Saved ${res.addedCount} skins!` : `Equipped "${res.latest.name}"!`)
          return
        }
        if (res?.error) fail(`Skin upload fallback: ${res.error}`)
      }
    } catch (e) {
      fail(`Opening file picker fallback... (${e?.message || 'IPC error'})`)
    }
    skinFileRef.current?.click()
  }

  const handleUploadCape = async () => {
    try {
      if (window.abyssAPI?.uploadWardrobeAsset) {
        const res = await window.abyssAPI.uploadWardrobeAsset('cape')
        if (res?.canceled) return
        if (res?.ok && res?.latest) {
          setCapesLib(res.capes || [])
          onUpdateSettings({ customCapeData: res.latest.dataUrl, activeCapeId: res.latest.id, capePreset: 'custom', showCape: true })
          flash(res.addedCount > 1 ? `Saved ${res.addedCount} capes!` : `Equipped cape "${res.latest.name}"!`)
          return
        }
        if (res?.error) fail(`Cape upload fallback: ${res.error}`)
      }
    } catch (e) {
      fail(`Opening file picker fallback... (${e?.message || 'IPC error'})`)
    }
    capeFileRef.current?.click()
  }

  const equipSavedSkin = async (item) => {
    onUpdateSettings({ customSkinData: item.dataUrl, activeSkinId: item.id, skinModel: item.model || settings.skinModel || 'auto-detect' })
    const res = await window.abyssAPI?.touchWardrobeAsset?.({ type: 'skin', id: item.id }).catch(() => null)
    if (res?.skins) setSkinsLib(res.skins)
    flash(`Switched to "${item.name}"`)
  }

  const equipSavedCape = async (item) => {
    onUpdateSettings({ customCapeData: item.dataUrl, activeCapeId: item.id, capePreset: 'custom', showCape: true })
    const res = await window.abyssAPI?.touchWardrobeAsset?.({ type: 'cape', id: item.id }).catch(() => null)
    if (res?.capes) setCapesLib(res.capes)
    flash(`Equipped cape "${item.name}"`)
  }

  const saveRename = async (type, id) => {
    const clean = renameDraft.trim()
    setRenamingKey(null)
    if (!clean) return
    const res = await window.abyssAPI?.renameWardrobeAsset?.({ type, id, name: clean }).catch(() => null)
    if (res?.skins) setSkinsLib(res.skins)
    if (res?.capes) setCapesLib(res.capes)
    flash(`Renamed to "${clean}"`)
  }

  const deleteSavedAsset = async (type, item) => {
    const res = await window.abyssAPI?.deleteWardrobeAsset?.({ type, id: item.id }).catch(() => null)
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
    let list = eco?.catalog || []
    if (tab === 'pets') list = list.filter((i) => i.slot === 'shoulder_pet' || i.slot === 'floating_pet')
    else if (tab === 'emotes') list = list.filter((i) => i.slot === 'emote')
    else if (tab === 'shop' && shopCat !== 'all') {
      if (shopCat === 'head') list = list.filter((i) => i.slot === 'head' || i.slot === 'face')
      else if (shopCat === 'pet') list = list.filter((i) => i.slot === 'shoulder_pet' || i.slot === 'floating_pet')
      else if (shopCat === 'aura') list = list.filter((i) => ['aura', 'particles', 'trail', 'name_tag'].includes(i.slot))
      else list = list.filter((i) => i.slot === shopCat)
    }
    if (q) list = list.filter((i) => `${i.name} ${i.category} ${i.slot} ${i.rarity}`.toLowerCase().includes(q))
    return list
  }, [eco?.catalog, tab, shopCat, searchQ])

  const filteredSkins = skinsLib.filter((s) => !searchQ.trim() || s.name.toLowerCase().includes(searchQ.trim().toLowerCase()))
  const filteredCapes = capesLib.filter((c) => !searchQ.trim() || c.name.toLowerCase().includes(searchQ.trim().toLowerCase()))

  return (
    <div className="flex-1 flex flex-col px-5 pb-4 gap-3 overflow-hidden page-enter">
      {/* Hidden reliable HTML file pickers as guaranteed fallback */}
      <input
        ref={skinFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => { handleFileInputFallback('skin', e.target.files?.[0]); e.target.value = '' }}
      />
      <input
        ref={capeFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => { handleFileInputFallback('cape', e.target.files?.[0]); e.target.value = '' }}
      />

      {/* Noctra LOCKER Header + Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 pt-3">
        <div className="flex items-center gap-3">
          <h1 className="noctra-heading text-[18px]">Locker</h1>
          {eco?.user && (
            <div className="flex items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 font-black">
                ✦ {eco.user.coins ?? 0} ABYSS COINS
              </span>
              <span className="text-[11px] text-[#9A959B] hidden sm:inline">
                Equipped slots: <strong className="text-[#ECD0ED]">{Object.keys(eco.user.equipped || {}).length}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { onUpdateSettings({ customSkinData: null, activeSkinId: null, showCape: false }); flash('Reset skin & hid cape') }}
            className="magma-pill px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200"
          >
            × Reset
          </button>
          <button
            onClick={() => window.abyssAPI?.openFolder?.('wardrobe_library')}
            className="magma-pill px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 flex items-center gap-1.5"
            title="Open saved skin/cape library folder"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#E2A3E4]" />
          </button>
          <button
            onClick={handleUploadCape}
            className="magma-pill px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#ECD0ED] flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" /> Upload cape
          </button>
          <button
            onClick={handleUploadSkin}
            className="magma-play-btn px-4 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" /> Upload skin
          </button>
        </div>
      </div>

      {/* Main Split: Left 3D Lava Showcase + Right Icon-Tab Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 min-h-0 overflow-hidden">
        {/* Left: Fiery 3D Showcase Stage */}
        <div className="relative overflow-hidden rounded-3xl border border-[#A051A2]/35 bg-[#120909] flex flex-col items-center justify-end p-4 shadow-[0_18px_46px_rgba(0,0,0,0.65)]">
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
              equipped={mergedEquipped}
              width={300}
              height={390}
              zoom={0.86}
            />
          </div>
          {/* Active / Preview Cosmetics Pills under 3D Preview */}
          {(hasPreviewOverride || (eco?.user && Object.keys(eco.user.equipped || {}).length > 0)) && (
            <div className="relative z-20 flex flex-wrap justify-center gap-1 mb-1.5">
              {Object.entries(mergedEquipped).slice(0, 4).map(([slot, cid]) => {
                const it = (eco?.catalog || []).find((x) => x.id === cid)
                const isPrev = Boolean(previewEquipped[slot])
                return (
                  <span key={slot} className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${isPrev ? 'bg-amber-500/25 border-amber-400 text-amber-100' : 'bg-black/60 border-[#A051A2]/40 text-[#ECD0ED]'}`}>
                    {isPrev ? '👁 ' : ''}{it ? it.name.split(' ').slice(0, 2).join(' ') : slot}
                  </span>
                )
              })}
              {hasPreviewOverride && (
                <button
                  onClick={() => setPreviewEquipped({})}
                  className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-100"
                >
                  Clear Preview
                </button>
              )}
            </div>
          )}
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
                  settings[k] ? 'bg-[#A051A2]/25 border-[#C474C6] text-[#F7E8F8]' : 'bg-black/50 border-white/10 text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Icon Tabs + Search + Cards Grid */}
        <div className="flex flex-col gap-3 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
            {TOP_TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`min-w-[68px] h-[62px] rounded-2xl border flex flex-col items-center justify-center gap-1 transition shrink-0 ${
                    active
                      ? 'bg-gradient-to-b from-[#A051A2]/25 to-red-900/25 border-[#C474C6] text-white shadow-[0_0_20px_rgba(160,81,162,0.3)]'
                      : 'bg-[#1a1314]/90 border-white/10 text-slate-400 hover:text-white hover:border-[#A051A2]/35'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'text-[#D78AD9]' : ''}`} />
                  <span className="text-[10.5px] font-bold">{label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search skins, capes, wings, pets..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#110C10]/90 border border-white/12 text-xs text-white focus:outline-none focus:border-[#C474C6]"
              />
            </div>
            {tab === 'skins' && (
              <div className="flex gap-1 p-1 rounded-xl bg-[#110C10]/90 border border-white/12">
                {[['auto-detect', 'Auto'], ['default', 'Steve'], ['slim', 'Alex']].map(([m, label]) => (
                  <button
                    key={m}
                    onClick={() => onUpdateSettings({ skinModel: m })}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold ${skinModel === m ? 'bg-[#A051A2]/25 text-[#F7E8F8] border border-[#C474C6]/50' : 'text-slate-400'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tab === 'shop' && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 shrink-0">
              {SHOP_CATS.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setShopCat(id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold border shrink-0 transition ${
                    shopCat === id
                      ? 'bg-[#A051A2]/25 border-[#C474C6] text-[#F7E8F8]'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {toast && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-xs font-bold text-emerald-200 shrink-0">
              {toast}
            </div>
          )}
          {errToast && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/35 text-xs font-bold text-rose-200 shrink-0">
              {errToast}
            </div>
          )}

          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            {(tab === 'skins' || tab === 'looks') && (
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-white">Mine — Saved Skins ({skinsLib.length})</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  <div
                    onClick={() => { onUpdateSettings({ customSkinData: null, activeSkinId: null }); flash('Equipped Default Abyss') }}
                    className={`rounded-2xl p-3 cursor-pointer flex flex-col items-center gap-2 text-center ${!settings.customSkinData ? 'magma-card-active' : 'magma-card'}`}
                  >
                    <div className="w-16 h-16 rounded-xl bg-black/45 border border-white/10 flex items-center justify-center">
                      <RotateCcw className="w-6 h-6 text-[#E2A3E4]" />
                    </div>
                    <p className="text-xs font-bold text-white truncate w-full">Default Abyss</p>
                    {!settings.customSkinData && <span className="text-[9px] font-black px-2 py-0.5 rounded bg-[#A051A2]/25 text-[#ECD0ED]">Equipped</span>}
                  </div>

                  {filteredSkins.map((item) => {
                    const active = settings.activeSkinId === item.id || (settings.customSkinData && settings.customSkinData === item.dataUrl)
                    const isRenaming = renamingKey === `skin:${item.id}`
                    return (
                      <div key={item.id} className={`rounded-2xl p-3 flex flex-col items-center gap-2 text-center ${active ? 'magma-card-active' : 'magma-card'}`}>
                        <SkinAvatar dataUrl={item.dataUrl} size={64} className="rounded-xl border border-[#A051A2]/25 cursor-pointer" />
                        {isRenaming ? (
                          <input
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => saveRename('skin', item.id)}
                            onKeyDown={(e) => e.key === 'Enter' && saveRename('skin', item.id)}
                            autoFocus
                            className="w-full px-1.5 py-0.5 rounded bg-black/60 border border-[#C474C6] text-[11px] text-white text-center"
                          />
                        ) : (
                          <p className="text-xs font-bold text-white truncate w-full" title={item.name}>{item.name}</p>
                        )}
                        <p className="text-[9.5px] text-slate-400 -mt-1">{formatShortDate(item.lastUsedAt || item.createdAt)}</p>
                        <div className="flex gap-1 w-full">
                          <button onClick={() => equipSavedSkin(item)} className={`flex-1 py-1 rounded-lg text-[10px] font-extrabold ${active ? 'bg-[#A051A2]/25 text-[#ECD0ED]' : 'magma-play-btn'}`}>
                            {active ? 'Equipped' : 'Equip'}
                          </button>
                          <button onClick={() => { setRenamingKey(`skin:${item.id}`); setRenameDraft(item.name) }} className="p-1 rounded-lg bg-white/10 text-slate-300"><Pencil className="w-3 h-3" /></button>
                          <button onClick={() => deleteSavedAsset('skin', item)} className="p-1 rounded-lg bg-rose-500/15 text-rose-300"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    )
                  })}

                  <button
                    onClick={handleUploadSkin}
                    className="rounded-2xl p-3 border-2 border-dashed border-[#A051A2]/35 hover:border-[#C474C6] bg-[#1a1111]/70 flex flex-col items-center justify-center gap-2 min-h-[156px] transition group"
                  >
                    <div className="w-12 h-12 rounded-xl border border-[#A051A2]/40 bg-[#A051A2]/10 flex items-center justify-center group-hover:scale-105 transition">
                      <Upload className="w-5 h-5 text-[#D78AD9]" />
                    </div>
                    <p className="text-xs font-extrabold text-white">Upload skin</p>
                    <span className="text-[10px] text-slate-400">PNG (saved forever)</span>
                  </button>
                </div>
              </div>
            )}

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
                          <button onClick={() => equipSavedCape(item)} className={`flex-1 py-1 rounded-lg text-[10px] font-extrabold ${active ? 'bg-[#A051A2]/25 text-[#ECD0ED]' : 'magma-play-btn'}`}>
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
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded ${active ? 'bg-[#A051A2]/25 text-[#ECD0ED]' : 'bg-white/5 text-slate-400'}`}>
                          {active ? 'Equipped' : 'Preset'}
                        </span>
                      </button>
                    )
                  })}
                  <button
                    onClick={handleUploadCape}
                    className="rounded-2xl p-3 border-2 border-dashed border-[#A051A2]/35 hover:border-[#C474C6] bg-[#1a1111]/70 flex flex-col items-center justify-center gap-2 min-h-[140px]"
                  >
                    <Upload className="w-5 h-5 text-[#D78AD9]" />
                    <p className="text-xs font-extrabold text-white">Upload cape</p>
                  </button>
                </div>
              </div>
            )}

            {/* SHOP / PETS / EMOTES — Rich Visual Cosmetic Artwork Cards! */}
            {(tab === 'shop' || tab === 'pets' || tab === 'emotes') && (!eco?.user ? (
              <div className="flex justify-center py-2"><AbyssAuthCard eco={eco} compact onSuccess={flash} /></div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCatalog.map((item) => {
                  const owned = (eco.user.ownedCosmetics || []).includes(item.id)
                  const equipped = eco.user.equipped?.[item.slot] === item.id
                  const r = RARITY_STYLE[item.rarity] || RARITY_STYLE.common
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3.5 flex flex-col gap-2.5 border transition bg-gradient-to-b ${r.bg} ${
                        equipped ? 'border-[#C474C6] shadow-[0_0_24px_rgba(255,107,43,0.34)]' : r.border
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border border-current/30 bg-black/35 ${r.text}`}>{r.label}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${item.inGameSupported ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-300'}`}>
                          {item.inGameSupported ? 'IN-GAME 3D' : 'PREVIEW'}
                        </span>
                      </div>

                      <div>
                        <p className="text-[13px] font-black text-white leading-tight truncate">{item.name}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-black text-amber-200">
                            🪙 {item.priceCoins === 0 ? 'FREE' : item.priceCoins}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-center py-1">
                        <CosmeticPreview item={item} size={108} />
                      </div>

                      <div className="mt-auto pt-1 flex gap-2">
                        <button
                          onClick={() => {
                            setPreviewEquipped((prev) => prev[item.slot] === item.id ? { ...prev, [item.slot]: undefined } : { ...prev, [item.slot]: item.id })
                            flash(`Previewing ${item.name} in 3D!`)
                          }}
                          className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                            previewEquipped[item.slot] === item.id
                              ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                              : 'bg-black/45 border-white/15 text-slate-200 hover:border-[#C474C6]/50'
                          }`}
                        >
                          {previewEquipped[item.slot] === item.id ? 'Previewing' : 'Preview'}
                        </button>
                        {owned ? (
                          <button
                            onClick={() => {
                              setPreviewEquipped((prev) => { const n = { ...prev }; delete n[item.slot]; return n })
                              eco.equipCosmetic(item.slot, equipped ? null : item.id).then(() => flash(equipped ? `Unequipped ${item.name}` : `Equipped ${item.name} (synced to game!)`)).catch((e) => fail(e.message))
                            }}
                            className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold ${equipped ? 'bg-[#A051A2]/25 border border-[#C474C6] text-[#F7E8F8]' : 'magma-play-btn'}`}
                          >
                            {equipped ? 'Equipped ✓' : 'Equip'}
                          </button>
                        ) : (
                          <button
                            onClick={() => eco.buyCosmetic(item.id).then(() => flash(`Unlocked ${item.name}!`)).catch((e) => fail(e.message))}
                            className="flex-1 py-1.5 rounded-xl magma-play-btn text-[11px] font-extrabold"
                          >
                            Buy
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}

            {tab === 'accounts' && (
              <div className="space-y-4">
                {eco?.user ? (
                  <div className="magma-card rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-black text-white">{eco.user.username} <span className="text-[10px] font-mono text-[#E2A3E4] ml-1">{eco.user.abyssId}</span></p>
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
                      <div key={acc.id} onClick={() => onSelectAccount(acc.id)} className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between ${acc.id === activeAccountId ? 'bg-[#A051A2]/15 border-[#C474C6]/60' : 'bg-white/5 border-white/10'}`}>
                        <span className="text-xs font-bold text-white">{acc.username} <small className="text-slate-400 font-normal">({acc.type})</small></span>
                        <div className="flex items-center gap-2">
                          {acc.id === activeAccountId && <Check className="w-4 h-4 text-[#E2A3E4]" />}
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
