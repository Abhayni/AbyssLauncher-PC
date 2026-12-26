// Bespoke visual preview artwork for every Abyss cosmetic item & slot.
// Immediately shows WHAT each item looks like (wings, cape, crown, horns, halo,
// katana, shoulder pet, floating pet, aura rings, footsteps, particles, emote, nametag).

export const RARITY_STYLE = {
  common: { label: 'Common', border: 'border-slate-500/40', bg: 'from-slate-800/70 to-slate-950/90', text: 'text-slate-300', glow: '' },
  rare: { label: 'Rare', border: 'border-sky-400/50', bg: 'from-sky-950/80 to-slate-950/90', text: 'text-sky-300', glow: 'shadow-[0_0_18px_rgba(56,189,248,0.18)]' },
  epic: { label: 'Epic', border: 'border-violet-400/55', bg: 'from-violet-950/80 to-slate-950/90', text: 'text-violet-300', glow: 'shadow-[0_0_20px_rgba(167,139,250,0.22)]' },
  legendary: { label: 'Legendary', border: 'border-amber-400/65', bg: 'from-amber-950/80 to-stone-950/90', text: 'text-amber-300', glow: 'shadow-[0_0_24px_rgba(251,191,36,0.26)]' },
  mythic: { label: 'Mythic', border: 'border-orange-500/75', bg: 'from-[#3b120e] via-[#1c0c0f] to-[#0f0708]', text: 'text-orange-300', glow: 'shadow-[0_0_28px_rgba(255,107,43,0.34)]' },
}

const COSMETIC_PNG_MAP = {
  cape_abyss_vortex: './assets/cosmetics/cape_abyss_vortex.png',
  cape_blood_moon: './assets/cosmetics/cape_blood_moon.png',
  cape_galaxy_rift: './assets/cosmetics/cape_galaxy_rift.png',
  cape_glacier_frost: './assets/cosmetics/cape_glacier_frost.png',
  cape_sakura_bloom: './assets/cosmetics/cape_sakura_bloom.png',
  cape_toxic_neon: './assets/cosmetics/cape_toxic_neon.png',
  cape_royal_gold: './assets/cosmetics/cape_royal_gold.png',
  wings_magma_inferno: './assets/cosmetics/wings_magma_inferno.png',
  wings_dragon_abyss: './assets/cosmetics/wings_dragon_abyss.png',
  wings_angel_seraph: './assets/cosmetics/wings_angel_seraph.png',
  wings_demon_void: './assets/cosmetics/wings_demon_void.png',
  wings_cyber_valkyrie: './assets/cosmetics/wings_cyber_valkyrie.png',
  wings_phoenix_flare: './assets/cosmetics/wings_phoenix_flare.png',
  wings_shadow_eclipse: './assets/cosmetics/wings_shadow_eclipse.png',
  wings_ice_frostbite: './assets/cosmetics/wings_ice_frostbite.png',
  wings_galaxy_rift: './assets/cosmetics/wings_galaxy_rift.png',
  wings_nether_wyrm: './assets/cosmetics/wings_nether_wyrm.png',
  wings_ender_sovereign: './assets/cosmetics/wings_ender_sovereign.png',
  wings_crystal_prism: './assets/cosmetics/wings_crystal_prism.png',
  wings_sakura_blossom: './assets/cosmetics/wings_sakura_blossom.png',
  wings_toxic_venom: './assets/cosmetics/wings_toxic_venom.png',
  wings_blood_moon: './assets/cosmetics/wings_blood_moon.png',
  wings_mechanical_gear: './assets/cosmetics/wings_mechanical_gear.png',
  wings_butterfly_aurora: './assets/cosmetics/wings_butterfly_aurora.png',
  back_abyss_scythe: './assets/cosmetics/back_abyss_scythe.png',
  back_inferno_jetpack: './assets/cosmetics/back_inferno_jetpack.png',
  back_dragon_pack: './assets/cosmetics/back_dragon_pack.png',
  hat_solar_halo: './assets/cosmetics/hat_solar_halo.png',
  hat_magma_horns: './assets/cosmetics/hat_magma_horns.png',
  hat_wizard_abyss: './assets/cosmetics/hat_wizard_abyss.png',
  hat_neko_ears: './assets/cosmetics/hat_neko_ears.png',
  mask_oni_demon: './assets/cosmetics/mask_oni_demon.png',
  visor_cyber_neo: './assets/cosmetics/visor_cyber_neo.png',
  pet_mini_phoenix: './assets/cosmetics/pet_mini_phoenix.png',
  pet_mini_bee: './assets/cosmetics/pet_mini_bee.png',
  pet_cyber_robot: './assets/cosmetics/pet_cyber_robot.png',
  pet_baby_slime: './assets/cosmetics/pet_baby_slime.png',
  pet_mini_bat: './assets/cosmetics/pet_mini_bat.png',
  pet_magical_fox: './assets/cosmetics/pet_magical_fox.png',
  trail_lava_steps: './assets/cosmetics/trail_lava_steps.png',
}

