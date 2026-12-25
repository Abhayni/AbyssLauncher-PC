import { Play, Layers, Download, Folder, Sparkles, Users, Settings } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'home', label: 'Play', icon: Play, fill: true },
  { id: 'instances', label: 'Instances', icon: Layers },
  { id: 'mods', label: 'Mods', icon: Download },
  { id: 'files', label: 'Files', icon: Folder },
  { id: 'wardrobe', label: 'Cosmetics & Wardrobe', icon: Sparkles },
  { id: 'friends', label: 'Friends & Chat', icon: Users },
]

export default function LeftNavRail({ activePage, onNavigate, onOpenFiles, socialBadge = 0 }) {
  return (
    <aside className="glass-rail no-drag flex flex-col items-center justify-between w-[62px] rounded-[20px] py-3.5 my-3 ml-3 z-30 shrink-0">
      <div className="flex flex-col items-center gap-2 w-full">
        {NAV_ITEMS.map(({ id, label, icon: Icon, fill }) => {
          const active = activePage === id
          return (
            <button
              key={id}
              onClick={() => (id === 'files' ? onOpenFiles() : onNavigate(id))}
              title={label}
              className="relative w-full h-11 flex items-center justify-center group"
            >
              {active && (
                <span className="absolute left-0 w-[3.5px] h-6 rounded-r-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
              )}
              <span
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 ${
                  active
                    ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" fill={fill && active ? 'currentColor' : 'none'} strokeWidth={2} />
                {id === 'friends' && socialBadge > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-fuchsia-500 text-[9px] font-black text-white flex items-center justify-center">
                    {socialBadge > 9 ? '9+' : socialBadge}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <button
        onClick={() => onNavigate('settings')}
        title="Settings"
        className="relative w-full h-11 flex items-center justify-center group"
      >
        {activePage === 'settings' && (
          <span className="absolute left-0 w-[3.5px] h-6 rounded-r-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
        )}
        <span
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 ${
            activePage === 'settings'
              ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-100'
              : 'text-slate-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Settings className="w-[19px] h-[19px]" strokeWidth={2} />
        </span>
      </button>
    </aside>
  )
}
