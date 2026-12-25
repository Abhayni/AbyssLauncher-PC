import { useEffect, useRef, useState } from 'react'
import * as skinview3d from 'skinview3d'
import * as THREE from 'three'
import { CAPE_PRESETS } from '../data/presets'

function buildDefaultSkinDataUrl() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')
  // Obsidian Magma Knight default skin matching the Abyss Magma aesthetic
  ctx.clearRect(0, 0, 64, 64)
  // Head base (dark obsidian helmet)
  const paintBox = (ox, oy, w, h, d, fill) => {
    ctx.fillStyle = fill
    ctx.fillRect(ox + d, oy, w, d)
    ctx.fillRect(ox + d + w, oy, w, d)
    ctx.fillRect(ox, oy + d, d * 2 + w * 2, h)
  }
  paintBox(0, 0, 8, 8, 8, '#191418')
  // Glowing crimson visor eyes + brow gem
  ctx.fillStyle = '#0c080a'; ctx.fillRect(11, 12, 2, 4)
  ctx.fillStyle = '#ef4444'; ctx.fillRect(9, 12, 2, 1); ctx.fillRect(13, 12, 2, 1); ctx.fillRect(11, 9, 2, 2)
  ctx.fillStyle = '#fb923c'; ctx.fillRect(9, 12, 1, 1); ctx.fillRect(14, 12, 1, 1)
  // Torso (charcoal plate with glowing molten veins)
  paintBox(16, 16, 8, 12, 4, '#1c161b')
  ctx.fillStyle = '#ef4444'; ctx.fillRect(21, 21, 2, 2); ctx.fillRect(24, 22, 2, 1); ctx.fillRect(22, 24, 1, 3); ctx.fillRect(25, 25, 2, 2)
  ctx.fillStyle = '#fb923c'; ctx.fillRect(22, 21, 1, 1); ctx.fillRect(23, 25, 1, 1); ctx.fillRect(20, 23, 1, 1)
  // Arms with flaming molten gauntlets
  const paintArm = (ox, oy) => {
    paintBox(ox, oy, 4, 12, 4, '#1d181c')
    ctx.fillStyle = '#dc2626'; ctx.fillRect(ox, oy + 10, 16, 3)
    ctx.fillStyle = '#fb923c'; ctx.fillRect(ox, oy + 12, 16, 3)
    ctx.fillStyle = '#fde047'; ctx.fillRect(ox + 1, oy + 14, 14, 2)
    ctx.fillStyle = '#ef4444'; ctx.fillRect(ox + 5, oy + 7, 2, 2); ctx.fillRect(ox + 9, oy + 8, 1, 2)
  }
  paintArm(40, 16)
  paintArm(32, 48)
  // Legs with magma boots
  const paintLeg = (ox, oy) => {
    paintBox(ox, oy, 4, 12, 4, '#181316')
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(ox, oy + 10, 16, 2)
    ctx.fillStyle = '#f97316'; ctx.fillRect(ox, oy + 12, 16, 3)
    ctx.fillStyle = '#fde047'; ctx.fillRect(ox, oy + 14, 16, 2)
    ctx.fillStyle = '#ef4444'; ctx.fillRect(ox + 6, oy + 7, 1, 3); ctx.fillRect(ox + 10, oy + 6, 1, 3)
  }
  paintLeg(0, 16)
  paintLeg(16, 48)
  return c.toDataURL('image/png')
}

function makeWingCanvasTexture(wingId) {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 28
  const ctx = c.getContext('2d')
  const img = new Image()
  const path = `./assets/cosmetics/${wingId}.png`
  const tex = new THREE.Texture(c)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.colorSpace = THREE.SRGBColorSpace
  // Fallback procedural paint while PNG loads
  const grad = ctx.createLinearGradient(0, 0, 32, 28)
  if (wingId.includes('dragon_abyss')) { grad.addColorStop(0, '#00e5ff'); grad.addColorStop(0.5, '#7e22ce'); grad.addColorStop(1, '#120820') }
  else if (wingId.includes('angel')) { grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.6, '#bae6fd'); grad.addColorStop(1, '#a78bfa') }
  else if (wingId.includes('demon')) { grad.addColorStop(0, '#fb7185'); grad.addColorStop(0.5, '#e11d48'); grad.addColorStop(1, '#1a0618') }
  else if (wingId.includes('cyber')) { grad.addColorStop(0, '#fef08a'); grad.addColorStop(0.5, '#f97316'); grad.addColorStop(1, '#0c192c') }
  else { grad.addColorStop(0, '#fde047'); grad.addColorStop(0.45, '#f97316'); grad.addColorStop(1, '#7f1d1d') }
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(31, 16); ctx.lineTo(20, 5); ctx.lineTo(1, 1); ctx.lineTo(6, 15); ctx.lineTo(12, 24); ctx.lineTo(22, 21); ctx.closePath()
  ctx.fill()
  tex.needsUpdate = true
  // Load crisp single left half of our generated wing pair PNG
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    ctx.clearRect(0, 0, 32, 28)
    ctx.drawImage(img, 0, 0, img.width / 2, img.height, 0, 0, 32, 28)
    tex.needsUpdate = true
  }
  img.src = path
  return tex
}

