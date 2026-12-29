import {
  Home,
  User,
  Bell,
  MessageCircle,
  Layers,
  ShieldCheck,
  Folder,
  Settings,
} from 'lucide-react'
import { AbyssVortexIcon } from './TitleBar'

const GROUP_CORE = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'wardrobe', label: 'Locker (Skins & Cosmetics)', icon: User },
  { id: 'notifications', label: 'Requests & Alerts', icon: Bell },
]

const GROUP_CONTENT = [
  { id: 'friends', label: 'Abyss Relay & Friends', icon: MessageCircle },
  { id: 'instances', label: 'Change Version / Instances', icon: Layers },
  { id: 'mods', label: 'Mods & Performance', icon: ShieldCheck },
  { id: 'files', label: 'Open Instance Folder', icon: Folder },
]

export default function LeftNavRail({
  activePage,
  onNavigate,
  onOpenFiles,
  socialBadge = 0,
  notifBadge = 0,
}) {
  const renderItem = ({ id, label, icon: Icon }) => {
    const active = activePage === id || (id === 'notifications' && activePage === 'friends')
    const badge = id === 'friends' ? socialBadge : id === 'notifications' ? notifBadge : 0
    return (
      <button
        key={id}
        onClick={() => {
          if (id === 'files') onOpenFiles?.()
          else if (id === 'notifications') onNavigate('friends')
          else onNavigate(id)
        }}
        title={label}
        className="relative w-full h-10 flex items-center justify-center group"
      >
        <span
          className={`relative w-10 h-10 rounded-[10px] flex items-center justify-center transition-all duration-150 ${
            active
              ? 'bg-[#A051A2]/18 border border-[#A051A2]/80 text-[#E4A2E6] shadow-[0_0_16px_rgba(160,81,162,0.28)]'
              : 'text-[#8C868E] hover:text-white hover:bg-white/[0.06] border border-transparent'
          }`}
        >
          <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
          {badge > 0 && (
            <span className="absolute top-1 right-1 min-w-[7px] h-[7px] rounded-full bg-[#E03E3E] ring-2 ring-[#070406]" />
          )}
        </span>
      </button>
    )
  }

  return (
    <aside className="glass-rail no-drag flex flex-col items-center justify-between w-[60px] py-4 z-30 shrink-0 select-none">
      <div className="flex flex-col items-center w-full gap-4">
        {/* Bold geometric white "A" mark at top of slim left rail */}
        <button
          onClick={() => onNavigate('home')}
          title="Abyss Client"
          className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/[0.05] transition"
        >
          <AbyssVortexIcon className="w-6 h-6" />
        </button>

        {/* Group 1: Core / Personal */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          {GROUP_CORE.map(renderItem)}
        </div>

        <span className="w-6 h-px bg-white/[0.08]" />

        {/* Group 2: Relay, Versions, Mods, Files */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          {GROUP_CONTENT.map(renderItem)}
        </div>
      </div>

      {/* Group 3: Utility (Settings) */}
      <div className="flex flex-col items-center gap-1.5 w-full">
        <span className="w-6 h-px bg-white/[0.08] mb-1" />
        <button
          onClick={() => onNavigate('settings')}
          title="Settings"
          className="relative w-full h-10 flex items-center justify-center"
        >
          <span
            className={`w-10 h-10 rounded-[10px] flex items-center justify-center transition-all duration-150 ${
              activePage === 'settings'
                ? 'bg-[#A051A2]/18 border border-[#A051A2]/80 text-[#E4A2E6] shadow-[0_0_16px_rgba(160,81,162,0.28)]'
                : 'text-[#8C868E] hover:text-white hover:bg-white/[0.06] border border-transparent'
            }`}
          >
            <Settings className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </span>
        </button>
      </div>
    </aside>
  )
}
