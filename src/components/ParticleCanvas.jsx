import { useEffect, useRef } from 'react'

export default function ParticleCanvas({ effect = 'ABYSS_EMBERS' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || effect === 'OFF') return
    const ctx = canvas.getContext('2d')
    let rafId = null
    const syncSize = () => {
      width = canvas.width = canvas.clientWidth || window.innerWidth
      height = canvas.height = canvas.clientHeight || window.innerHeight
    }
    let width = (canvas.width = canvas.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.clientHeight || window.innerHeight)

    const onResize = () => syncSize()
    window.addEventListener('resize', onResize)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    ro?.observe(canvas)

    const rand = (min, max) => Math.random() * (max - min) + min
    const count =
      effect === 'RAIN' ? 95 :
      effect === 'STARFIELD' ? 110 :
      effect === 'SNOW' ? 75 :
      effect === 'ABYSS_EMBERS' ? 58 :
      effect === 'FIREFLIES' ? 42 :
      effect === 'HEARTS' ? 28 :
      effect === 'BATS' ? 14 : 0

    const particles = Array.from({ length: count }, () => ({
      x: rand(0, width),
      y: rand(0, height),
      r: rand(1.1, effect === 'SNOW' ? 3.2 : effect === 'ABYSS_EMBERS' ? 2.8 : 2.2),
      vx: effect === 'RAIN' ? -2.2 : rand(-0.45, 0.45),
      vy:
        effect === 'RAIN' ? rand(9, 15) :
        effect === 'SNOW' ? rand(0.6, 1.8) :
        effect === 'ABYSS_EMBERS' ? rand(-1.3, -0.45) :
        effect === 'HEARTS' ? rand(-1.0, -0.4) :
        effect === 'BATS' ? rand(-0.3, 0.3) :
        rand(-0.2, 0.2),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.35, 0.92),
      color:
        effect === 'ABYSS_EMBERS'
          ? ['#fb923c', '#f97316', '#ef4444', '#fbbf24'][Math.floor(Math.random() * 4)]
          : effect === 'FIREFLIES'
          ? ['#fde047', '#f59e0b', '#fb923c'][Math.floor(Math.random() * 3)]
          : effect === 'HEARTS'
          ? ['#fb7185', '#f472b6', '#e879f9'][Math.floor(Math.random() * 3)]
          : '#ffffff',
    }))

    // Shooting meteors for Starfield
    const meteors = []
    // Fireworks bursts
    const sparks = []
    let timer = 0

    const drawHeart = (x, y, s, color, a) => {
      ctx.save()
      ctx.globalAlpha = a
      ctx.fillStyle = color
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.moveTo(0, s * 0.4)
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.1, 0, -s * 0.35)
      ctx.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.4, 0, s * 0.4)
      ctx.fill()
      ctx.restore()
    }

    const render = () => {
      timer++
      ctx.clearRect(0, 0, width, height)

      if (effect === 'FIREWORKS') {
        if (timer % 55 === 0) {
          const cx = rand(width * 0.15, width * 0.85)
          const cy = rand(height * 0.12, height * 0.48)
          const palette = ['#fb923c', '#ef4444', '#facc15', '#f472b6', '#22d3ee']
          const c = palette[Math.floor(Math.random() * palette.length)]
          for (let i = 0; i < 32; i++) {
            const ang = (Math.PI * 2 * i) / 32 + rand(-0.08, 0.08)
            const spd = rand(1.4, 4.2)
            sparks.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, color: c })
          }
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i]
          s.x += s.vx
          s.y += s.vy
          s.vy += 0.045
          s.life -= 0.016
          if (s.life <= 0) {
            sparks.splice(i, 1)
            continue
          }
          ctx.globalAlpha = s.life
          ctx.fillStyle = s.color
          ctx.beginPath()
          ctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }

      if (effect === 'STARFIELD' && timer % 90 === 0) {
        meteors.push({ x: rand(width * 0.1, width * 0.9), y: rand(0, height * 0.3), vx: -8.5, vy: 4.5, life: 1 })
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life -= 0.025
        if (m.life <= 0) {
          meteors.splice(i, 1)
          continue
        }
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9)
        grad.addColorStop(0, `rgba(103, 232, 249, ${m.life})`)
        grad.addColorStop(1, 'rgba(34, 211, 238, 0)')
        ctx.strokeStyle = grad
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9)
        ctx.stroke()
      }

      for (const p of particles) {
        p.phase += 0.028
        if (effect === 'SNOW') {
          p.x += Math.sin(p.phase) * 0.55
          p.y += p.vy
          if (p.y > height + 8) { p.y = -8; p.x = rand(0, width) }
          ctx.globalAlpha = p.alpha * 0.85
          ctx.fillStyle = '#e0f2fe'
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else if (effect === 'RAIN') {
          p.x += p.vx
          p.y += p.vy
          if (p.y > height + 20) { p.y = -20; p.x = rand(0, width + 120) }
          ctx.globalAlpha = 0.28
          ctx.strokeStyle = '#67e8f9'
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + p.vx * 1.8, p.y + p.vy * 1.4)
          ctx.stroke()
        } else if (effect === 'ABYSS_EMBERS') {
          p.x += Math.sin(p.phase) * 0.65 + p.vx * 0.3
          p.y += p.vy
          if (p.y < -10) { p.y = height + 10; p.x = rand(0, width) }
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4)
          glow.addColorStop(0, p.color)
          glow.addColorStop(1, 'transparent')
          ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 1.5))
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2)
          ctx.fill()
        } else if (effect === 'STARFIELD') {
          const tw = 0.3 + 0.7 * Math.abs(Math.sin(p.phase))
          ctx.globalAlpha = tw * p.alpha
          ctx.fillStyle = p.phase % 1 > 0.75 ? '#a5f3fc' : '#ffffff'
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2)
          ctx.fill()
        } else if (effect === 'FIREFLIES') {
          p.x += Math.cos(p.phase * 0.7) * 0.7
          p.y += Math.sin(p.phase * 0.9) * 0.6
          if (p.x < 0) p.x = width; if (p.x > width) p.x = 0
          if (p.y < 0) p.y = height; if (p.y > height) p.y = 0
          const a = 0.2 + 0.8 * Math.abs(Math.sin(p.phase))
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 12)
          g.addColorStop(0, p.color)
          g.addColorStop(1, 'transparent')
          ctx.globalAlpha = a * 0.85
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(p.x, p.y, 12, 0, Math.PI * 2)
          ctx.fill()
        } else if (effect === 'HEARTS') {
          p.x += Math.sin(p.phase) * 0.5
          p.y += p.vy
          if (p.y < -20) { p.y = height + 20; p.x = rand(0, width) }
          drawHeart(p.x, p.y, 7 + p.r, p.color, p.alpha * 0.75)
        } else if (effect === 'BATS') {
          p.x += 1.4 + p.vx
          p.y += Math.sin(p.phase * 2) * 1.1
          if (p.x > width + 30) { p.x = -30; p.y = rand(40, height * 0.65) }
          const flap = Math.sin(p.phase * 8) * 6
          ctx.globalAlpha = 0.7
          ctx.strokeStyle = '#c4b5fd'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(p.x - 10, p.y + flap)
          ctx.quadraticCurveTo(p.x - 4, p.y - 6, p.x, p.y)
          ctx.quadraticCurveTo(p.x + 4, p.y - 6, p.x + 10, p.y + flap)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      window.removeEventListener('resize', onResize)
      ro?.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [effect])

  if (effect === 'OFF') return null
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
      aria-hidden="true"
    />
  )
}
