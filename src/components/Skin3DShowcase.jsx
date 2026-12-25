import { useEffect, useRef, useState } from 'react'
import * as skinview3d from 'skinview3d'
import { CAPE_PRESETS } from '../data/presets'

function buildDefaultSkinDataUrl() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')
  // Cosmic Abyss Knight / Tuxedo skin matching reference vibe (white hair, dark vest, crimson eye mark)
  ctx.clearRect(0, 0, 64, 64)
  // Head base (skin)
  ctx.fillStyle = '#f3e5dc'; ctx.fillRect(8, 8, 8, 8)
  ctx.fillStyle = '#e5d4ca'; ctx.fillRect(0, 8, 8, 8); ctx.fillRect(16, 8, 8, 8); ctx.fillRect(24, 8, 8, 8)
  // White hair top + sides
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(8, 0, 8, 8); ctx.fillRect(8, 8, 8, 3); ctx.fillRect(0, 8, 8, 4); ctx.fillRect(16, 8, 8, 4); ctx.fillRect(24, 8, 8, 7)
  // Crown / obsidian headband
  ctx.fillStyle = '#111827'; ctx.fillRect(8, 7, 8, 2); ctx.fillRect(0, 7, 8, 2); ctx.fillRect(16, 7, 8, 2); ctx.fillRect(24, 7, 8, 2)
  // Eyes (left dark, right crimson accent)
  ctx.fillStyle = '#0f172a'; ctx.fillRect(9, 12, 2, 2)
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(13, 11, 2, 3); ctx.fillStyle = '#dc2626'; ctx.fillRect(14, 12, 1, 2)
  // Torso (white shirt + dark vest + crimson tie)
  ctx.fillStyle = '#111827'; ctx.fillRect(20, 20, 8, 12); ctx.fillRect(28, 20, 8, 12); ctx.fillRect(16, 20, 4, 12); ctx.fillRect(32, 20, 8, 12)
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(22, 20, 4, 6)
  ctx.fillStyle = '#991b1b'; ctx.fillRect(23, 21, 2, 7)
  // Arms (white sleeves + dark cuffs)
  const paintArm = (ox, oy) => {
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(ox + 4, oy + 4, 12, 10)
    ctx.fillStyle = '#f3e5dc'; ctx.fillRect(ox + 4, oy + 14, 12, 2)
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(ox + 4, oy + 12, 4, 1)
  }
  paintArm(40, 16)
  paintArm(32, 48)
  // Legs (charcoal slacks)
  const paintLeg = (ox, oy) => {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(ox + 4, oy + 4, 16, 10)
    ctx.fillStyle = '#334155'; ctx.fillRect(ox + 6, oy + 6, 4, 8)
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(ox + 4, oy + 14, 16, 2)
  }
  paintLeg(0, 16)
  paintLeg(16, 48)
  return c.toDataURL('image/png')
}

