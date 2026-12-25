// Shared Abyss Cosmetics Catalog (local offline fallback + preview parity with AbyssBackend).
// Users can immediately equip, favorite, and preview cosmetics without running a local server!

export const LOCAL_COSMETICS_CATALOG = [
  { id: 'cape_abyss_void', name: 'Abyss Void Pulse Cape', category: 'cape', slot: 'cape', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#05050A', '#7E22CE', '#00E5FF'], description: 'Signature cosmic obsidian cape with electric-blue edge glow.' },
  { id: 'cape_cosmic_nebula', name: 'Cosmic Nebula Animated Cape', category: 'cape', slot: 'cape', rarity: 'legendary', priceCoins: 250, animated: true, inGameSupported: true, colors: ['#1E1B4B', '#A855F7', '#38BDF8'], description: 'Animated starfield drift cape with violet nebula bands.' },
  { id: 'cape_electric_dragon', name: 'Electric Dragon Cape', category: 'cape', slot: 'cape', rarity: 'mythic', priceCoins: 600, animated: true, inGameSupported: true, colors: ['#090D1A', '#22D3EE', '#C084FC'], description: 'Crackling cyan lightning crest across midnight silk.' },
  { id: 'wings_dragon_abyss', name: 'Abyss Dragon Wings', category: 'dragon_wings', slot: 'wings', rarity: 'mythic', priceCoins: 450, animated: true, inGameSupported: true, colors: ['#0F0720', '#9333EA', '#00E5FF'], description: 'Obsidian dragon wings with bioluminescent cyan veins.' },
  { id: 'wings_angel_seraph', name: 'Celestial Angel Wings', category: 'angel_wings', slot: 'wings', rarity: 'legendary', priceCoins: 380, animated: true, inGameSupported: true, colors: ['#E0F2FE', '#38BDF8', '#C084FC'], description: 'Soft feathered holographic wings that gently glide.' },
  { id: 'wings_demon_void', name: 'Void Demon Wings', category: 'demon_wings', slot: 'wings', rarity: 'epic', priceCoins: 320, animated: true, inGameSupported: true, colors: ['#1A0618', '#E11D48', '#A855F7'], description: 'Horned wings pulsing with crimson-violet embers.' },
  { id: 'hat_cyber_crown', name: 'Cyber Sovereign Crown', category: 'hat', slot: 'head', rarity: 'legendary', priceCoins: 280, animated: true, inGameSupported: false, colors: ['#00E5FF', '#A855F7', '#FACC15'], description: 'Floating holographic crown (launcher 3D preview).' },
  { id: 'mask_void_kitsune', name: 'Void Kitsune Mask', category: 'mask', slot: 'face', rarity: 'epic', priceCoins: 220, animated: false, inGameSupported: false, colors: ['#F8FAFC', '#A855F7', '#00E5FF'], description: 'Glowing spirit mask with neon cyan accents (preview).' },
  { id: 'pet_shoulder_dragon', name: 'Mini Ender Dragon', category: 'shoulder_pet', slot: 'shoulder_pet', rarity: 'legendary', priceCoins: 350, animated: true, inGameSupported: false, colors: ['#09090B', '#A855F7', '#EC4899'], description: 'Tiny perched dragon on your shoulder (preview).' },
  { id: 'pet_floating_wisp', name: 'Abyss Star Wisp', category: 'floating_pet', slot: 'floating_pet', rarity: 'rare', priceCoins: 180, animated: true, inGameSupported: false, colors: ['#00E5FF', '#818CF8', '#FFFFFF'], description: 'Orbiting cosmic energy orb (preview).' },
  { id: 'aura_electric_storm', name: 'Electric Storm Aura', category: 'aura', slot: 'aura', rarity: 'mythic', priceCoins: 500, animated: true, inGameSupported: true, colors: ['#00E5FF', '#6366F1', '#A855F7'], description: 'Swirling electric-blue plasma rings around your player.' },
  { id: 'particles_void_sparks', name: 'Void Starlight Sparks', category: 'particles', slot: 'particles', rarity: 'rare', priceCoins: 150, animated: true, inGameSupported: true, colors: ['#A855F7', '#38BDF8', '#E879F9'], description: 'Purple & electric-blue sparks radiating upward.' },
  { id: 'trail_neon_steps', name: 'Neon Cyber Footsteps', category: 'footstep_trail', slot: 'trail', rarity: 'epic', priceCoins: 240, animated: true, inGameSupported: true, colors: ['#00E5FF', '#A855F7', '#05050A'], description: 'Glowing cyan energy footprints behind you.' },
  { id: 'emote_cosmic_wave', name: 'Cosmic Wave Emote', category: 'emote', slot: 'emote', rarity: 'common', priceCoins: 0, animated: true, inGameSupported: false, colors: ['#38BDF8', '#A855F7'], description: 'Friendly glowing hand wave emote (preview).' },
  { id: 'emote_void_backflip', name: 'Void Backflip Emote', category: 'emote', slot: 'emote', rarity: 'epic', priceCoins: 260, animated: true, inGameSupported: false, colors: ['#A855F7', '#00E5FF'], description: 'Zero-gravity backflip emote (preview).' },
  { id: 'nametag_abyss_glow', name: 'Abyss Gradient Name Tag', category: 'name_tag', slot: 'name_tag', rarity: 'rare', priceCoins: 120, animated: true, inGameSupported: true, colors: ['#00E5FF', '#C084FC'], description: 'Electric-blue to purple glowing name tag.' },
]

export const ABYSS_PORTAL_URL = 'https://abyss-portal-740957167610.asia-southeast1.run.app'
export const LOCAL_PROFILE_KEY = 'abyss.localProfile.v1'
export const STARTER_OWNED = ['cape_abyss_void', 'emote_cosmic_wave']
export const STARTER_COINS = 1000

export async function fetchPortalPlayer(ref, portalUrl = ABYSS_PORTAL_URL) {
  const clean = String(ref || '').trim()
  if (!clean) throw new Error('Enter your unique Username or ABY-XXXX-XXXX ID')
  const base = String(portalUrl || ABYSS_PORTAL_URL).trim().replace(/\/+$/, '')
  const res = await fetch(`${base}/api/public/player/${encodeURIComponent(clean)}`)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Player not found (HTTP ${res.status})`)
  return data
}

export function makeAbyssId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `ABY-${pick(4)}-${pick(4)}`
}

export function loadLocalProfile() {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveLocalProfile(profile) {
  try {
    if (profile) localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile))
    else localStorage.removeItem(LOCAL_PROFILE_KEY)
  } catch {}
}

export function createLocalProfile({ username, email = '', abyssId = null, equipped = null, mode = 'local' }) {
  const cleanName = String(username || '').trim().slice(0, 24) || (email ? email.split('@')[0].slice(0, 24) : 'AbyssPlayer')
  const profile = {
    id: `${mode}-${Date.now()}`,
    username: cleanName,
    email: String(email || '').trim().toLowerCase(),
    abyssId: abyssId || makeAbyssId(),
    mode,
    coins: STARTER_COINS,
    ownedCosmetics: [...STARTER_OWNED, ...Object.values(equipped || {}).filter(Boolean)].filter((v, i, a) => a.indexOf(v) === i),
    equipped: equipped && Object.keys(equipped).length ? equipped : { cape: 'cape_abyss_void' },
    favorites: [],
    loadouts: [],
    createdAt: new Date().toISOString(),
  }
  saveLocalProfile(profile)
  return profile
}
