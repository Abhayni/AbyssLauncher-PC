import { Folder, SlidersHorizontal, Terminal, Minus, Square, X } from 'lucide-react'

export default function TitleBar({ title, onOpenFiles, onOpenQuickStudio, onToggleConsole, consoleOpen }) {
  const api = window.abyssAPI
  return (
    <header className="drag-region relative z-30 flex items-center justify-between h-12 px-5 shrink-0">
      <div className="flex items-center gap-2.5">
        <span
          className="text-[15px] font-bold tracking-tight text-white"
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.65)' }}
        >
          {title}
        </span>
      </div>

      <div className="no-drag flex items-center gap-1">
        <button
          onClick={onOpenFiles}
          title="Open Data Folder"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition"
        >
          <Folder className="w-4 h-4" />
        </button>
        <button
          onClick={onOpenQuickStudio}
          title="Abyss Quick Studio"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-200 hover:text-cyan-300 hover:bg-white/10 transition"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        <button
          onClick={onToggleConsole}
          title="Live Console"
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
            consoleOpen ? 'text-cyan-300 bg-cyan-400/20' : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          <Terminal className="w-4 h-4" />
        </button>

        <span className="w-px h-4 bg-white/15 mx-2" />

        <button
          onClick={() => api?.minimize?.()}
          title="Minimize"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => api?.maximize?.()}
          title="Maximize"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition"
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          onClick={() => api?.close?.()}
          title="Close"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-rose-500/80 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
