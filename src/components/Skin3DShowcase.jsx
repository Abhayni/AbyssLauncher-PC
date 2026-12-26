import { useEffect, useRef, useState } from 'react'
import * as skinview3d from 'skinview3d'
import * as THREE from 'three'
import { CAPE_PRESETS } from '../data/presets'

function buildDefaultSkinDataUrl() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 64, 64)
  const paintBox = (ox, oy, w, h, d, fill) => {
    ctx.fillStyle = fill
    ctx.fillRect(ox + d, oy, w, d)
    ctx.fillRect(ox + d + w, oy, w, d)
    ctx.fillRect(ox, oy + d, d * 2 + w * 2, h)
  }
  paintBox(0, 0, 8, 8, 8, '#191418')
  ctx.fillStyle = '#0c080a'; ctx.fillRect(11, 12, 2, 4)
  ctx.fillStyle = '#ef4444'; ctx.fillRect(9, 12, 2, 1); ctx.fillRect(13, 12, 2, 1); ctx.fillRect(11, 9, 2, 2)
  ctx.fillStyle = '#fb923c'; ctx.fillRect(9, 12, 1, 1); ctx.fillRect(14, 12, 1, 1)
  paintBox(16, 16, 8, 12, 4, '#1c161b')
  ctx.fillStyle = '#ef4444'; ctx.fillRect(21, 21, 2, 2); ctx.fillRect(24, 22, 2, 1); ctx.fillRect(22, 24, 1, 3); ctx.fillRect(25, 25, 2, 2)
  ctx.fillStyle = '#fb923c'; ctx.fillRect(22, 21, 1, 1); ctx.fillRect(23, 25, 1, 1); ctx.fillRect(20, 23, 1, 1)
  const paintArm = (ox, oy) => {
    paintBox(ox, oy, 4, 12, 4, '#1d181c')
    ctx.fillStyle = '#dc2626'; ctx.fillRect(ox, oy + 10, 16, 3)
    ctx.fillStyle = '#fb923c'; ctx.fillRect(ox, oy + 12, 16, 3)
    ctx.fillStyle = '#fde047'; ctx.fillRect(ox + 1, oy + 14, 14, 2)
    ctx.fillStyle = '#ef4444'; ctx.fillRect(ox + 5, oy + 7, 2, 2); ctx.fillRect(ox + 9, oy + 8, 1, 2)
  }
  paintArm(40, 16)
  paintArm(32, 48)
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

// Live animated swirling magma cape texture (for Abyss Vortex Cape!)
function createVortexCapeCanvas() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 32
  const ctx = c.getContext('2d')
  return { canvas: c, ctx }
}

function paintVortexCapeFrame(ctx, t) {
  ctx.clearRect(0, 0, 64, 32)
  const paintFace = (x0, y0, w = 10, h = 16) => {
    const cx = w * 0.5
    const cy = h * 0.52
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x + 0.5 - cx) / 5.0
        const dy = (y + 0.5 - cy) / 6.6
        const dist = Math.hypot(dx, dy)
        const ang = Math.atan2(dy, dx)
        const swirl = Math.sin(ang * 2.0 + dist * 6.0 - t * 3.4) * 0.5 + 0.5
        if (x === 0 || x === w - 1 || y === 0 || y === h - 1) {
          ctx.fillStyle = (Math.floor(x + y + t * 4) % 3 === 0) ? '#ff7b24' : '#7f1d1d'
        } else if (dist < 0.28) {
          ctx.fillStyle = swirl > 0.5 ? '#fff7b2' : '#fde047'
        } else if (dist < 0.92) {
          const v = dist * 0.65 + (1 - swirl) * 0.45
          ctx.fillStyle = v < 0.38 ? '#fbbf24' : v < 0.62 ? '#f97316' : v < 0.84 ? '#dc2626' : '#450a0a'
        } else {
          ctx.fillStyle = '#1c070a'
        }
        ctx.fillRect(x0 + x, y0 + y, 1, 1)
      }
    }
  }
  paintFace(1, 1, 10, 16)
  paintFace(12, 1, 10, 16)
}

