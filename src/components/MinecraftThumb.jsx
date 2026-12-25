import { useEffect, useRef } from 'react'

/**
 * Renders a crisp pixelated Minecraft head avatar (base face + hat overlay)
 * from a standard 64x64 or 64x32 skin sheet.
 */
export function SkinAvatar({ dataUrl, size = 40, className = '', fallbackText = 'MC' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!dataUrl || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let alive = true
    const img = new Image()
    img.onload = () => {
      if (!alive) return
      ctx.clearRect(0, 0, 16, 16)
      ctx.imageSmoothingEnabled = false
      const scaleX = img.width / 64
      const scaleY = img.height / (img.height === img.width / 2 ? 32 : 64)
      // Face base UV: (8,8) 8x8
      ctx.drawImage(img, 8 * scaleX, 8 * scaleY, 8 * scaleX, 8 * scaleY, 0, 0, 16, 16)
      // Hat overlay UV: (40,8) 8x8
      ctx.drawImage(img, 40 * scaleX, 8 * scaleY, 8 * scaleX, 8 * scaleY, 0, 0, 16, 16)
    }
    img.src = dataUrl
    return () => { alive = false }
  }, [dataUrl])

  if (!dataUrl) {
    return (
      <div
        className={`flex items-center justify-center font-extrabold text-cyan-200 bg-gradient-to-br from-slate-700 to-slate-900 ${className}`}
        style={{ width: size, height: size }}
      >
        {fallbackText}
      </div>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      width={16}
      height={16}
      className={className}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
    />
  )
}

/**
 * Renders a crisp pixelated Minecraft cape front preview (UV x=1, y=1, w=10, h=16)
 * from a standard 64x32 (or scaled HD) cape sheet.
 */
export function CapeThumb({ url, width = 34, height = 54, className = '', fallbackColor = '#334155' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!url || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let alive = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!alive) return
      ctx.clearRect(0, 0, 10, 16)
      ctx.imageSmoothingEnabled = false
      const sx = img.width / 64
      const sy = img.height / 32
      // Check if sheet matches 2:1 cape layout; otherwise draw full image centered
      if (img.width >= 20 && Math.abs(img.width / img.height - 2) < 0.15) {
        ctx.drawImage(img, 1 * sx, 1 * sy, 10 * sx, 16 * sy, 0, 0, 10, 16)
      } else {
        ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, 10, 16)
      }
    }
    img.src = url
    return () => { alive = false }
  }, [url])

  if (!url) {
    return (
      <div
        className={`rounded-md border border-white/15 ${className}`}
        style={{ width, height, background: fallbackColor }}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      width={10}
      height={16}
      className={`rounded-md border border-white/20 ${className}`}
      style={{ width, height, imageRendering: 'pixelated' }}
    />
  )
}