function build3DAttachments(equipped) {
  const eq = equipped || {}
  const bodyGroup = new THREE.Group()
  const headGroup = new THREE.Group()
  const animState = { leftWing: null, rightWing: null, halo: null, crown: null, pet: null, petLW: null, petRW: null, auraRing: null }

  // 1. REAL 3D FLAPPING WINGS (anchored to player torso back!)
  if (eq.wings) {
    const tex = makeWingCanvasTexture(eq.wings)
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
    const wingGeo = new THREE.PlaneGeometry(24, 21)

    const leftPivot = new THREE.Group()
    leftPivot.position.set(-2, 3, -2.5)
    const leftMesh = new THREE.Mesh(wingGeo, mat)
    leftMesh.position.set(-11, 2, 0)
    leftPivot.add(leftMesh)

    const rightPivot = new THREE.Group()
    rightPivot.position.set(2, 3, -2.5)
    const rightMesh = new THREE.Mesh(wingGeo, mat)
    rightMesh.position.set(11, 2, 0)
    rightMesh.scale.x = -1
    rightPivot.add(rightMesh)

    bodyGroup.add(leftPivot, rightPivot)
    animState.leftWing = leftPivot
    animState.rightWing = rightPivot
  }

  // 2. REAL 3D TWIN KATANAS (crossed behind torso!)
  if (eq.back) {
    const kGroup = new THREE.Group()
    kGroup.position.set(0, 1, -2.8)
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7, roughness: 0.2 })
    const hiltMat = new THREE.MeshStandardMaterial({ color: 0x18131a, roughness: 0.6 })
    const guardMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
    for (const side of [-1, 1]) {
      const sword = new THREE.Group()
      sword.rotation.z = side * 0.74
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.1, 20, 0.5), bladeMat)
      const guard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.1), guardMat)
      guard.position.y = 5.5
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5, 0.8), hiltMat)
      hilt.position.y = 8.4
      sword.add(blade, guard, hilt)
      kGroup.add(sword)
    }
    bodyGroup.add(kGroup)
  }

  // 3. REAL 3D HEAD COSMETICS (Halo / Crown / Curved Obsidian Shadow Horns!)
  if (eq.head) {
    if (eq.head.includes('halo')) {
      const halo = new THREE.Group()
      halo.position.set(0, 11.4, 0)
      const segs = 12
      const r = 5.2
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2
        const hot = i % 2 === 0
        const mat = new THREE.MeshStandardMaterial({
          color: hot ? 0xfde047 : 0xf97316,
          emissive: hot ? 0xfbbf24 : 0xea580c,
          emissiveIntensity: 1.0,
          roughness: 0.2,
        })
        const seg = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.05, 1.35), mat)
        seg.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
        seg.rotation.y = -a + Math.PI / 2
        halo.add(seg)
      }
      headGroup.add(halo)
      animState.halo = halo
    } else if (eq.head.includes('crown')) {
      const crown = new THREE.Group()
      crown.position.set(0, 9.8, 0)
      const mat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.7, roughness: 0.25 })
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const p = new THREE.Group()
        p.rotation.y = a
        const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4, 0.9), mat)
        base.position.set(0, 0, 3.8)
        const spike = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.9), mat)
        spike.position.set(0, 1.6, 3.8)
        p.add(base, spike)
        crown.add(p)
      }
      headGroup.add(crown)
      animState.crown = crown
    } else if (eq.head.includes('horns')) {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2234, roughness: 0.55 })
      const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x524664, roughness: 0.45 })
      for (const side of [-1, 1]) {
        const h1 = new THREE.Group()
        h1.position.set(side * 4.2, 7.2, 0)
        h1.rotation.z = side * -0.46
        h1.rotation.x = 0.2
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 2.0), darkMat)
        s1.position.y = 1.4
        const h2 = new THREE.Group()
        h2.position.set(0, 2.8, 0)
        h2.rotation.z = side * 0.3
        h2.rotation.x = 0.15
        const s2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.8, 1.5), ridgeMat)
        s2.position.y = 1.3
        const h3 = new THREE.Group()
        h3.position.set(0, 2.5, 0)
        h3.rotation.z = side * 0.48
        const s3 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.4, 1.0), darkMat)
        s3.position.y = 1.1
        h3.add(s3); h2.add(s2, h3); h1.add(s1, h2)
        headGroup.add(h1)
      }
    }
  }

  // 4. REAL 3D ORBITING & FLAPPING PET (Ember Phoenix / Dragon / Wolf / Wisp!)
  const petId = eq.shoulder_pet || eq.floating_pet
  if (petId) {
    const pet = new THREE.Group()
    pet.position.set(11, 10.5, 1)
    if (petId.includes('wisp')) {
      const orb = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 3.4, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x22d3ee, emissiveIntensity: 1.0 })
      )
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.35, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, emissiveIntensity: 1.0 })
      )
      ring.rotation.x = Math.PI / 2.6
      pet.add(orb, ring)
    } else {
      const isPhoenix = petId.includes('phoenix')
      const isDragon = petId.includes('dragon')
      const colMain = isPhoenix ? 0xf97316 : isDragon ? 0x7e22ce : 0x3b82f6
      const colHot = isPhoenix ? 0xfde047 : isDragon ? 0xec4899 : 0x22d3ee
      const bodyMat = new THREE.MeshStandardMaterial({ color: colMain, emissive: colMain, emissiveIntensity: isPhoenix ? 0.65 : 0.25 })
      const hotMat = new THREE.MeshStandardMaterial({ color: colHot, emissive: colHot, emissiveIntensity: isPhoenix ? 0.85 : 0.45 })
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.8, 3.6), bodyMat)
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), hotMat)
      head.position.set(0, 2.2, 1.4)
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 1.8), bodyMat)
      crest.position.set(0, 4.0, 0.9)
      const beak = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.4), new THREE.MeshBasicMaterial({ color: 0xfff7ed }))
      beak.position.set(0, 1.8, 3.2)
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 4.0), hotMat)
      tail.position.set(0, -0.4, -3.2); tail.rotation.x = 0.4
      const lPivot = new THREE.Group(); lPivot.position.set(-1.5, 0.6, 0)
      const lW = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 2.6), hotMat); lW.position.x = -2.2
      lPivot.add(lW)
      const rPivot = new THREE.Group(); rPivot.position.set(1.5, 0.6, 0)
      const rW = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 2.6), hotMat); rW.position.x = 2.2
      rPivot.add(rW)
      pet.add(body, head, crest, beak, tail, lPivot, rPivot)
      animState.petLW = lPivot
      animState.petRW = rPivot
    }
    bodyGroup.add(pet)
    animState.pet = pet
  }

  // 5. REAL 3D SWIRLING AURA RING around waist
  if (eq.aura) {
    const isInfernal = /infernal|magma|solar|fire/i.test(eq.aura)
    const auraColor = isInfernal ? 0xff6b2b : 0x22d3ee
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(9.2, 0.32, 6, 36),
      new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.72 })
    )
    ring.rotation.x = Math.PI / 2.15
    ring.position.y = -4
    bodyGroup.add(ring)
    animState.auraRing = ring
  }

  return { bodyGroup, headGroup, animState }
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
  const attachRef = useRef(null)
  const animStateRef = useRef({})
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
      viewer.playerObject.rotation.y = -0.35
      viewer.globalLight.intensity = 2.6
      viewer.cameraLight.intensity = 1.25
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
    const eqCape = equipped?.cape
    const eqPreset = eqCape === 'cape_abyss_vortex' ? 'abyss_vortex' : eqCape === 'cape_abyss_void' ? 'abyss_void' : null
    const presetObj = CAPE_PRESETS.find((c) => c.id === (customCapeData ? 'custom' : (eqPreset || capePreset)))
    const capeUrl = !showCape ? null : (customCapeData || presetObj?.url || null)
    if (capeUrl) viewer.loadCape(capeUrl)
    else viewer.loadCape(null)
  }, [capePreset, customCapeData, showCape, equipped?.cape])

  // Mount real 3D animated attachments directly inside playerObject so dragging rotates EVERYTHING in 3D!
  const equipKey = JSON.stringify({
    w: equipped?.wings || '',
    h: equipped?.head || '',
    b: equipped?.back || '',
    p: equipped?.shoulder_pet || equipped?.floating_pet || '',
    a: equipped?.aura || '',
  })

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer?.playerObject) return
    // Clean old attachments
    if (attachRef.current) {
      const { bodyGroup, headGroup } = attachRef.current
      bodyGroup.parent?.remove(bodyGroup)
      headGroup.parent?.remove(headGroup)
      attachRef.current = null
    }
    const built = build3DAttachments(equipped)
    const bodyAnchor = viewer.playerObject.skin?.body || viewer.playerObject
    const headAnchor = viewer.playerObject.skin?.head || viewer.playerObject
    bodyAnchor.add(built.bodyGroup)
    headAnchor.add(built.headGroup)
    attachRef.current = built
    animStateRef.current = built.animState

    return () => {
      built.bodyGroup.parent?.remove(built.bodyGroup)
      built.headGroup.parent?.remove(built.headGroup)
    }
  }, [equipKey, width, height, zoom])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    if (characterAnim) {
      viewer.animation = new skinview3d.IdleAnimation()
      viewer.animation.speed = 0.85
    } else {
      viewer.animation = null
    }
  }, [characterAnim])

  // Real-time 60fps animation loop for wings flapping, halo rotating, phoenix bobbing & aura pulsing
  useEffect(() => {
    let raf = null
    const start = performance.now()
    const tick = (now) => {
      const t = (now - start) * 0.001
      const s = animStateRef.current
      if (s.leftWing && s.rightWing) {
        const flap = Math.sin(t * 2.8) * 0.24
        s.leftWing.rotation.y = 0.34 + flap
        s.rightWing.rotation.y = -0.34 - flap
      }
      if (s.halo) {
        s.halo.rotation.y = t * 1.15
        s.halo.position.y = 11.4 + Math.sin(t * 2.6) * 0.65
      }
      if (s.crown) {
        s.crown.rotation.y = t * 0.75
        s.crown.position.y = 9.8 + Math.sin(t * 2.2) * 0.45
      }
      if (s.pet) {
        s.pet.position.y = 10.5 + Math.sin(t * 3.1) * 1.15
        s.pet.rotation.y = -0.25 + Math.sin(t * 1.4) * 0.22
      }
      if (s.petLW && s.petRW) {
        const pf = Math.sin(t * 11.0) * 0.55
        s.petLW.rotation.z = pf + 0.22
        s.petRW.rotation.z = -pf - 0.22
      }
      if (s.auraRing) {
        s.auraRing.rotation.z = t * 1.4
        s.auraRing.position.y = -4 + Math.sin(t * 2.2) * 2.8
      }
      if (!capeAnim && viewerRef.current?.playerObject?.cape) {
        viewerRef.current.playerObject.cape.rotation.x = 0.16
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { if (raf) cancelAnimationFrame(raf) }
  }, [capeAnim])

  return (
    <div className="relative flex flex-col items-center justify-end" style={{ width, height }}>
      {/* Volcanic Magma Rock Pedestal (matching reference image!) */}
      {showPedestal && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-none z-0">
          <svg width={Math.min(310, width * 0.9)} height="88" viewBox="0 0 320 90" fill="none" className="pedestal-glow block">
            <defs>
              <radialGradient id="lavaCoreGlow" cx="50%" cy="38%" r="50%">
                <stop offset="0%" stopColor="#ff7b24" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#dc2626" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ff5722" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="rockFace" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2d2324" />
                <stop offset="100%" stopColor="#120b0c" />
              </linearGradient>
            </defs>
            <ellipse cx="160" cy="40" rx="152" ry="30" fill="url(#lavaCoreGlow)" />
            {/* Cracked obsidian cliff base */}
            <polygon points="48,36 272,36 292,68 242,84 82,84 28,68" fill="url(#rockFace)" stroke="#3e2723" strokeWidth="1.5" />
            <ellipse cx="160" cy="36" rx="116" ry="20" fill="#231a1b" stroke="#ff6b2b" strokeOpacity="0.72" strokeWidth="2" />
            {/* Glowing lava veins across pedestal top & cliff */}
            <path d="M98 34 L132 39 L160 32 L192 40 L226 33" stroke="#ff6b2b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M126 39 L116 56 L108 78 M160 36 L160 60 L152 82 M194 40 L204 60 L214 78" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" />
            <path d="M126 39 L116 56 L108 78 M160 36 L160 60 L152 82 M194 40 L204 60 L214 78" stroke="#fde047" strokeWidth="1.1" strokeLinecap="round" />
            <ellipse cx="160" cy="36" rx="76" ry="11" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1.2" />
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
          title="Drag to rotate 360° — Real 3D wings, halo, horns & phoenix!"
        />
      )}
    </div>
  )
}
