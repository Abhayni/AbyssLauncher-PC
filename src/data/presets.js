export const WALLPAPER_PRESETS = [
  { id: 'abyss_magma', label: 'Magma Cavern', image: './assets/abyss_magma.jpg', gradient: 'linear-gradient(135deg, #1b0c0c, #3b130c, #f97316)' },
  { id: 'abyss_space', label: 'Space Citadel', image: './assets/abyss_space.jpg', gradient: 'linear-gradient(135deg, #061326, #102a45, #22d3ee)' },
  { id: 'golden_hour', label: 'Golden Hour', gradient: 'linear-gradient(160deg, #1e1214 0%, #5c2b21 48%, #f59e0b 100%)' },
  { id: 'cozy_cave', label: 'Cozy Cave', gradient: 'linear-gradient(160deg, #141016 0%, #2d1b28 45%, #7c2d12 100%)' },
  { id: 'crimson_rift', label: 'Crimson Rift', gradient: 'linear-gradient(135deg, #120608 0%, #3b0a14 55%, #dc2626 100%)' },
  { id: 'oled_black', label: 'OLED Obsidian', gradient: 'linear-gradient(135deg, #050505 0%, #120c0c 100%)' },
]

export const PARTICLE_EFFECTS = [
  { id: 'ABYSS_EMBERS', label: 'Lava Embers' },
  { id: 'SNOW', label: 'Snow' },
  { id: 'STARFIELD', label: 'Stars' },
  { id: 'FIREFLIES', label: 'Fireflies' },
  { id: 'RAIN', label: 'Rain' },
  { id: 'FIREWORKS', label: 'Fireworks' },
  { id: 'OFF', label: 'Off' },
]

export const CAPE_PRESETS = [
  { id: 'abyss_vortex', label: 'Abyss Vortex', url: './assets/capes/abyss_vortex.png', color: '#f97316' },
  { id: 'abyss_void', label: 'Abyss Void', url: './assets/capes/abyss_void.png', color: '#7c3aed' },
  { id: 'blood_moon', label: 'Blood Moon', url: './assets/capes/blood_moon.png', color: '#e11d48' },
  { id: 'galaxy_rift', label: 'Galaxy Rift', url: './assets/capes/galaxy_rift.png', color: '#22d3ee' },
  { id: 'glacier_frost', label: 'Glacier Frost', url: './assets/capes/glacier_frost.png', color: '#38bdf8' },
  { id: 'sakura_bloom', label: 'Sakura Bloom', url: './assets/capes/sakura_bloom.png', color: '#f472b6' },
  { id: 'toxic_neon', label: 'Toxic Neon', url: './assets/capes/toxic_neon.png', color: '#4ade80' },
  { id: 'royal_gold', label: 'Royal Gold', url: './assets/capes/royal_gold.png', color: '#fbbf24' },
  { id: 'crimson_core', label: 'Crimson Inferno', url: './assets/capes/crimson_core.png', color: '#ef4444' },
  { id: 'neon_rift', label: 'Neon Rift', url: './assets/capes/neon_rift.png', color: '#ec4899' },
  { id: 'cyber_cyan', label: 'Cyber Cyan', url: './assets/capes/cyber_cyan.png', color: '#22d3ee' },
  { id: 'emerald_pulse', label: 'Emerald', url: './assets/capes/emerald_pulse.png', color: '#10b981' },
  { id: 'none', label: 'No Cape', url: null, color: '#64748b' },
]

export const FPS_PROFILES = [
  {
    id: 'ULTRA_FPS',
    label: 'ULTRA FPS',
    badge: 'Max Frames',
    desc: 'Aggressive G1GC low-pause tuning + 1280×720',
    jvmArgs: '-XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=20 -XX:+UnlockExperimentalVMOptions -XX:+DisableExplicitGC',
    width: 1280,
    height: 720,
    ramFactor: 0.4,
  },
  {
    id: 'BALANCED',
    label: 'BALANCED',
    badge: 'Recommended',
    desc: 'Smooth frame pacing + crisp 1600×900',
    jvmArgs: '-XX:+UseG1GC -XX:+DisableExplicitGC -XX:MaxGCPauseMillis=35',
    width: 1600,
    height: 900,
    ramFactor: 0.5,
  },
  {
    id: 'HIGH_HD',
    label: 'HIGH HD',
    badge: 'Shaders Ready',
    desc: 'Higher heap + 1920×1080 fullscreen ready',
    jvmArgs: '-XX:+UseG1GC -XX:+UnlockExperimentalVMOptions -XX:G1NewSizePercent=20 -XX:G1ReservePercent=20 -XX:MaxGCPauseMillis=50',
    width: 1920,
    height: 1080,
    ramFactor: 0.6,
  },
]

export const ABYSS_CORE_MODS = [
  'Fabric API', 'Sodium', 'Lithium', 'FerriteCore', 'ImmediatelyFast',
  'EntityCulling', 'ModernFix', 'Krypton', 'BadOptimizations', 'Dynamic FPS',
  'Mod Menu', 'Cloth Config', 'YACL', 'Zoomify', 'WaveyCapes',
]