function makeWingPalette(wingId = '') {
  if (wingId.includes('sakura')) {
    return { bone: 0x3b0d24, membrane: 0xf472b6, emissive: 0xec4899, tip: 0xfce7f3 }
  }
  if (wingId.includes('toxic')) {
    return { bone: 0x061a0e, membrane: 0x22c55e, emissive: 0x4ade80, tip: 0xbef264 }
  }
  if (wingId.includes('blood_moon')) {
    return { bone: 0x1a0408, membrane: 0xbe123c, emissive: 0xe11d48, tip: 0xfda4af }
  }
  if (wingId.includes('butterfly') || wingId.includes('aurora')) {
    return { bone: 0x0b1d2e, membrane: 0x0d9488, emissive: 0x818cf8, tip: 0xfde68a }
  }
  if (wingId.includes('mechanical') || wingId.includes('gear')) {
    return { bone: 0x1e293b, membrane: 0x475569, emissive: 0xd97706, tip: 0xfde047 }
  }
  if (wingId.includes('phoenix')) {
    return { bone: 0x3b0d0a, membrane: 0xf97316, emissive: 0xfb923c, tip: 0xfef08a }
  }
  if (wingId.includes('dragon_abyss') || wingId.includes('galaxy') || wingId.includes('ender')) {
    return { bone: 0x160d2b, membrane: 0x6d28d9, emissive: 0x00e5ff, tip: 0x67e8f9 }
  }
  if (wingId.includes('angel') || wingId.includes('ice') || wingId.includes('crystal')) {
    return { bone: 0xe0f2fe, membrane: 0xbae6fd, emissive: 0x38bdf8, tip: 0xffffff }
  }
  if (wingId.includes('demon') || wingId.includes('shadow') || wingId.includes('nether')) {
    return { bone: 0x1b0710, membrane: 0xbe123c, emissive: 0xf43f5e, tip: 0xfb7185 }
  }
  if (wingId.includes('cyber')) {
    return { bone: 0x1e293b, membrane: 0xf97316, emissive: 0xfbbf24, tip: 0xfef08a }
  }
  // Inferno Dragon Wings (Hero Magma)
  return { bone: 0x2a0c0c, membrane: 0xea580c, emissive: 0xff5722, tip: 0xfde047 }
}

/**
 * Builds ultra-detailed multi-bone articulated 3D hero attachments:
 * - Inferno Dragon Wings: shoulder -> forearm -> wrist -> 4 finger ribs + glowing flame membranes + embers
 * - Ember Phoenix Pet: layered crest, articulated flapping wings, glowing eyes, curved flowing flame tail
 * - Magma Halo: counter-rotating inner + outer molten rings + 8 orbiting rune crystals
 * - Shadow Horns: 5-segment curved ribbed obsidian horns with glowing magma crack seams
 */