export default function CosmeticPreview({ item, size = 96 }) {
  const c = item?.colors || ['#ff6b2b', '#ef4444', '#fbbf24']
  const [c1, c2, c3] = [c[0] || '#1c1012', c[1] || '#ff6b2b', c[2] || '#fbbf24']
  const gid = `cos-${item?.id || 'x'}`
  const cat = item?.category || ''
  const slot = item?.slot || ''
  const imgSrc = COSMETIC_PNG_MAP[item?.id]

  if (imgSrc) {
    const rarity = RARITY_STYLE[item?.rarity] ? item.rarity : 'common'
    return (
      <div
        className={`cos-frame cos-${rarity} shrink-0`}
        style={{ width: size, height: size }}
        title={`${item?.name || 'Cosmetic'} (${RARITY_STYLE[rarity].label})`}
      >
        <span className="cos-floor" />
        <img src={imgSrc} alt={item?.name || 'Cosmetic'} className="cos-art" />
        <span className="cos-gem" />
      </div>
    )
  }

  const renderArt = () => {
    // CAPES
    if (slot === 'cape' || cat === 'cape') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={c1} />
              <stop offset="55%" stopColor={c2} />
              <stop offset="100%" stopColor={c3} />
            </linearGradient>
          </defs>
          <path d="M29 14 H71 L76 88 Q50 82 24 88 Z" fill={`url(#${gid})`} stroke={c3} strokeWidth="2.2" strokeOpacity="0.85" />
          <path d="M35 20 H65 L68 78 Q50 74 32 78 Z" fill="black" fillOpacity="0.22" />
          {/* Emblem */}
          <path d="M50 32 L61 48 L50 64 L39 48 Z" fill={c3} fillOpacity="0.92" />
          <path d="M50 39 L55 48 L50 57 L45 48 Z" fill={c1} />
          <rect x="27" y="12" width="46" height="5" rx="2.5" fill={c3} />
        </svg>
      )
    }

    // WINGS (Dragon / Angel / Demon / Valkyrie)
    if (slot === 'wings' || cat.includes('wings')) {
      const isAngel = cat === 'angel_wings'
      const isBlade = cat === 'cyber_wings'
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={c2} />
              <stop offset="100%" stopColor={c3} />
            </linearGradient>
          </defs>
          {isAngel ? (
            <>
              <path d="M56 54 C42 20, 12 18, 6 42 C18 40, 26 45, 14 54 C26 53, 33 58, 22 66 C38 66, 48 63, 56 54 Z" fill={`url(#${gid})`} stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" />
              <path d="M64 54 C78 20, 108 18, 114 42 C102 40, 94 45, 106 54 C94 53, 87 58, 98 66 C82 66, 72 63, 64 54 Z" fill={`url(#${gid})`} stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" />
            </>
          ) : isBlade ? (
            <>
              <path d="M56 52 L14 20 L38 42 L8 40 L40 56 L18 68 L56 60 Z" fill={`url(#${gid})`} stroke={c3} strokeWidth="1.8" />
              <path d="M64 52 L106 20 L82 42 L112 40 L80 56 L102 68 L64 60 Z" fill={`url(#${gid})`} stroke={c3} strokeWidth="1.8" />
            </>
          ) : (
            <>
              <path d="M56 52 L28 18 L6 32 L22 44 L10 62 L32 56 L26 74 L48 64 L56 52 Z" fill={c1} stroke={c2} strokeWidth="2.4" />
              <path d="M64 52 L92 18 L114 32 L98 44 L110 62 L88 56 L94 74 L72 64 L64 52 Z" fill={c1} stroke={c2} strokeWidth="2.4" />
              <path d="M55 52 L28 24 M54 54 L20 44 M54 56 L30 58" stroke={c3} strokeWidth="1.6" strokeOpacity="0.85" />
              <path d="M65 52 L92 24 M66 54 L100 44 M66 56 L90 58" stroke={c3} strokeWidth="1.6" strokeOpacity="0.85" />
            </>
          )}
          <circle cx="60" cy="54" r="6" fill={c3} />
        </svg>
      )
    }

    // BACK (Katana)
    if (slot === 'back') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={c3} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          <g strokeLinecap="round">
            <line x1="20" y1="80" x2="72" y2="26" stroke={`url(#${gid})`} strokeWidth="6" />
            <line x1="22" y1="78" x2="70" y2="28" stroke="#fff" strokeWidth="1.5" strokeOpacity="0.7" />
            <line x1="62" y1="22" x2="78" y2="38" stroke={c3} strokeWidth="4" />
            <line x1="70" y1="28" x2="84" y2="14" stroke={c1} strokeWidth="5" />
            <line x1="80" y1="80" x2="28" y2="26" stroke={`url(#${gid})`} strokeWidth="6" />
            <line x1="78" y1="78" x2="30" y2="28" stroke="#fff" strokeWidth="1.5" strokeOpacity="0.7" />
            <line x1="38" y1="22" x2="22" y2="38" stroke={c3} strokeWidth="4" />
            <line x1="30" y1="28" x2="16" y2="14" stroke={c1} strokeWidth="5" />
          </g>
        </svg>
      )
    }

    // HEAD / CROWN / HORNS / HALO
    if (slot === 'head') {
      if (item?.id?.includes('horns')) {
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <path d="M22 68 Q12 42 26 20 Q28 40 38 56 Z" fill={c1} stroke={c2} strokeWidth="2.5" />
            <path d="M78 68 Q88 42 74 20 Q72 40 62 56 Z" fill={c1} stroke={c2} strokeWidth="2.5" />
            <path d="M24 30 Q26 42 32 54 M76 30 Q74 42 68 54" stroke={c3} strokeWidth="2" />
            <rect x="28" y="64" width="44" height="8" rx="4" fill={c2} fillOpacity="0.4" />
          </svg>
        )
      }
      if (item?.id?.includes('halo')) {
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <ellipse cx="50" cy="48" rx="34" ry="12" fill="none" stroke={c2} strokeWidth="7" strokeOpacity="0.45" />
            <ellipse cx="50" cy="48" rx="34" ry="12" fill="none" stroke={c3} strokeWidth="3.5" />
            <circle cx="50" cy="36" r="3" fill="#fff" />
            <circle cx="24" cy="48" r="2.2" fill={c3} />
            <circle cx="76" cy="48" r="2.2" fill={c3} />
          </svg>
        )
      }
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c3} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          <path d="M16 68 L20 32 L36 48 L50 22 L64 48 L80 32 L84 68 Z" fill={`url(#${gid})`} stroke="#fff" strokeWidth="1.5" strokeOpacity="0.6" />
          <rect x="16" y="64" width="68" height="10" rx="3" fill={c1} stroke={c3} strokeWidth="1.6" />
          <circle cx="50" cy="44" r="5" fill={c1} stroke="#fff" strokeWidth="1.5" />
          <circle cx="32" cy="56" r="3.5" fill={c3} />
          <circle cx="68" cy="56" r="3.5" fill={c3} />
        </svg>
      )
    }

    // FACE / MASK
    if (slot === 'face') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M22 28 L34 18 L44 30 H56 L66 18 L78 28 L74 64 L50 84 L26 64 Z" fill={c1} stroke={c2} strokeWidth="2.6" />
          <path d="M32 48 L44 45 L42 54 Z" fill={c2} />
          <path d="M68 48 L56 45 L58 54 Z" fill={c2} />
          <path d="M50 34 L54 42 L50 50 L46 42 Z" fill={c3} />
          <path d="M38 66 Q50 74 62 66" stroke={c2} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      )
    }

    // PETS (Shoulder / Floating)
    if (slot === 'shoulder_pet' || slot === 'floating_pet') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="30" fill={c2} fillOpacity="0.16" />
          {slot === 'floating_pet' ? (
            <>
              <ellipse cx="50" cy="50" rx="34" ry="12" fill="none" stroke={c2} strokeWidth="2" transform="rotate(-18 50 50)" strokeOpacity="0.7" />
              <circle cx="50" cy="50" r="18" fill={c1} stroke={c2} strokeWidth="3" />
              <circle cx="50" cy="50" r="10" fill={c3} />
              <circle cx="44" cy="44" r="3.5" fill="#fff" />
            </>
          ) : (
            <>
              {/* Cute voxel dragon/phoenix/wolf head */}
              <path d="M28 38 L22 20 L38 30 H62 L78 20 L72 38 Z" fill={c2} stroke={c3} strokeWidth="1.6" />
              <rect x="26" y="34" width="48" height="40" rx="10" fill={c1} stroke={c2} strokeWidth="2.5" />
              <rect x="34" y="48" width="10" height="8" rx="2" fill={c3} />
              <rect x="56" y="48" width="10" height="8" rx="2" fill={c3} />
              <rect x="44" y="61" width="12" height="4" rx="2" fill={c2} />
            </>
          )}
        </svg>
      )
    }

    // AURA / PARTICLES / TRAIL / NAME TAG / EMOTE
    if (slot === 'aura') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="70" rx="36" ry="12" fill="none" stroke={c2} strokeWidth="3" />
          <ellipse cx="50" cy="52" rx="28" ry="10" fill="none" stroke={c3} strokeWidth="2.2" transform="rotate(14 50 52)" />
          <ellipse cx="50" cy="34" rx="20" ry="8" fill="none" stroke={c2} strokeWidth="1.8" transform="rotate(-14 50 34)" />
          <circle cx="50" cy="50" r="8" fill={c3} fillOpacity="0.85" />
        </svg>
      )
    }
    if (slot === 'particles') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {[[26, 30, 5, c2], [68, 26, 6, c3], [48, 48, 7, c2], [32, 68, 4, c3], [74, 62, 5, c2], [54, 76, 3.5, '#fff']].map(([x, y, r, col], i) => (
            <path key={i} d={`M${x} ${y - r * 1.6} L${x + r * 0.5} ${y - r * 0.5} L${x + r * 1.6} ${y} L${x + r * 0.5} ${y + r * 0.5} L${x} ${y + r * 1.6} L${x - r * 0.5} ${y + r * 0.5} L${x - r * 1.6} ${y} L${x - r * 0.5} ${y - r * 0.5} Z`} fill={col} />
          ))}
        </svg>
      )
    }
    if (slot === 'trail') {
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="32" cy="72" rx="11" ry="6" fill={c2} transform="rotate(-20 32 72)" />
          <ellipse cx="54" cy="52" rx="11" ry="6" fill={c3} transform="rotate(-20 54 52)" />
          <ellipse cx="72" cy="30" rx="10" ry="5.5" fill={c2} fillOpacity="0.7" transform="rotate(-20 72 30)" />
        </svg>
      )
    }
    if (slot === 'name_tag') {
      return (
        <svg viewBox="0 0 120 80" className="w-full h-full">
          <rect x="10" y="24" width="100" height="32" rx="8" fill={c1} stroke={c2} strokeWidth="2.5" />
          <text x="60" y="45" textAnchor="middle" fill={c3} fontSize="14" fontWeight="900" fontFamily="sans-serif">ABYSS</text>
        </svg>
      )
    }
    // Emote
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <circle cx="50" cy="50" r="32" fill={c1} stroke={c2} strokeWidth="3" />
        <circle cx="38" cy="43" r="4.5" fill={c3} />
        <circle cx="62" cy="43" r="4.5" fill={c3} />
        <path d="M34 58 Q50 74 66 58" fill="none" stroke={c3} strokeWidth="4" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <div
      className={`relative rounded-2xl bg-black/45 border border-white/10 flex items-center justify-center overflow-hidden p-2 ${RARITY_STYLE[item?.rarity]?.glow || ''}`}
      style={{ width: size, height: size }}
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{ background: `radial-gradient(circle at 50% 55%, ${c2}, transparent 70%)` }}
      />
      <div className="relative z-10 w-full h-full flex items-center justify-center">{renderArt()}</div>
    </div>
  )
}
