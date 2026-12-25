export const WALLPAPER_PRESETS = [
  { id: 'abyss_space', label: 'Space Citadel', image: './assets/abyss_space.jpg', gradient: 'linear-gradient(135deg, #061326, #102a45, #22d3ee)' },
  { id: 'abyss_void', label: 'Abyss Void', gradient: 'linear-gradient(135deg, #0f0924 0%, #060812 50%, #071d29 100%)' },
  { id: 'neon_rift', label: 'Neon Rift', gradient: 'linear-gradient(135deg, #280a45 0%, #0c0a1e 50%, #3e0a26 100%)' },
  { id: 'cyber_cyan', label: 'Cyber Cyan', gradient: 'linear-gradient(135deg, #041c2b 0%, #060812 50%, #0a2e3f 100%)' },
  { id: 'nebula', label: 'Nebula', gradient: 'linear-gradient(135deg, #140d33 0%, #090d1f 50%, #221142 100%)' },
  { id: 'oled_black', label: 'OLED Off', gradient: 'linear-gradient(135deg, #000000 0%, #05070c 100%)' },
]

export const PARTICLE_EFFECTS = [
  { id: 'ABYSS_EMBERS', label: 'Embers' },
  { id: 'STARFIELD', label: 'Stars' },
  { id: 'SNOW', label: 'Snow' },
  { id: 'RAIN', label: 'Rain' },
  { id: 'FIREFLIES', label: 'Fireflies' },
  { id: 'FIREWORKS', label: 'Fireworks' },
  { id: 'BATS', label: 'Bats' },
  { id: 'HEARTS', label: 'Hearts' },
  { id: 'OFF', label: 'Off' },
]

export const CAPE_PRESETS = [
  { id: 'abyss_void', label: 'Abyss Void', url: './assets/capes/abyss_void.png', color: '#7c3aed' },
  { id: 'neon_rift', label: 'Neon Rift', url: './assets/capes/neon_rift.png', color: '#ec4899' },
  { id: 'cyber_cyan', label: 'Cyber Cyan', url: './assets/capes/cyber_cyan.png', color: '#22d3ee' },
  { id: 'crimson_core', label: 'Crimson', url: './assets/capes/crimson_core.png', color: '#ef4444' },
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
