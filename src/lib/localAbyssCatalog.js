// Shared Abyss Cosmetics Catalog (72 items — Magma, Void, Celestial, Frost, Sakura, Toxic & Cyber themes).
// Synced with Supabase (https://pxevwfkhrlesfsllsoqm.supabase.co/functions/v1/abyss-api) when signed in with Abyss ID + Password.

export const LOCAL_COSMETICS_CATALOG = [
  // CAPES
  { id: 'cape_abyss_vortex', name: 'Abyss Vortex Cape', category: 'cape', slot: 'cape', rarity: 'legendary', priceCoins: 500, animated: true, inGameSupported: true, colors: ['#1a0810', '#d22a16', '#fff08c'], description: 'Molten swirling crimson-orange vortex cape rendered in-game & 3D.' },
  { id: 'cape_abyss_void', name: 'Abyss Void Pulse Cape', category: 'cape', slot: 'cape', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0d0618', '#7E22CE', '#00E5FF'], description: 'Signature obsidian cape with electric-blue edge glow.' },
  { id: 'cape_magma_phoenix', name: 'Magma Phoenix Cape', category: 'cape', slot: 'cape', rarity: 'mythic', priceCoins: 420, animated: true, inGameSupported: true, colors: ['#2b0b08', '#ff5722', '#fbbf24'], description: 'Rising molten embers & golden phoenix crest across obsidian silk.' },
  { id: 'cape_royal_gold', name: 'Royal Sovereign Gold Cape', category: 'cape', slot: 'cape', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1c140a', '#d97706', '#fde047'], description: 'Imperial gold-trimmed cloak with gleaming diamond emblem.' },
  { id: 'cape_obsidian_rift', name: 'Obsidian Blood Rift Cape', category: 'cape', slot: 'cape', rarity: 'epic', priceCoins: 260, animated: true, inGameSupported: true, colors: ['#110709', '#dc2626', '#fb7185'], description: 'Dark cracked obsidian cape glowing crimson from within.' },
  { id: 'cape_cosmic_nebula', name: 'Cosmic Nebula Cape', category: 'cape', slot: 'cape', rarity: 'legendary', priceCoins: 250, animated: true, inGameSupported: true, colors: ['#1E1B4B', '#A855F7', '#38BDF8'], description: 'Animated starfield drift cape with violet nebula bands.' },
  { id: 'cape_electric_dragon', name: 'Electric Dragon Cape', category: 'cape', slot: 'cape', rarity: 'mythic', priceCoins: 600, animated: true, inGameSupported: true, colors: ['#090D1A', '#22D3EE', '#C084FC'], description: 'Crackling cyan lightning crest across midnight silk.' },
  // WINGS (3D animated flapping in-game!)
  { id: 'wings_magma_inferno', name: 'Inferno Dragon Wings', category: 'dragon_wings', slot: 'wings', rarity: 'epic', priceCoins: 1200, animated: true, inGameSupported: true, colors: ['#220908', '#ff5722', '#fbbf24'], description: '3D animated blazing dragon wings that flap faster when gliding!' },
  { id: 'wings_dragon_abyss', name: 'Abyss Dragon Wings', category: 'dragon_wings', slot: 'wings', rarity: 'mythic', priceCoins: 450, animated: true, inGameSupported: true, colors: ['#0F0720', '#9333EA', '#00E5FF'], description: '3D animated obsidian dragon wings with bioluminescent cyan veins.' },
  { id: 'wings_angel_seraph', name: 'Celestial Angel Wings', category: 'angel_wings', slot: 'wings', rarity: 'legendary', priceCoins: 380, animated: true, inGameSupported: true, colors: ['#E0F2FE', '#38BDF8', '#C084FC'], description: '3D animated feathered wings that gently glide in-game.' },
  { id: 'wings_demon_void', name: 'Void Demon Wings', category: 'demon_wings', slot: 'wings', rarity: 'epic', priceCoins: 320, animated: true, inGameSupported: true, colors: ['#1A0618', '#E11D48', '#A855F7'], description: '3D animated horned wings pulsing with crimson-violet embers.' },
  { id: 'wings_cyber_valkyrie', name: 'Cyber Valkyrie Wings', category: 'cyber_wings', slot: 'wings', rarity: 'legendary', priceCoins: 480, animated: true, inGameSupported: true, colors: ['#0c192c', '#f97316', '#fde047'], description: '3D animated blade wings built for PvP legends.' },
  // BACK (3D rendered in-game!)
  { id: 'back_void_katana', name: 'Void Rift Twin Katana', category: 'katana', slot: 'back', rarity: 'mythic', priceCoins: 390, animated: true, inGameSupported: true, colors: ['#14090c', '#ef4444', '#fbbf24'], description: '3D crossed glowing twin katanas strapped across your back in-game.' },
  // HEAD & FACE (3D animated in-game!)
  { id: 'hat_solar_halo', name: 'Magma Halo Aura', category: 'hat', slot: 'head', rarity: 'legendary', priceCoins: 750, animated: true, inGameSupported: true, colors: ['#2b1305', '#f97316', '#fde047'], description: '3D rotating golden-orange molten halo hovering above your head!' },
  { id: 'hat_magma_horns', name: 'Shadow Horns', category: 'hat', slot: 'head', rarity: 'epic', priceCoins: 400, animated: false, inGameSupported: true, colors: ['#170908', '#463856', '#7c3aed'], description: '3D curved dark obsidian pixel horns anchored to your head!' },
  { id: 'hat_cyber_crown', name: 'Cyber Sovereign Crown', category: 'hat', slot: 'head', rarity: 'legendary', priceCoins: 280, animated: true, inGameSupported: true, colors: ['#1c140a', '#fbbf24', '#00E5FF'], description: '3D rotating sovereign golden crown hovering above your head.' },
  { id: 'mask_void_kitsune', name: 'Void Kitsune Mask', category: 'mask', slot: 'face', rarity: 'epic', priceCoins: 0, animated: false, inGameSupported: true, colors: ['#1a0b1e', '#ec4899', '#00E5FF'], description: '3D spirit kitsune mask with glowing neon accents in-game.' },
  // PETS (3D orbiting & flapping in-game!)
  { id: 'pet_mini_phoenix', name: 'Ember Phoenix Pet', category: 'shoulder_pet', slot: 'shoulder_pet', rarity: 'legendary', priceCoins: 900, animated: true, inGameSupported: true, colors: ['#260a08', '#ff6b2b', '#fde047'], description: '3D voxel fiery phoenix hovering & flapping beside your shoulder!' },
  { id: 'pet_shadow_wolf', name: 'Abyss Shadow Wolf', category: 'shoulder_pet', slot: 'shoulder_pet', rarity: 'epic', priceCoins: 270, animated: true, inGameSupported: true, colors: ['#0e0d16', '#7c3aed', '#22d3ee'], description: '3D glowing shadow companion orbiting beside your shoulder!' },
  { id: 'pet_shoulder_dragon', name: 'Mini Ender Dragon', category: 'shoulder_pet', slot: 'shoulder_pet', rarity: 'legendary', priceCoins: 350, animated: true, inGameSupported: true, colors: ['#09090B', '#A855F7', '#EC4899'], description: '3D flapping mini Ender dragon companion beside your shoulder!' },
  { id: 'pet_floating_wisp', name: 'Abyss Star Wisp', category: 'floating_pet', slot: 'floating_pet', rarity: 'rare', priceCoins: 180, animated: true, inGameSupported: true, colors: ['#101c30', '#00E5FF', '#FFFFFF'], description: '3D orbiting cosmic energy orb with glowing ring in-game!' },
  // AURAS, PARTICLES, TRAILS & NAME TAGS
  { id: 'aura_infernal_core', name: 'Infernal Core Aura', category: 'aura', slot: 'aura', rarity: 'mythic', priceCoins: 490, animated: true, inGameSupported: true, colors: ['#2b0907', '#ff5722', '#fbbf24'], description: 'Swirling molten magma particles orbiting around your player.' },
  { id: 'aura_electric_storm', name: 'Electric Storm Aura', category: 'aura', slot: 'aura', rarity: 'mythic', priceCoins: 500, animated: true, inGameSupported: true, colors: ['#091224', '#00E5FF', '#A855F7'], description: 'Swirling electric-blue plasma sparks orbiting around your player.' },
  { id: 'particles_void_sparks', name: 'Void Starlight Sparks', category: 'particles', slot: 'particles', rarity: 'rare', priceCoins: 150, animated: true, inGameSupported: true, colors: ['#1a0b2e', '#A855F7', '#38BDF8'], description: 'Floating rising starlight sparks around you in-game.' },
  { id: 'trail_lava_steps', name: 'Lava Trail', category: 'footstep_trail', slot: 'trail', rarity: 'epic', priceCoins: 600, animated: true, inGameSupported: true, colors: ['#1e0907', '#ff5722', '#fbbf24'], description: 'Leaves blazing molten lava & flame footprints as you walk!' },
  { id: 'trail_neon_steps', name: 'Neon Cyber Footsteps', category: 'footstep_trail', slot: 'trail', rarity: 'epic', priceCoins: 240, animated: true, inGameSupported: true, colors: ['#09101f', '#00E5FF', '#A855F7'], description: 'Leaves glowing soul-fire cyan footprints behind you.' },
  { id: 'nametag_abyss_glow', name: 'Abyss Gradient Name Tag', category: 'name_tag', slot: 'name_tag', rarity: 'rare', priceCoins: 120, animated: true, inGameSupported: true, colors: ['#1e0c0d', '#ff6b2b', '#fbbf24'], description: 'Molten orange-gold glowing name tag above your head.' },
  // EMOTES
  { id: 'emote_cosmic_wave', name: 'Cosmic Wave Emote', category: 'emote', slot: 'emote', rarity: 'common', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#181024', '#38BDF8', '#A855F7'], description: 'Friendly glowing hand wave emote.' },
  { id: 'emote_void_backflip', name: 'Void Backflip Emote', category: 'emote', slot: 'emote', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1e0c18', '#ff6b2b', '#fbbf24'], description: 'Acrobatic zero-gravity backflip emote.' },
  // EXPANDED ESSENTIAL-STYLE COLLECTION (44 FREE COSMETICS)
  { id: 'wings_phoenix_flare', name: 'Phoenix Flare Wings', category: 'dragon_wings', slot: 'wings', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#3b0d0a', '#fb923c', '#fef08a'], description: 'Multi-bone solar phoenix wings radiating golden fire plumes.' },
  { id: 'wings_shadow_eclipse', name: 'Shadow Eclipse Wings', category: 'demon_wings', slot: 'wings', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#090612', '#312e81', '#a855f7'], description: 'Dark eclipse wings pulsing with violet void energy.' },
  { id: 'wings_ice_frostbite', name: 'Ice Frostbite Wings', category: 'angel_wings', slot: 'wings', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0c2238', '#38bdf8', '#e0f2fe'], description: 'Crystalline glacier wings shimmering with frost embers.' },
  { id: 'wings_galaxy_rift', name: 'Galaxy Rift Wings', category: 'dragon_wings', slot: 'wings', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#120a2a', '#7c3aed', '#38bdf8'], description: 'Cosmic starfield wings tearing open the Abyss rift.' },
  { id: 'wings_nether_wyrm', name: 'Nether Wyrm Wings', category: 'demon_wings', slot: 'wings', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#230808', '#dc2626', '#f97316'], description: 'Forged nether dragon wings dripping magma sparks.' },
  { id: 'wings_ender_sovereign', name: 'Ender Sovereign Wings', category: 'dragon_wings', slot: 'wings', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0b0614', '#9333ea', '#f472b6'], description: 'Royal End-forged wings with magenta energy veins.' },
  { id: 'wings_crystal_prism', name: 'Crystal Prism Wings', category: 'angel_wings', slot: 'wings', rarity: 'rare', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#102030', '#22d3ee', '#f0abfc'], description: 'Refractive prism wings casting neon highlights.' },
  { id: 'hat_ice_crown', name: 'Glacier Ice Crown', category: 'hat', slot: 'head', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0c2238', '#38bdf8', '#ffffff'], description: 'Floating crystalline ice crown above your head.' },
  { id: 'hat_nether_horns', name: 'Nether Lord Horns', category: 'hat', slot: 'head', rarity: 'mythic', priceCoins: 0, animated: false, inGameSupported: true, colors: ['#1e0707', '#ef4444', '#fde047'], description: 'Massive ribbed netherite horns cracked with lava.' },
  { id: 'hat_angel_halo', name: 'Celestial Angel Halo', category: 'hat', slot: 'head', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1e1b2e', '#fde047', '#ffffff'], description: 'Pure radiant multi-ring halo orbiting your head.' },
  { id: 'pet_mini_spirit', name: 'Floating Abyss Spirit', category: 'floating_pet', slot: 'floating_pet', rarity: 'rare', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0c1c30', '#38bdf8', '#e0f2fe'], description: 'Loyal glowing floating spirit companion.' },
  { id: 'pet_mini_bee', name: 'Golden Ember Bee', category: 'floating_pet', slot: 'floating_pet', rarity: 'rare', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#291808', '#f59e0b', '#fef08a'], description: 'Cute buzzing golden bee orbiting your shoulder.' },
  { id: 'back_dragon_pack', name: 'Abyss Dragon Backpack', category: 'katana', slot: 'back', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#18101c', '#f97316', '#fbbf24'], description: 'Armored voxel dragon pack strapped across your back.' },
  { id: 'trail_soul_steps', name: 'Soul Fire Footsteps', category: 'footstep_trail', slot: 'trail', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#071822', '#22d3ee', '#e0f2fe'], description: 'Leaves eerie cyan soul-flame footprints as you sprint.' },
  { id: 'aura_shadow_storm', name: 'Abyss Shadow Aura', category: 'aura', slot: 'aura', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0e0618', '#7c3aed', '#f43f5e'], description: 'Dark swirling vortex rings orbiting your character.' },
  // ULTRA DROP v1.7.0 — 24 NEW FREE 3D COSMETICS (ALL IN-GAME & 3D VIEWER!)
  { id: 'cape_blood_moon', name: 'Blood Moon Eclipse Cape', category: 'cape', slot: 'cape', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1a040a', '#e11d48', '#fda4af'], description: 'Midnight crimson cape stamped with a glowing crescent blood moon.' },
  { id: 'cape_galaxy_rift', name: 'Galaxy Rift Star Cape', category: 'cape', slot: 'cape', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0c0424', '#7c3aed', '#22d3ee'], description: 'Deep-space starfield cloak split by a neon cosmic rift.' },
  { id: 'cape_glacier_frost', name: 'Glacier Frost Cape', category: 'cape', slot: 'cape', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#082f49', '#0284c7', '#e0f2fe'], description: 'Sub-zero crystalline cloak shining with diamond frost.' },
  { id: 'cape_sakura_bloom', name: 'Sakura Blossom Cape', category: 'cape', slot: 'cape', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#2e0b22', '#be185d', '#fbcfe8'], description: 'Drifting cherry-blossom petals over midnight plum silk.' },
  { id: 'cape_toxic_neon', name: 'Toxic Bio-Neon Cape', category: 'cape', slot: 'cape', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#05170d', '#16a34a', '#bef264'], description: 'Acid-green neon bio-waves pulsing along obsidian cloth.' },
  { id: 'wings_sakura_blossom', name: 'Sakura Blossom Wings', category: 'angel_wings', slot: 'wings', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#3b0d24', '#f472b6', '#fce7f3'], description: 'Layered pink petal wings drifting gently in-game.' },
  { id: 'wings_toxic_venom', name: 'Toxic Venom Wings', category: 'demon_wings', slot: 'wings', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#061a0e', '#22c55e', '#bef264'], description: 'Acid-veined bio-dragon wings glowing neon lime.' },
  { id: 'wings_blood_moon', name: 'Blood Moon Bat Wings', category: 'demon_wings', slot: 'wings', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1a0408', '#e11d48', '#fda4af'], description: 'Razor-spined crimson bat wings forged under a blood moon.' },
  { id: 'wings_mechanical_gear', name: 'Mechanical Chrono Wings', category: 'cyber_wings', slot: 'wings', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#111827', '#d97706', '#fde047'], description: 'Heavy brass-and-steel clockwork thruster wings.' },
  { id: 'wings_butterfly_aurora', name: 'Aurora Butterfly Wings', category: 'angel_wings', slot: 'wings', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0b1d2e', '#0d9488', '#fde68a'], description: 'Iridescent teal-violet butterfly wings with gold shimmer.' },
  { id: 'back_abyss_scythe', name: 'Crimson Abyss Scythe', category: 'katana', slot: 'back', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1e1b2e', '#e11d48', '#fde047'], description: 'Massive curved glowing war scythe strapped across your back.' },
  { id: 'back_inferno_jetpack', name: 'Inferno Thruster Jetpack', category: 'katana', slot: 'back', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1e293b', '#f97316', '#fef08a'], description: 'Twin-barrel plasma jetpack with blazing exhaust cones!' },
  { id: 'hat_wizard_abyss', name: 'Abyss Archmage Hat', category: 'hat', slot: 'head', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1e1033', '#a855f7', '#fbbf24'], description: 'Pointed arcane wizard hat banded with glowing gold runes.' },
  { id: 'hat_neko_ears', name: 'Sakura Neko Ears', category: 'hat', slot: 'head', rarity: 'rare', priceCoins: 0, animated: false, inGameSupported: true, colors: ['#1f1624', '#f472b6', '#fbcfe8'], description: 'Cute glowing cat ears angled smoothly atop your head.' },
  { id: 'mask_oni_demon', name: 'Crimson Oni Demon Mask', category: 'mask', slot: 'face', rarity: 'mythic', priceCoins: 0, animated: false, inGameSupported: true, colors: ['#1f070c', '#dc2626', '#fde047'], description: 'Fierce fanged samurai Oni mask mounted on your face in-game!' },
  { id: 'visor_cyber_neo', name: 'Neon Cyber Visor', category: 'mask', slot: 'face', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0f172a', '#00e5ff', '#a855f7'], description: 'Glowing wrap-around sci-fi HUD visor glasses in-game.' },
  { id: 'pet_cyber_robot', name: 'Mini Cyber Drone Bot', category: 'floating_pet', slot: 'floating_pet', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#1e293b', '#38bdf8', '#f97316'], description: 'Hovering mech drone companion with glowing visor & antenna.' },
  { id: 'pet_baby_slime', name: 'Glowing Baby Slime', category: 'shoulder_pet', slot: 'shoulder_pet', rarity: 'rare', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#14532d', '#4ade80', '#dcfce7'], description: 'Cute bouncing emerald slime cube riding beside your shoulder.' },
  { id: 'pet_mini_bat', name: 'Vampire Shadow Bat', category: 'floating_pet', slot: 'floating_pet', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#181024', '#a855f7', '#f43f5e'], description: 'Rapid-flapping night bat with glowing crimson eyes.' },
  { id: 'pet_magical_fox', name: 'Ember Spirit Fox', category: 'shoulder_pet', slot: 'shoulder_pet', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#9a3412', '#fb923c', '#fff7ed'], description: 'Fluffy glowing spirit fox with twin tail tufts!' },
  { id: 'aura_ice_blizzard', name: 'Frost Blizzard Aura', category: 'aura', slot: 'aura', rarity: 'legendary', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#082f49', '#38bdf8', '#e0f2fe'], description: 'Swirling icy wind rings & falling snowflakes around you.' },
  { id: 'aura_sakura_vortex', name: 'Sakura Petal Aura', category: 'aura', slot: 'aura', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#3b0d24', '#f472b6', '#fce7f3'], description: 'Spiral vortex of cherry blossom petals orbiting your avatar.' },
  { id: 'aura_toxic_surge', name: 'Toxic Acid Aura', category: 'aura', slot: 'aura', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#052010', '#22c55e', '#bef264'], description: 'Radioactive lime energy rings bubbling around your feet.' },
  { id: 'trail_sakura_steps', name: 'Sakura Petal Trail', category: 'footstep_trail', slot: 'trail', rarity: 'rare', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#3b0d24', '#f472b6', '#fce7f3'], description: 'Scatters glowing cherry blossom petals behind every step.' },
  { id: 'trail_frost_steps', name: 'Glacier Frost Trail', category: 'footstep_trail', slot: 'trail', rarity: 'epic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#082f49', '#38bdf8', '#ffffff'], description: 'Freezes glowing snowflake sparks wherever you walk.' },
  { id: 'trail_galaxy_steps', name: 'Galaxy Starlight Trail', category: 'footstep_trail', slot: 'trail', rarity: 'mythic', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0c0424', '#7c3aed', '#22d3ee'], description: 'Leaves a trail of floating nebula stars behind your boots.' },
  { id: 'particles_sakura_petals', name: 'Drifting Sakura Petals', category: 'particles', slot: 'particles', rarity: 'rare', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#3b0d24', '#f472b6', '#fbcfe8'], description: 'Soft cherry blossoms drifting peacefully around your body.' },
  { id: 'particles_frost_snow', name: 'Winter Frost Snow', category: 'particles', slot: 'particles', rarity: 'common', priceCoins: 0, animated: true, inGameSupported: true, colors: ['#0c2238', '#7dd3fc', '#ffffff'], description: 'Shimmering snowflakes swirling around your player.' },
]

export const ABYSS_PORTAL_URL = 'https://abhayni.github.io/abyss-accounts/'
export const ABYSS_API_URL = 'https://pxevwfkhrlesfsllsoqm.supabase.co/functions/v1/abyss-api'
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
