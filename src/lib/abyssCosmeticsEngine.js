// Abyss Cosmetics — Shared 3D Model Engine (Blockbench GLB/GLTF + AnimationMixer)
// Works cleanly inside Three.js / skinview3d on PC & mobile WebGL.
// Never loads the entire catalog at once — uses lazy on-demand caching + safe disposal.

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'

export const RARITY_TIERS = {
  common: {
    id: 'common', label: 'COMMON', order: 1,
    color: '#94a3b8', border: 'border-slate-500/45', text: 'text-slate-300',
    glow: '', badgeBg: 'bg-slate-500/15',
  },
  uncommon: {
    id: 'uncommon', label: 'UNCOMMON', order: 2,
    color: '#22c55e', border: 'border-emerald-500/50', text: 'text-emerald-300',
    glow: 'shadow-[0_0_16px_rgba(34,197,94,0.2)]', badgeBg: 'bg-emerald-500/15',
  },
  rare: {
    id: 'rare', label: 'RARE', order: 3,
    color: '#38bdf8', border: 'border-sky-400/55', text: 'text-sky-300',
    glow: 'shadow-[0_0_18px_rgba(56,189,248,0.24)]', badgeBg: 'bg-sky-500/15',
  },
  epic: {
    id: 'epic', label: 'EPIC', order: 4,
    color: '#a855f7', border: 'border-violet-400/60', text: 'text-violet-300',
    glow: 'shadow-[0_0_22px_rgba(168,85,247,0.28)]', badgeBg: 'bg-violet-500/15',
  },
  legendary: {
    id: 'legendary', label: 'LEGENDARY', order: 5,
    color: '#fbbf24', border: 'border-amber-400/70', text: 'text-amber-300',
    glow: 'shadow-[0_0_26px_rgba(251,191,36,0.32)]', badgeBg: 'bg-amber-500/15',
  },
  mythic: {
    id: 'mythic', label: 'MYTHIC', order: 6,
    color: '#ff5722', border: 'border-orange-500/75', text: 'text-orange-300',
    glow: 'shadow-[0_0_30px_rgba(255,87,34,0.38)]', badgeBg: 'bg-orange-500/20',
  },
  abyss_exclusive: {
    id: 'abyss_exclusive', label: 'ABYSS EXCLUSIVE', order: 7,
    color: '#f43f5e', border: 'border-rose-500/80', text: 'text-rose-200',
    glow: 'shadow-[0_0_34px_rgba(244,63,94,0.45)]', badgeBg: 'bg-gradient-to-r from-orange-500/25 via-rose-500/25 to-purple-500/25',
  },
}

// Canonical player attachment anchors (in skinview3d pixel units; 1 block = 16 px).
export const ATTACHMENT_POINTS = {
  HEAD: { anchor: 'head', offset: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
  BODY: { anchor: 'body', offset: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
  BACK: { anchor: 'body', offset: [0, 2, -2.5], rotation: [0, Math.PI, 0], scale: 1 },
  LEFT_SHOULDER: { anchor: 'body', offset: [-5.5, 5.5, 0], rotation: [0, 0, 0], scale: 0.7 },
  RIGHT_SHOULDER: { anchor: 'body', offset: [5.5, 5.5, 0], rotation: [0, 0, 0], scale: 0.7 },
  LEFT_FOOT: { anchor: 'leftLeg', offset: [0, -6, 0], rotation: [0, 0, 0], scale: 1 },
  RIGHT_FOOT: { anchor: 'rightLeg', offset: [0, -6, 0], rotation: [0, 0, 0], scale: 1 },
  PET_FOLLOWER: { anchor: 'root', offset: [11, 10, 2], rotation: [0, 0, 0], scale: 0.85 },
  AURA_CENTER: { anchor: 'body', offset: [0, -2, 0], rotation: [0, 0, 0], scale: 1 },
}

const loader = new GLTFLoader()
const gltfCache = new Map() // url -> Promise<GLTF>

/**
 * Lazy-load and cache a Blockbench-exported GLB/GLTF cosmetic model.
 * Clones the scene so multiple viewers/characters never fight over parent nodes.
 */
export async function loadCosmeticGLTF(url) {
  if (!url || typeof url !== 'string' || !/^https?:\/\/|^\.\//i.test(url)) {
    throw new Error('Invalid cosmetic model URL')
  }
  if (!gltfCache.has(url)) {
    const promise = new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject)
    }).catch((err) => {
      gltfCache.delete(url)
      throw err
    })
    gltfCache.set(url, promise)
  }
  const gltf = await gltfCache.get(url)
  const clonedScene = gltf.scene.clone(true)
  // Crisp Minecraft pixel-art filtering on all embedded textures
  clonedScene.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach((m) => {
        if (m.map) {
          m.map.magFilter = THREE.NearestFilter
          m.map.minFilter = THREE.NearestMipmapLinearFilter
          m.map.needsUpdate = true
        }
      })
    }
  })
  const mixer = gltf.animations?.length ? new THREE.AnimationMixer(clonedScene) : null
  const actions = {}
  if (mixer) {
    for (const clip of gltf.animations) {
      actions[clip.name.toLowerCase()] = mixer.clipAction(clip)
    }
  }
  return { scene: clonedScene, mixer, actions, animations: gltf.animations || [] }
}

/**
 * Attach a loaded cosmetic object to the matching skinview3d player bone.
 */
export function attachCosmeticToPlayer(playerObject, scene, def = {}) {
  const pointKey = String(def.attachment_point || def.attachmentPoint || 'BACK').toUpperCase()
  const spec = ATTACHMENT_POINTS[pointKey] || ATTACHMENT_POINTS.BODY
  const skin = playerObject?.skin || {}
  const anchor =
    spec.anchor === 'head' ? skin.head :
    spec.anchor === 'body' ? skin.body :
    spec.anchor === 'leftLeg' ? skin.leftLeg :
    spec.anchor === 'rightLeg' ? skin.rightLeg :
    playerObject

  const wrapper = new THREE.Group()
  const ox = Number(def.model_offset?.x ?? spec.offset[0])
  const oy = Number(def.model_offset?.y ?? spec.offset[1])
  const oz = Number(def.model_offset?.z ?? spec.offset[2])
  const rx = Number(def.model_rotation?.x ?? spec.rotation[0])
  const ry = Number(def.model_rotation?.y ?? spec.rotation[1])
  const rz = Number(def.model_rotation?.z ?? spec.rotation[2])
  const sc = Number(def.model_scale ?? spec.scale ?? 1)

  wrapper.position.set(ox, oy, oz)
  wrapper.rotation.set(rx, ry, rz)
  wrapper.scale.setScalar(sc)
  wrapper.add(scene)
  anchor?.add(wrapper)
  return wrapper
}

/**
 * Dispose GPU geometries/materials cleanly when unequipping or closing viewer.
 */
export function disposeCosmeticObject(obj) {
  if (!obj) return
  obj.parent?.remove(obj)
  obj.traverse?.((node) => {
    if (node.isMesh) {
      node.geometry?.dispose?.()
      if (Array.isArray(node.material)) node.material.forEach((m) => m?.dispose?.())
      else node.material?.dispose?.()
    }
  })
}

export function clearCosmeticModelCache() {
  gltfCache.clear()
}