function buildHero3DAttachments(equipped) {
  const eq = equipped || {}
  const bodyGroup = new THREE.Group()
  const headGroup = new THREE.Group()
  const animState = {
    leftWing: null, rightWing: null,
    leftForearm: null, rightForearm: null,
    haloOuter: null, haloInner: null, haloRunes: null,
    crown: null,
    pet: null, petLW: null, petRW: null, petTail: null,
    auraRing: null, auraRing2: null,
  }

  // 1. MULTI-BONE ARTICULATED DRAGON WINGS
  if (eq.wings) {
    const pal = makeWingPalette(eq.wings)
    const boneMat = new THREE.MeshStandardMaterial({ color: pal.bone, roughness: 0.45, metalness: 0.2 })
    const memMat = new THREE.MeshStandardMaterial({
      color: pal.membrane, emissive: pal.emissive, emissiveIntensity: 0.72,
      transparent: true, opacity: 0.92, side: THREE.DoubleSide, roughness: 0.3,
    })
    const tipMat = new THREE.MeshStandardMaterial({
      color: pal.tip, emissive: pal.tip, emissiveIntensity: 1.15,
      side: THREE.DoubleSide, roughness: 0.2,
    })

    const buildWingSide = (side) => {
      const shoulder = new THREE.Group()
      shoulder.position.set(side * 2.2, 3.6, -2.4)

      // Upper arm bone (shoulder -> elbow)
      const armBone = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.35, 1.15), boneMat)
      armBone.position.set(side * 3.2, 1.8, 0)
      armBone.rotation.z = side * 0.46
      shoulder.add(armBone)

      // Forearm pivot (articulated bend!)
      const forearm = new THREE.Group()
      forearm.position.set(side * 6.0, 3.3, 0)

      const foreBone = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.15, 0.95), boneMat)
      foreBone.position.set(side * 4.4, 2.2, 0)
      foreBone.rotation.z = side * 0.34
      forearm.add(foreBone)

      // Wrist claw spike
      const claw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 0.85), tipMat)
      claw.position.set(side * 1.4, 2.2, 0)
      claw.rotation.z = side * -0.25
      forearm.add(claw)

      // 4 articulated wing finger struts + glowing membrane feathers
      const fingers = [
        { len: 11.5, ang: -0.26, mw: 5.2, mh: 6.8, x: 5.4, y: -1.8 },
        { len: 10.2, ang: -0.68, mw: 4.8, mh: 7.4, x: 3.4, y: -2.4 },
        { len: 8.6,  ang: -1.08, mw: 4.2, mh: 6.8, x: 1.4, y: -2.6 },
        { len: 6.5,  ang: -1.42, mw: 3.6, mh: 5.6, x: -0.4, y: -2.5 },
      ]
      fingers.forEach((f, idx) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(f.len, 0.65, 0.55), boneMat)
        rib.position.set(side * f.x, f.y, 0)
        rib.rotation.z = side * f.ang
        forearm.add(rib)

        const panel = new THREE.Mesh(new THREE.BoxGeometry(f.mw, f.mh, 0.16), idx % 2 === 0 ? memMat : tipMat)
        panel.position.set(side * (f.x * 0.88), f.y - 1.1, -0.05)
        panel.rotation.z = side * (f.ang * 0.65)
        forearm.add(panel)

        // Glowing flame tip shard at end of each finger
        const spark = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.45), tipMat)
        spark.position.set(side * (f.x + Math.cos(f.ang) * (f.len * 0.42)), f.y + Math.sin(f.ang) * (f.len * 0.42), 0)
        spark.rotation.z = side * (f.ang + 0.25)
        forearm.add(spark)
      })

      // Inner shoulder membrane
      const innerMem = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.6, 0.18), memMat)
      innerMem.position.set(side * 3.0, -1.6, -0.08)
      innerMem.rotation.z = side * 0.2
      shoulder.add(innerMem)

      shoulder.add(forearm)
      return { shoulder, forearm }
    }

    const left = buildWingSide(-1)
    const right = buildWingSide(1)
    bodyGroup.add(left.shoulder, right.shoulder)
    animState.leftWing = left.shoulder
    animState.rightWing = right.shoulder
    animState.leftForearm = left.forearm
    animState.rightForearm = right.forearm
  }

  // 2. BACK COSMETICS (Crimson Scythe / Inferno Jetpack / Dragon Backpack / Twin Katanas)
  if (eq.back) {
    const kGroup = new THREE.Group()
    kGroup.position.set(0, 1, -2.8)
    if (eq.back.includes('scythe')) {
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.4, metalness: 0.4 })
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.85, roughness: 0.2 })
      const edgeMat = new THREE.MeshBasicMaterial({ color: 0xfde047 })
      const scythe = new THREE.Group()
      scythe.rotation.z = -0.62
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.95, 28, 0.95), poleMat)
      const guard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 1.5), edgeMat)
      guard.position.set(-0.2, 11.8, 0)
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.2, 0.55), bladeMat)
      blade1.position.set(-5.2, 12.2, 0); blade1.rotation.z = 0.16
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.6, 0.48), bladeMat)
      blade2.position.set(-10.8, 9.6, 0); blade2.rotation.z = 0.72
      const edge = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.42, 0.62), edgeMat)
      edge.position.set(-5.2, 11.1, 0); edge.rotation.z = 0.16
      scythe.add(pole, guard, blade1, blade2, edge)
      kGroup.add(scythe)
    } else if (eq.back.includes('jetpack')) {
      const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.65 })
      const trim = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.5 })
      const core = new THREE.MeshBasicMaterial({ color: 0xfde047 })
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.9 })
      const plate = new THREE.Mesh(new THREE.BoxGeometry(7.6, 9.6, 2.6), metal)
      plate.position.set(0, 1.0, -0.4)
      const reactor = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.0, 1.2), core)
      reactor.position.set(0, 1.4, -1.7)
      kGroup.add(plate, reactor)
      for (const side of [-1, 1]) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 10.6, 10), metal)
        tank.position.set(side * 3.1, 0.5, -1.3)
        const band = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.1, 4.0), trim)
        band.position.set(side * 3.1, 3.0, -1.3)
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.1, 2.1, 10), metal)
        nozzle.position.set(side * 3.1, -5.6, -1.3)
        const jet = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6.2, 8), flameMat)
        jet.rotation.x = Math.PI
        jet.position.set(side * 3.1, -9.4, -1.3)
        kGroup.add(tank, band, nozzle, jet)
        if (side === -1) animState.jetL = jet
        else animState.jetR = jet
      }
    } else if (eq.back.includes('pack')) {
      const shell = new THREE.MeshStandardMaterial({ color: 0x1c131d, roughness: 0.5, metalness: 0.2 })
      const trim = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.45 })
      const gem = new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      const main = new THREE.Mesh(new THREE.BoxGeometry(8.2, 9.8, 4.0), shell)
      main.position.set(0, 0.8, -1.0)
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.2, 1.8), shell)
      pocket.position.set(0, -1.6, -3.2)
      const frame = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.9, 4.4), trim)
      frame.position.set(0, 5.2, -1.0)
      const emblem = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.8), gem)
      emblem.position.set(0, 2.4, -3.2)
      emblem.rotation.z = Math.PI / 4
      kGroup.add(main, pocket, frame, emblem)
    } else {
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.78, roughness: 0.2 })
      const hiltMat = new THREE.MeshStandardMaterial({ color: 0x18131a, roughness: 0.6 })
      const guardMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.6 })
      for (const side of [-1, 1]) {
        const sword = new THREE.Group()
        sword.rotation.z = side * 0.74
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.1, 20.5, 0.48), bladeMat)
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 19.5, 0.56), new THREE.MeshBasicMaterial({ color: 0xfde047 }))
        edge.position.x = side * 0.35
        const guard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 1.15), guardMat)
        guard.position.y = 5.6
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 0.8), hiltMat)
        hilt.position.y = 8.6
        sword.add(blade, edge, guard, hilt)
        kGroup.add(sword)
      }
    }
    bodyGroup.add(kGroup)
  }

  // 3. HEAD COSMETICS (Multi-Ring Rune Magma Halo / Sovereign Crown / Ribbed Curved Shadow Horns)
  if (eq.head) {
    if (eq.head.includes('halo')) {
      const outer = new THREE.Group()
      outer.position.set(0, 11.6, 0)
      const inner = new THREE.Group()
      inner.position.set(0, 11.6, 0)
      const runes = new THREE.Group()
      runes.position.set(0, 11.6, 0)

      // Outer 12-segment molten ring
      const segs = 12
      const rOut = 5.7
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2
        const hot = i % 2 === 0
        const mat = new THREE.MeshStandardMaterial({
          color: hot ? 0xfde047 : 0xf97316,
          emissive: hot ? 0xfbbf24 : 0xea580c,
          emissiveIntensity: 1.05, roughness: 0.2,
        })
        const seg = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.95, 1.2), mat)
        seg.position.set(Math.cos(a) * rOut, 0, Math.sin(a) * rOut)
        seg.rotation.y = -a + Math.PI / 2
        outer.add(seg)
      }

      // Inner counter-rotating thin rune ring
      const rIn = 4.0
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfff7ed : 0xfb923c })
        const seg = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.55), mat)
        seg.position.set(Math.cos(a) * rIn, 0.15, Math.sin(a) * rIn)
        seg.rotation.y = -a + Math.PI / 2
        inner.add(seg)
      }

      // 8 orbiting floating diamond rune shards
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const rune = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 1.35, 0.75),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : 0xff5722 })
        )
        rune.position.set(Math.cos(a) * 6.9, (i % 2 === 0 ? 0.65 : -0.45), Math.sin(a) * 6.9)
        rune.rotation.set(0.5, a, 0.5)
        runes.add(rune)
      }

      headGroup.add(outer, inner, runes)
      animState.haloOuter = outer
      animState.haloInner = inner
      animState.haloRunes = runes
    } else if (eq.head.includes('crown')) {
      const crown = new THREE.Group()
      crown.position.set(0, 9.8, 0)
      const mat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.75, roughness: 0.22 })
      const gemMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const p = new THREE.Group()
        p.rotation.y = a
        const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4, 0.9), mat)
        base.position.set(0, 0, 3.8)
        const spike = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 0.9), mat)
        spike.position.set(0, 1.75, 3.8)
        const gem = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 1.05), gemMat)
        gem.position.set(0, 0.2, 3.9)
        p.add(base, spike, gem)
        crown.add(p)
      }
      headGroup.add(crown)
      animState.crown = crown
    } else if (eq.head.includes('horns')) {
      // 5-segment curved ribbed obsidian Shadow Horns with glowing molten crack seams!
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1524, roughness: 0.45, metalness: 0.25 })
      const ribMat = new THREE.MeshStandardMaterial({ color: 0x3f3252, roughness: 0.35 })
      const crackMat = new THREE.MeshBasicMaterial({ color: 0xff5722 })
      for (const side of [-1, 1]) {
        let parent = new THREE.Group()
        parent.position.set(side * 4.1, 6.8, -0.3)
        headGroup.add(parent)
        const segSpecs = [
          { w: 2.1, h: 2.2, rz: -0.45, rx: 0.16 },
          { w: 1.85, h: 2.1, rz: 0.12, rx: 0.12 },
          { w: 1.55, h: 2.0, rz: 0.24, rx: 0.08 },
          { w: 1.25, h: 1.8, rz: 0.32, rx: 0.05 },
          { w: 0.9,  h: 1.7, rz: 0.38, rx: 0.0 },
        ]
        segSpecs.forEach((sp, i) => {
          const g = new THREE.Group()
          g.rotation.z = side * sp.rz
          g.rotation.x = sp.rx
          const block = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, sp.w), i % 2 === 0 ? darkMat : ribMat)
          block.position.y = sp.h * 0.5
          g.add(block)
          // Glowing magma fissure seam on front-inner edge
          if (i >= 1 && i <= 3) {
            const seam = new THREE.Mesh(new THREE.BoxGeometry(sp.w * 0.3, 0.32, sp.w * 1.06), crackMat)
            seam.position.set(side * -0.1, sp.h * 0.55, 0)
            g.add(seam)
          }
          parent.add(g)
          const next = new THREE.Group()
          next.position.set(0, sp.h * 0.88, 0)
          g.add(next)
          parent = next
        })
      }
    } else if (eq.head.includes('wizard')) {
      const brimMat = new THREE.MeshStandardMaterial({ color: 0x1e1033, roughness: 0.65 })
      const coneMat = new THREE.MeshStandardMaterial({ color: 0x2e1065, emissive: 0x581c87, emissiveIntensity: 0.35, roughness: 0.55 })
      const bandMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      const gemMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.9, 12), brimMat)
      brim.position.set(0, 7.8, 0)
      const band = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 1.3, 10), bandMat)
      band.position.set(0, 8.7, 0)
      const gem = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.2), gemMat)
      gem.position.set(0, 8.8, 4.3); gem.rotation.z = Math.PI / 4
      const cone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 9.2, 8), coneMat)
      cone.position.set(0, 12.6, -0.5); cone.rotation.x = -0.18
      headGroup.add(brim, band, gem, cone)
    } else if (eq.head.includes('ears') || eq.head.includes('neko')) {
      const outerMat = new THREE.MeshStandardMaterial({ color: 0x1f1624, roughness: 0.5 })
      const innerMat = new THREE.MeshBasicMaterial({ color: 0xf9a8d4 })
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.5 })
      const band = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.9, 1.6), trimMat)
      band.position.set(0, 7.8, 0)
      headGroup.add(band)
      for (const side of [-1, 1]) {
        const ear = new THREE.Group()
        ear.position.set(side * 3.1, 8.2, 0.2)
        ear.rotation.z = side * -0.26
        const shell = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.2, 4), outerMat)
        shell.position.y = 2.0
        const inner = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.7, 4), innerMat)
        inner.position.set(0, 1.6, 0.65)
        ear.add(shell, inner)
        headGroup.add(ear)
      }
    }
  }

  // 3b. FACE COSMETICS (Oni Demon Mask / Void Kitsune Mask / Neon Cyber Visor)
  if (eq.face) {
    const face = new THREE.Group()
    face.position.set(0, 3.6, 4.35)
    if (eq.face.includes('visor')) {
      const lens = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 2.5, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x091326, emissive: 0x00e5ff, emissiveIntensity: 0.95, transparent: true, opacity: 0.88 })
      )
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, 1.25), new THREE.MeshBasicMaterial({ color: 0xc084fc }))
      stripe.position.y = -0.35
      face.add(lens, stripe)
    } else if (eq.face.includes('oni')) {
      const maskMat = new THREE.MeshStandardMaterial({ color: 0x1f070c, emissive: 0x991b1b, emissiveIntensity: 0.45, roughness: 0.35 })
      const goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 })
      const plate = new THREE.Mesh(new THREE.BoxGeometry(8.4, 7.6, 0.9), maskMat)
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 1.1), goldMat)
      eyeL.position.set(-1.9, 1.0, 0.1); eyeL.rotation.z = -0.22
      const eyeR = eyeL.clone(); eyeR.position.x = 1.9; eyeR.rotation.z = 0.22
      const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 4), new THREE.MeshBasicMaterial({ color: 0xfff7ed }))
      fangL.position.set(-1.7, -2.1, 0.3)
      const fangR = fangL.clone(); fangR.position.x = 1.7
      face.add(plate, eyeL, eyeR, fangL, fangR)
    } else {
      // Kitsune Mask
      const plate = new THREE.Mesh(new THREE.BoxGeometry(8.3, 7.4, 0.85), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }))
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 1.05), new THREE.MeshBasicMaterial({ color: 0xec4899 }))
      eyeL.position.set(-1.9, 0.7, 0.1); eyeL.rotation.z = -0.18
      const eyeR = eyeL.clone(); eyeR.position.x = 1.9; eyeR.rotation.z = 0.18
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 1.0), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }))
      mark.position.set(0, 2.0, 0.1); mark.rotation.z = Math.PI / 4
      face.add(plate, eyeL, eyeR, mark)
    }
    headGroup.add(face)
  }

  // 4. HIGH-DETAIL EMBER PHOENIX / COMPANION PET
  const petId = eq.shoulder_pet || eq.floating_pet
  if (petId) {
    const pet = new THREE.Group()
    pet.position.set(11.6, 10.6, 1.2)
    if (petId.includes('wisp') || petId.includes('spirit')) {
      const orb = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 3.4, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x22d3ee, emissiveIntensity: 1.0 })
      )
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(3.5, 0.36, 6, 18),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, emissiveIntensity: 1.0 })
      )
      ring.rotation.x = Math.PI / 2.6
      pet.add(orb, ring)
    } else if (petId.includes('bee')) {
      const yellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.35 })
      const stripe = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.7 })
      const wingMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 4.4), yellow)
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(3.32, 3.12, 0.9), stripe); s1.position.z = -0.3
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(3.32, 3.12, 0.9), stripe); s2.position.z = -1.6
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.65, 0.65), new THREE.MeshBasicMaterial({ color: 0x111111 }))
      eyeL.position.set(-1.62, 0.35, 1.5)
      const eyeR = eyeL.clone(); eyeR.position.x = 1.62
      const lP = new THREE.Group(); lP.position.set(-1.2, 1.6, 0.2)
      const lw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.2), wingMat); lw.position.x = -1.6; lP.add(lw)
      const rP = new THREE.Group(); rP.position.set(1.2, 1.6, 0.2)
      const rw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.2), wingMat); rw.position.x = 1.6; rP.add(rw)
      pet.add(body, s1, s2, eyeL, eyeR, lP, rP)
      animState.petLW = lP; animState.petRW = rP
    } else if (petId.includes('robot')) {
      const hull = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.7 })
      const visor = new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      const head = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.6, 3.8), hull)
      const screen = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.5), new THREE.MeshBasicMaterial({ color: 0x020617 }))
      screen.position.set(0, 0.25, 1.85)
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.6), visor); eL.position.set(-0.75, 0.25, 1.95)
      const eR = eL.clone(); eR.position.x = 0.75
      const ant = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.7, 0.35), hull); ant.position.set(0, 2.5, 0)
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), visor); bulb.position.set(0, 3.5, 0)
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.2, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }))
      jet.rotation.x = Math.PI; jet.position.set(0, -2.8, 0)
      pet.add(head, screen, eL, eR, ant, bulb, jet)
    } else if (petId.includes('slime')) {
      const outer = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 4.0, 4.2),
        new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.45, transparent: true, opacity: 0.68 })
      )
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.4, 2.6),
        new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0x22c55e, emissiveIntensity: 0.35 })
      )
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.3), new THREE.MeshBasicMaterial({ color: 0x052e16 }))
      eL.position.set(-0.85, 0.35, 2.08)
      const eR = eL.clone(); eR.position.x = 0.85
      pet.add(outer, core, eL, eR)
    } else if (petId.includes('bat')) {
      const fur = new THREE.MeshStandardMaterial({ color: 0x2e1065, emissive: 0x4c1d95, emissiveIntensity: 0.3 })
      const mem = new THREE.MeshStandardMaterial({ color: 0x181024, emissive: 0xa855f7, emissiveIntensity: 0.45, side: THREE.DoubleSide })
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 2.2), fur)
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.3), new THREE.MeshBasicMaterial({ color: 0xf43f5e }))
      eL.position.set(-0.55, 0.45, 1.12)
      const eR = eL.clone(); eR.position.x = 0.55
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 4), fur); earL.position.set(-0.7, 2.0, 0)
      const earR = earL.clone(); earR.position.x = 0.7
      const lP = new THREE.Group(); lP.position.set(-1.2, 0.3, 0)
      const lw = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 0.25), mem); lw.position.x = -2.1; lP.add(lw)
      const rP = new THREE.Group(); rP.position.set(1.2, 0.3, 0)
      const rw = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 0.25), mem); rw.position.x = 2.1; rP.add(rw)
      pet.add(body, eL, eR, earL, earR, lP, rP)
      animState.petLW = lP; animState.petRW = rP
    } else if (petId.includes('fox')) {
      const orange = new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0xc2410c, emissiveIntensity: 0.3 })
      const cream = new THREE.MeshBasicMaterial({ color: 0xfff7ed })
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 4.0), orange)
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 2.6), orange); head.position.set(0, 1.5, 1.4)
      const snout = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.2), cream); snout.position.set(0, 1.0, 2.8)
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.6, 4), orange); earL.position.set(-0.85, 3.2, 1.2)
      const earR = earL.clone(); earR.position.x = 0.85
      const tailGroup = new THREE.Group(); tailGroup.position.set(0, 0.2, -2.0)
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 3.4), orange); t1.position.set(0, 0.3, -1.6); t1.rotation.x = 0.35
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.6), cream); t2.position.set(0, 0.9, -3.5)
      tailGroup.add(t1, t2)
      pet.add(body, head, snout, earL, earR, tailGroup)
      animState.petTail = tailGroup
    } else {
      const isPhoenix = petId.includes('phoenix')
      const isDragon = petId.includes('dragon')
      const colBody = isPhoenix ? 0xd9480f : isDragon ? 0x6b21a8 : 0x2563eb
      const colMid = isPhoenix ? 0xf97316 : isDragon ? 0xa855f7 : 0x38bdf8
      const colHot = isPhoenix ? 0xfde047 : isDragon ? 0xf472b6 : 0xe0f2fe
      const bodyMat = new THREE.MeshStandardMaterial({ color: colBody, emissive: colBody, emissiveIntensity: isPhoenix ? 0.55 : 0.2 })
      const midMat = new THREE.MeshStandardMaterial({ color: colMid, emissive: colMid, emissiveIntensity: isPhoenix ? 0.72 : 0.35 })
      const hotMat = new THREE.MeshStandardMaterial({ color: colHot, emissive: colHot, emissiveIntensity: isPhoenix ? 0.95 : 0.5 })

      // Sculpted torso + bright breastplate
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.8, 3.8), bodyMat)
      const breast = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 1.2), hotMat)
      breast.position.set(0, -0.2, 1.55)
      // Head + layered feathered flame crest (3 plumes!)
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 2.5), midMat)
      head.position.set(0, 2.25, 1.35)
      const crest1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.1, 1.1), hotMat)
      crest1.position.set(0, 4.1, 1.1); crest1.rotation.x = -0.35
      const crest2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.6, 0.9), midMat)
      crest2.position.set(0, 3.7, 0.3); crest2.rotation.x = -0.55
      const crest3 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.8), bodyMat)
      crest3.position.set(0, 3.2, -0.4); crest3.rotation.x = -0.7
      // Glowing eyes + sharp beak
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.45), new THREE.MeshBasicMaterial({ color: 0x111111 }))
      eyeL.position.set(-1.32, 2.35, 1.95)
      const eyeR = eyeL.clone(); eyeR.position.x = 1.32
      const beak = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 1.55), new THREE.MeshBasicMaterial({ color: 0xfff7ed }))
      beak.position.set(0, 1.85, 3.1)

      // Layered multi-feather flapping wings
      const buildPetWing = (side) => {
        const pivot = new THREE.Group()
        pivot.position.set(side * 1.45, 0.75, 0.1)
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 2.7), bodyMat)
        base.position.x = side * 1.3
        const mid = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 2.3), midMat)
        mid.position.set(side * 3.1, 0.25, -0.25)
        const tip = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 1.8), hotMat)
        tip.position.set(side * 4.6, 0.5, -0.6)
        pivot.add(base, mid, tip)
        return pivot
      }
      const lPivot = buildPetWing(-1)
      const rPivot = buildPetWing(1)

      // Flowing 3-plume curved flame tail
      const tailGroup = new THREE.Group()
      tailGroup.position.set(0, -0.1, -1.9)
      for (const tx of [-0.7, 0, 0.7]) {
        const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 2.8), midMat)
        t1.position.set(tx, -0.2, -1.2); t1.rotation.x = 0.28
        const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 2.6), hotMat)
        t2.position.set(tx * 1.3, -0.75, -3.1); t2.rotation.x = 0.48
        tailGroup.add(t1, t2)
      }

      pet.add(body, breast, head, crest1, crest2, crest3, eyeL, eyeR, beak, lPivot, rPivot, tailGroup)
      animState.petLW = lPivot
      animState.petRW = rPivot
      animState.petTail = tailGroup
    }
    bodyGroup.add(pet)
    animState.pet = pet
  }

  // 5. DUAL SWIRLING AURA RINGS
  if (eq.aura) {
    const isInfernal = /infernal|magma|solar|fire|nether/i.test(eq.aura)
    const isIce = /ice|frost|blizzard/i.test(eq.aura)
    const isSakura = /sakura|petal/i.test(eq.aura)
    const isToxic = /toxic|acid|venom/i.test(eq.aura)
    const isShadow = /shadow|void|blood/i.test(eq.aura)
    const c1 = isInfernal ? 0xff6b2b : isIce ? 0x38bdf8 : isSakura ? 0xf472b6 : isToxic ? 0x22c55e : isShadow ? 0x7c3aed : 0x22d3ee
    const c2 = isInfernal ? 0xfde047 : isIce ? 0xe0f2fe : isSakura ? 0xfbcfe8 : isToxic ? 0xbef264 : isShadow ? 0xf43f5e : 0xa855f7
    const r1 = new THREE.Mesh(
      new THREE.TorusGeometry(9.4, 0.34, 6, 36),
      new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.72 })
    )
    r1.rotation.x = Math.PI / 2.15
    r1.position.y = -4
    const r2 = new THREE.Mesh(
      new THREE.TorusGeometry(7.2, 0.22, 6, 28),
      new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.6 })
    )
    r2.rotation.x = Math.PI / 2.4
    r2.position.y = 2
    bodyGroup.add(r1, r2)
    animState.auraRing = r1
    animState.auraRing2 = r2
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
  const vortexRef = useRef(null)
  const [webglError, setWebglError] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let viewer
    try {
      viewer = new skinview3d.SkinViewer({
        canvas, width, height,
        skin: skinData || buildDefaultSkinDataUrl(),
        enableControls: true, zoom,
      })
      viewer.controls.enableZoom = false
      viewer.controls.enablePan = false
      viewer.playerObject.rotation.y = -0.35
      viewer.globalLight.intensity = 2.65
      viewer.cameraLight.intensity = 1.3
      viewerRef.current = viewer
      setWebglError(false)
    } catch {
      setWebglError(true)
    }
    return () => {
      viewer?.dispose()
      viewerRef.current = null
      vortexRef.current = null
    }
  }, [width, height, zoom])

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    const opts = skinModel && skinModel !== 'auto-detect' ? { model: skinModel } : { model: 'auto-detect' }
    viewer.loadSkin(skinData || buildDefaultSkinDataUrl(), opts)
  }, [skinData, skinModel])

  const eqCape = equipped?.cape
  const isVortexCape = showCape && !customCapeData && (eqCape === 'cape_abyss_vortex' || (!eqCape && capePreset === 'abyss_vortex'))

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    if (isVortexCape) {
      const vc = createVortexCapeCanvas()
      paintVortexCapeFrame(vc.ctx, 0)
      viewer.loadCape(vc.canvas.toDataURL('image/png'))
      vortexRef.current = { ...vc, lastTick: 0 }
      return
    }
    vortexRef.current = null
    const eqPreset = eqCape === 'cape_abyss_void' ? 'abyss_void' : null
    const presetObj = CAPE_PRESETS.find((c) => c.id === (customCapeData ? 'custom' : (eqPreset || capePreset)))
    const capeUrl = !showCape ? null : (customCapeData || presetObj?.url || null)
    viewer.loadCape(capeUrl || null)
  }, [capePreset, customCapeData, showCape, eqCape, isVortexCape])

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
    if (attachRef.current) {
      const { bodyGroup, headGroup } = attachRef.current
      bodyGroup.parent?.remove(bodyGroup)
      headGroup.parent?.remove(headGroup)
      attachRef.current = null
    }
    const built = buildHero3DAttachments(equipped)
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

  useEffect(() => {
    let raf = null
    const start = performance.now()
    const tick = (now) => {
      const t = (now - start) * 0.001
      const s = animStateRef.current
      if (s.leftWing && s.rightWing) {
        const flap = Math.sin(t * 2.6) * 0.24
        s.leftWing.rotation.y = 0.36 + flap
        s.rightWing.rotation.y = -0.36 - flap
        if (s.leftForearm && s.rightForearm) {
          const flex = Math.sin(t * 2.6 - 0.6) * 0.16
          s.leftForearm.rotation.y = flex
          s.rightForearm.rotation.y = -flex
        }
      }
      if (s.haloOuter) {
        s.haloOuter.rotation.y = t * 0.95
        s.haloOuter.position.y = 11.6 + Math.sin(t * 2.4) * 0.55
      }
      if (s.haloInner) {
        s.haloInner.rotation.y = -t * 1.45
        s.haloInner.position.y = 11.6 + Math.sin(t * 2.4 + 0.8) * 0.45
      }
      if (s.haloRunes) {
        s.haloRunes.rotation.y = t * 0.65
        s.haloRunes.position.y = 11.6 + Math.cos(t * 2.0) * 0.6
      }
      if (s.crown) {
        s.crown.rotation.y = t * 0.72
        s.crown.position.y = 9.8 + Math.sin(t * 2.1) * 0.45
      }
      if (s.pet) {
        s.pet.position.y = 10.6 + Math.sin(t * 3.0) * 1.15
        s.pet.rotation.y = -0.25 + Math.sin(t * 1.35) * 0.24
      }
      if (s.petLW && s.petRW) {
        const pf = Math.sin(t * 10.5) * 0.58
        s.petLW.rotation.z = pf + 0.22
        s.petRW.rotation.z = -pf - 0.22
      }
      if (s.petTail) {
        s.petTail.rotation.x = Math.sin(t * 5.2) * 0.18
      }
      if (s.auraRing) {
        s.auraRing.rotation.z = t * 1.35
        s.auraRing.position.y = -4 + Math.sin(t * 2.2) * 2.8
      }
      if (s.auraRing2) {
        s.auraRing2.rotation.z = -t * 1.85
        s.auraRing2.position.y = 2 + Math.cos(t * 2.5) * 2.6
      }
      if (s.jetL && s.jetR) {
        const pulse = 0.85 + Math.sin(t * 24) * 0.22
        s.jetL.scale.y = pulse
        s.jetR.scale.y = 0.85 + Math.cos(t * 22) * 0.22
      }
      // Animated magma vortex shader update (~12 FPS to stay super lightweight!)
      const vr = vortexRef.current
      if (vr && capeAnim && viewerRef.current && (now - vr.lastTick) > 85) {
        vr.lastTick = now
        paintVortexCapeFrame(vr.ctx, t)
        const capeMesh = viewerRef.current.playerObject?.cape?.cape
        if (capeMesh?.material?.map) {
          capeMesh.material.map.image = vr.canvas
          capeMesh.material.map.needsUpdate = true
        } else {
          viewerRef.current.loadCape(vr.canvas.toDataURL('image/png'))
        }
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
            <polygon points="48,36 272,36 292,68 242,84 82,84 28,68" fill="url(#rockFace)" stroke="#3e2723" strokeWidth="1.5" />
            <ellipse cx="160" cy="36" rx="116" ry="20" fill="#231a1b" stroke="#ff6b2b" strokeOpacity="0.72" strokeWidth="2" />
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
          title="Drag to rotate 360° — Multi-bone 3D Wings, Rune Halo, Ribbed Horns & Phoenix!"
        />
      )}
    </div>
  )
}
