# Abyss Launcher PC

Cosmic, high-FPS **Minecraft: Java Edition** desktop launcher created by **Abhay (@Abhayni)** — built with **Electron + React + Vite + Tailwind CSS + skinview3d + minecraft-launcher-core**.

Companion Android edition: https://github.com/Abhayni/AbyssLauncher

## Features
- **Cosmic Voxel Citadel UI**: Frameless frosted-glass desktop window, slim left navigation rail with glowing electric-cyan active bar, full-bleed cosmic wallpaper, and floating bottom launch dock.
- **Real Interactive 3D Character + Abyss Capes**: Drag 360° `skinview3d` showcase standing on a glowing holographic cyan pedestal ring, 5 custom 64×32 Abyss capes + custom PNG Skin/Cape import, and independent **Character Anim** & **Cape Anim** toggles.
- **Manageable Instances & Per-Instance FPS Profiles**: Create Vanilla or Fabric instances directly from Mojang's live version manifest, tune `ULTRA FPS` / `BALANCED` / `HIGH HD` JVM flags, RAM heap, and window resolution per instance.
- **Dynamic 15-Mod Fabric FPS Auto-Installer**: Choose **"Do you want Abyss FPS Mods?"** when creating any Fabric instance to auto-install compatible Modrinth builds (`Fabric API`, `Sodium`, `Lithium`, `FerriteCore`, `ImmediatelyFast`, `EntityCulling`, `ModernFix`, `Krypton`, `BadOptimizations`, `Dynamic FPS`, `Mod Menu`, `Cloth Config`, `YACL`, `Zoomify`, `WaveyCapes`).
- **Live Modrinth Browser & Installed Mods Manager**: Search, install, enable/disable, or remove mods directly inside each instance's `mods/` folder.
- **9 Live Particle Animations**: `Abyss Embers`, `Starfield`, `Snow`, `Rain`, `Fireflies`, `Fireworks`, `Bats`, `Hearts`, and `Off`.
- **Live Console Drawer**: Real-time download progress and Minecraft stdout/stderr log viewer.

## Notes
- Official Mojang/Hypixel servers only display Mojang-verified capes to other players; local Abyss capes appear inside the launcher's 3D previews and pair with mods like `WaveyCapes` / `CustomSkinLoader`.
- Online Microsoft login requires registering an Azure OAuth app client ID; Offline accounts with valid MD5 offline UUIDs work out of the box.

## Build Locally
```bash
npm install
npm run build
npm run dist:win   # Windows .exe (NSIS + Portable)
npm run dist:linux # Linux .AppImage
```

## License
GPL-3.0
