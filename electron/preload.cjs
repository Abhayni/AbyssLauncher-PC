const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('abyssAPI', {
  isElectron: true,
  minimize: () => ipcRenderer.send('win:minimize'),
  maximize: () => ipcRenderer.send('win:maximize'),
  close: () => ipcRenderer.send('win:close'),

  getSystemInfo: () => ipcRenderer.invoke('system:info'),
  loadConfig: () => ipcRenderer.invoke('config:load'),
  saveConfig: (cfg) => ipcRenderer.invoke('config:save', cfg),
  offlineUuid: (name) => ipcRenderer.invoke('account:offlineUuid', name),
  checkJava: (javaPath) => ipcRenderer.invoke('java:check', javaPath),
  autoFindJava: (mcVersion) => ipcRenderer.invoke('java:autoFind', mcVersion),
  listAllJava: () => ipcRenderer.invoke('java:listAll'),
  installJava: (major) => ipcRenderer.invoke('java:install', major),
  openFolder: (subpath) => ipcRenderer.invoke('folder:open', subpath),
  openExternal: (url) => ipcRenderer.invoke('external:open', url),
  pickImage: () => ipcRenderer.invoke('dialog:pickImage'),
  createShortcuts: () => ipcRenderer.invoke('app:createShortcuts'),

  listWardrobeAssets: () => ipcRenderer.invoke('wardrobe:listAssets'),
  uploadWardrobeAsset: (type) => ipcRenderer.invoke('wardrobe:uploadAsset', type),
  saveWardrobeAsset: (payload) => ipcRenderer.invoke('wardrobe:saveAsset', payload),
  renameWardrobeAsset: (payload) => ipcRenderer.invoke('wardrobe:renameAsset', payload),
  setSkinAssetModel: (payload) => ipcRenderer.invoke('wardrobe:setSkinModel', payload),
  touchWardrobeAsset: (payload) => ipcRenderer.invoke('wardrobe:touchAsset', payload),
  deleteWardrobeAsset: (payload) => ipcRenderer.invoke('wardrobe:deleteAsset', payload),
  syncCosmetics: (payload) => ipcRenderer.invoke('wardrobe:syncCosmetics', payload),
  clearPortalSession: () => ipcRenderer.invoke('session:clear'),

  isMaximized: () => ipcRenderer.invoke('win:isMaximized'),
  onMaximizedChange: (cb) => {
    const fn = (_e, val) => cb(val)
    ipcRenderer.on('win:maximized', fn)
    return () => ipcRenderer.removeListener('win:maximized', fn)
  },

  listMods: (instanceId) => ipcRenderer.invoke('instance:listMods', instanceId),
  listFiles: (payload) => ipcRenderer.invoke('instance:listFiles', payload),
  toggleFile: (payload) => ipcRenderer.invoke('instance:toggleFile', payload),
  deleteFile: (payload) => ipcRenderer.invoke('instance:deleteFile', payload),
  uploadFiles: (payload) => ipcRenderer.invoke('instance:uploadFiles', payload),
  getInstanceStats: (instanceId) => ipcRenderer.invoke('instance:stats', instanceId),
  duplicateInstance: (payload) => ipcRenderer.invoke('instance:duplicate', payload),
  toggleMod: (payload) => ipcRenderer.invoke('instance:toggleMod', payload),
  deleteMod: (payload) => ipcRenderer.invoke('instance:deleteMod', payload),

  getMcVersions: (includeSnapshots = false) => ipcRenderer.invoke('mc:versions', includeSnapshots),
  getFabricLoaders: (mcVersion) => ipcRenderer.invoke('fabric:loaders', mcVersion),
  searchModrinth: (params) => ipcRenderer.invoke('modrinth:search', params),
  installModrinthMod: (params) => ipcRenderer.invoke('modrinth:install', params),
  installModrinthAsset: (params) => ipcRenderer.invoke('modrinth:installAsset', params),
  installFpsMods: (params) => ipcRenderer.invoke('abyss:installFpsMods', params),
  autoTune: (params) => ipcRenderer.invoke('abyss:autoTune', params),
  applyAutoTune: (params) => ipcRenderer.invoke('abyss:applyAutoTune', params),
  checkModUpdates: (params) => ipcRenderer.invoke('abyss:checkModUpdates', params),
  updateMod: (params) => ipcRenderer.invoke('abyss:updateMod', params),
  fingerprintMods: (instanceId) => ipcRenderer.invoke('abyss:fingerprintMods', instanceId),
  analyzeCrash: (params) => ipcRenderer.invoke('abyss:analyzeCrash', params),
  applyCrashFix: (params) => ipcRenderer.invoke('abyss:applyCrashFix', params),
  searchCurseForge: (params) => ipcRenderer.invoke('curseforge:search', params),
  launchGame: (params) => ipcRenderer.invoke('game:launch', params),
  stopGame: () => ipcRenderer.invoke('game:stop'),

  onLaunchLog: (cb) => {
    const fn = (_e, data) => cb(data)
    ipcRenderer.on('launch:log', fn)
    return () => ipcRenderer.removeListener('launch:log', fn)
  },
  onLaunchStatus: (cb) => {
    const fn = (_e, data) => cb(data)
    ipcRenderer.on('launch:status', fn)
    return () => ipcRenderer.removeListener('launch:status', fn)
  },
  onFpsModsProgress: (cb) => {
    const fn = (_e, data) => cb(data)
    ipcRenderer.on('fpsmods:progress', fn)
    return () => ipcRenderer.removeListener('fpsmods:progress', fn)
  },
})