export default function Skin3DShowcase({
  skinData = null,
  skinModel = 'auto-detect',
  capePreset = 'abyss_void',
  customCapeData = null,
  showCape = true,
  characterAnim = true,
  capeAnim = true,
  equipped = {},
  width = 360,
  height = 460,
  showPedestal = true,
  zoom = 0.88,
}) {
  const canvasRef = useRef(null)
  const viewerRef = useRef(null)
  const [webglError, setWebglError] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let viewer
    try {
      viewer = new skinview3d.SkinViewer({
        canvas,
        width,
        height,
        skin: skinData || buildDefaultSkinDataUrl(),
        enableControls: true,
        zoom,
      })
      viewer.controls.enableZoom = false
      viewer.controls.enablePan = false
      viewer.playerObject.rotation.y = -0.45
      viewer.globalLight.intensity = 2.6
      viewer.cameraLight.intensity = 1.15
      viewerRef.current = viewer
      setWebglError(false)
    } catch {
      setWebglError(true)
    }
    return () => {
      viewer?.dispose()
      viewerRef.current = null
    }
  }, [width, height, zoom])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    const opts = skinModel && skinModel !== 'auto-detect' ? { model: skinModel } : { model: 'auto-detect' }
    viewer.loadSkin(skinData || buildDefaultSkinDataUrl(), opts)
  }, [skinData, skinModel])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    const presetObj = CAPE_PRESETS.find((c) => c.id === capePreset)
    const capeUrl = !showCape ? null : (customCapeData || presetObj?.url || null)
    if (capeUrl) {
      viewer.loadCape(capeUrl)
    } else {
      viewer.loadCape(null)
    }
  }, [capePreset, customCapeData, showCape])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    if (characterAnim) {
      viewer.animation = new skinview3d.IdleAnimation()
      viewer.animation.speed = 0.85
    } else {
      viewer.animation = null
    }
    // Control cape sway separately by adjusting cape rotation when disabled
    const capeMesh = viewer.playerObject?.cape
    if (capeMesh && !capeAnim) {
      capeMesh.rotation.x = 0.14
    }
  }, [characterAnim, capeAnim])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    let raf = null
    const tick = () => {
      if (viewer.playerObject?.cape && !capeAnim) {
        viewer.playerObject.cape.rotation.x = 0.16
      }
      raf = requestAnimationFrame(tick)
    }
    if (!capeAnim) raf = requestAnimationFrame(tick)
    return () => { if (raf) cancelAnimationFrame(raf) }
  }, [capeAnim])

  const eq = equipped || {}
  const hasAura = Boolean(eq.aura)
  const hasHalo = Boolean(eq.head && eq.head.includes('halo'))
  const hasCrown = Boolean(eq.head && eq.head.includes('crown'))
  const hasHorns = Boolean(eq.head && eq.head.includes('horns'))
  const hasWings = Boolean(eq.wings)
  const hasFloatingPet = Boolean(eq.floating_pet)
  const isInfernal = Boolean((eq.aura || eq.wings || eq.head || '').match(/infernal|magma|solar|horns/i))

  return (
    <div className="relative flex flex-col items-center justify-end" style={{ width, height }}>
      {/* Soft Wings silhouette behind character */}
      {hasWings && (
        <svg
          viewBox="0 0 220 120"
          className="absolute left-1/2 top-[28%] -translate-x-1/2 pointer-events-none z-0 opacity-75"
          style={{ width: width * 0.92 }}
        >
          <path d="M100 66 L50 18 L8 38 L36 58 L14 84 L54 74 L44 102 L86 84 Z" fill={isInfernal ? '#ff5722' : '#7c3aed'} fillOpacity="0.32" stroke={isInfernal ? '#fbbf24' : '#22d3ee'} strokeWidth="2" />
          <path d="M120 66 L170 18 L212 38 L184 58 L206 84 L166 74 L176 102 L134 84 Z" fill={isInfernal ? '#ff5722' : '#7c3aed'} fillOpacity="0.32" stroke={isInfernal ? '#fbbf24' : '#22d3ee'} strokeWidth="2" />
        </svg>
      )}

      {/* Equipped Aura radial ring */}
      {hasAura && (
        <div
          className="absolute left-1/2 bottom-6 -translate-x-1/2 pointer-events-none z-0 rounded-full blur-2xl opacity-55"
          style={{
            width: width * 0.78,
            height: width * 0.34,
            background: isInfernal
              ? 'radial-gradient(ellipse, rgba(255,95,20,0.9), rgba(220,38,38,0.45), transparent 72%)'
              : 'radial-gradient(ellipse, rgba(34,211,238,0.9), rgba(168,85,247,0.45), transparent 72%)',
          }}
        />
      )}

      {/* Head Cosmetic (Solar Halo / Sovereign Crown / Demon Horns) */}
      {(hasHalo || hasCrown || hasHorns) && (
        <div className="absolute left-1/2 top-[13%] -translate-x-1/2 pointer-events-none z-20 mascot-float">
          {hasHalo ? (
            <svg width="84" height="28" viewBox="0 0 84 28">
              <ellipse cx="42" cy="14" rx="34" ry="8" fill="none" stroke="#fbbf24" strokeWidth="4" />
              <ellipse cx="42" cy="14" rx="34" ry="8" fill="none" stroke="#fff7ed" strokeWidth="1.4" />
            </svg>
          ) : hasCrown ? (
            <svg width="64" height="36" viewBox="0 0 64 36">
              <path d="M6 30 L10 10 L22 20 L32 4 L42 20 L54 10 L58 30 Z" fill="#fbbf24" stroke="#fff" strokeWidth="1.4" />
            </svg>
          ) : (
            <svg width="78" height="34" viewBox="0 0 78 34">
              <path d="M18 30 Q6 14 14 2 Q18 14 26 24 Z" fill="#dc2626" stroke="#fb923c" strokeWidth="1.5" />
              <path d="M60 30 Q72 14 64 2 Q60 14 52 24 Z" fill="#dc2626" stroke="#fb923c" strokeWidth="1.5" />
            </svg>
          )}
        </div>
      )}

      {/* Orbiting Floating Pet Wisp */}
      {hasFloatingPet && (
        <div className="absolute right-4 top-[30%] pointer-events-none z-20 mascot-float">
          <div className="w-7 h-7 rounded-full bg-cyan-400/25 border border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.85)] flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
          </div>
        </div>
      )}

      {showPedestal && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none">
          <svg width={Math.min(280, width * 0.78)} height="64" viewBox="0 0 280 64" fill="none" className="pedestal-glow block">
            <defs>
              <radialGradient id="abyssPedestalGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff6b2b" stopOpacity="0.42" />
                <stop offset="55%" stopColor="#dc2626" stopOpacity="0.20" />
                <stop offset="100%" stopColor="#ff6b2b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="140" cy="34" rx="132" ry="24" fill="url(#abyssPedestalGlow)" />
            <ellipse cx="140" cy="32" rx="116" ry="20" stroke="#ff6b2b" strokeOpacity="0.88" strokeWidth="2.2" />
            <ellipse cx="140" cy="32" rx="90" ry="14" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1.2" />
            <ellipse cx="140" cy="39" rx="116" ry="20" stroke="#ef4444" strokeOpacity="0.28" strokeWidth="1" />
          </svg>
        </div>
      )}
      {webglError ? (
        <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 text-xs">
          <div className="w-24 h-24 rounded-2xl border border-orange-500/40 bg-[#1a1011] flex items-center justify-center text-orange-300 font-bold mb-2">
            3D Skin
          </div>
          <span>Drag preview requires WebGL</span>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="relative z-10 cursor-grab active:cursor-grabbing"
          title="Drag to rotate 360°"
        />
      )}
    </div>
  )
}
