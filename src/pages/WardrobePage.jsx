import { useState } from 'react'
import { Upload, UserPlus, Trash2, Check } from 'lucide-react'
import Skin3DShowcase from '../components/Skin3DShowcase'
import { CAPE_PRESETS } from '../data/presets'

export default function WardrobePage({
  settings,
  accounts,
  activeAccountId,
  onUpdateSettings,
  onAddAccount,
  onSelectAccount,
  onDeleteAccount,
}) {
  const [newUsername, setNewUsername] = useState('')

  const handleUploadSkin = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customSkinData: picked.dataUrl })
  }

  const handleUploadCape = async () => {
    const picked = await window.abyssAPI?.pickImage?.()
    if (picked?.dataUrl) onUpdateSettings({ customCapeData: picked.dataUrl, capePreset: 'custom', showCape: true })
  }

  const submitAccount = async () => {
    const clean = newUsername.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16)
    if (!clean) return
    await onAddAccount(clean)
    setNewUsername('')
  }

  return (
    <div className="flex-1 flex gap-4 px-5 pb-5 overflow-hidden page-enter">
      {/* Left: Large Live 3D Character & Cape Viewer */}
      <div className="w-[360px] glass-panel rounded-2xl p-4 flex flex-col items-center justify-between shrink-0">
        <div className="w-full flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">3D Wardrobe Preview</h2>
          <span className="text-[10px] text-cyan-300 font-semibold">Drag 360°</span>
        </div>

        <Skin3DShowcase
          skinData={settings.customSkinData}
          capePreset={settings.capePreset}
          customCapeData={settings.customCapeData}
          showCape={settings.showCape}
          characterAnim={settings.characterAnim}
          capeAnim={settings.capeAnim}
          width={310}
          height={390}
          zoom={0.86}
        />

        <div className="w-full grid grid-cols-2 gap-2">
          <button
            onClick={handleUploadSkin}
            className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-300" />
            Skin PNG
          </button>
          <button
            onClick={handleUploadCape}
            className="py-2 rounded-xl bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-400/40 text-xs font-semibold text-cyan-100 flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-300" />
            Cape PNG
          </button>
        </div>
      </div>

      {/* Right: Abyss Capes + Animation Toggles + Accounts */}
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Abyss Capes Studio</h3>
              <p className="text-[11px] text-slate-400">
                Displays locally in 3D Home/Wardrobe & pairs with WaveyCapes/CustomSkinLoader (official Mojang servers only show Mojang-verified capes to other players).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {CAPE_PRESETS.map((cape) => {
              const selected = settings.capePreset === cape.id && !settings.customCapeData
              return (
                <button
                  key={cape.id}
                  onClick={() => onUpdateSettings({ capePreset: cape.id, customCapeData: null, showCape: cape.id !== 'none' })}
                  className={`p-3 rounded-xl border flex items-center gap-3 transition ${
                    selected ? 'bg-cyan-400/20 border-cyan-400' : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div
                    className="w-8 h-11 rounded-md border border-white/20 shrink-0"
                    style={{
                      background: cape.url
                        ? `linear-gradient(160deg, ${cape.color}, #0f172a)`
                        : 'rgba(100,116,139,0.2)',
                    }}
                  />
                  <div className="text-left min-w-0">
                    <p className={`text-xs font-bold truncate ${selected ? 'text-cyan-200' : 'text-white'}`}>{cape.label}</p>
                    <p className="text-[10px] text-slate-400">{selected ? 'Equipped' : 'Equip'}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Independent Animation Controls */}
          <div className="grid grid-cols-3 gap-2.5 mt-4">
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
                  className={`px-3 py-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition ${
                    on ? 'bg-cyan-400/15 border-cyan-400/60 text-cyan-100' : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <span>{label}</span>
                  <span className={`w-7 h-4 rounded-full p-0.5 flex items-center transition ${on ? 'bg-cyan-400 justify-end' : 'bg-slate-700 justify-start'}`}>
                    <span className="w-3 h-3 rounded-full bg-[#06111e]" />
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Accounts Manager */}
        <div className="glass-panel rounded-2xl p-4">
          <h3 className="text-sm font-bold text-white mb-2.5">Accounts</h3>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitAccount()}
              placeholder="Add offline username (e.g. Abhay)..."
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
    </div>
  )
}
