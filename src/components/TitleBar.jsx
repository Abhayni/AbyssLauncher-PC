import { useState, useEffect } from 'react'
import { Minus, Square, Copy, X, Terminal } from 'lucide-react'

/** Minimalist bold geometric stacked "A" brand mark inspired by Noctra Client's crisp monochrome emblem */
export function AbyssVortexIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path d="M5 26L12.5 6H18.5L11 26H5Z" fill="#FFFFFF" />
      <path d="M19 6H25L27 26H21L19.6 15.2L15.4 26H11.8L19 6Z" fill="#D78AD9" fillOpacity="0.95" />
    </svg>
  )
}

export default function TitleBar({
  onlineCount = 0,
  onToggleConsole,
  consoleOpen,
  isOffline = false,
}) {
  const api = window.abyssAPI
  const [maximized, setMaximized] = useState(false)

  useEffect(() => {
    api?.isMaximized?.().then((v) => setMaximized(Boolean(v))).catch(() => {})
    const off = api?.onMaximizedChange?.((v) => setMaximized(Boolean(v)))
    return () => off?.()
  }, [])

  return (
    <header
      onDoubleClick={() => api?.maximize?.()}
      className="drag-region relative z-40 shrink-0 select-none flex items-center justify-between h-9 px-3.5 bg-[#060305]/95 border-b border-white/[0.065]"
    >
      {/* Left: Brand Mark | Build Version | Live Online Dot (Exact Noctra Top Utility Bar) */}
      <div className="flex items-center gap-2.5 text-[11px] font-medium pointer-events-none">
        <div className="flex items-center gap-1.5 text-white font-bold tracking-tight">
          <AbyssVortexIcon className="w-3.5 h-3.5" />
          <span>Abyss Client</span>
        </div>
        <span className="h-3 w-px bg-white/10" />
        <span className="text-[#7E7980]">Build 3.0.0</span>
        <span className="h-3 w-px bg-white/10" />
        <span className={`flex items-center gap-1.5 font-semibold ${isOffline ? 'text-amber-400' : 'text-[#D2D2D2]'}`}>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isOffline ? 'bg-amber-400' : 'bg-[#38B56A] shadow-[0_0_8px_#38B56A]'
            }`}
          />
          {isOffline ? 'Offline' : `${onlineCount} Online`}
        </span>
      </div>

      {/* Right: Console toggle + minimal window chrome controls */}
      <div className="no-drag flex items-center gap-1">
        {onToggleConsole && (
          <button
            onClick={onToggleConsole}
            title="Toggle Live Console"
            className={`w-7 h-7 rounded-md flex items-center justify-center transition ${
              consoleOpen
                ? 'bg-[#A051A2]/25 text-[#E5A7E8]'
                : 'text-[#7E7980] hover:text-white hover:bg-white/[0.07]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          onClick={() => api?.minimize?.()}
          title="Minimize"
          className="w-7 h-7 rounded-md flex items-center justify-center text-[#9A959B] hover:text-white hover:bg-white/[0.08] transition"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => api?.maximize?.()}
          title={maximized ? 'Restore' : 'Maximize'}
          className="w-7 h-7 rounded-md flex items-center justify-center text-[#9A959B] hover:text-white hover:bg-white/[0.08] transition"
        >
          {maximized ? <Copy className="w-3 h-3 rotate-180" /> : <Square className="w-3 h-3" />}
        </button>
        <button
          onClick={() => api?.close?.()}
          title="Close"
          className="w-7 h-7 rounded-md flex items-center justify-center text-[#9A959B] hover:text-white hover:bg-[#E03E3E] transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  )
}
