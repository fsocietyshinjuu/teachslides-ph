const { contextBridge, ipcRenderer } = require('electron');

function subscribeMenu(callback) {
  const listener = (_event, action) => callback(action);
  ipcRenderer.on('menu:action', listener);
  return () => ipcRenderer.removeListener('menu:action', listener);
}

contextBridge.exposeInMainWorld('teach', {
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    save: (patch) => ipcRenderer.invoke('settings:save', patch),
  },
  ai: {
    generate: (input) => ipcRenderer.invoke('ai:generate', input),
    test: (config) => ipcRenderer.invoke('ai:test', config),
    rewrite: (input) => ipcRenderer.invoke('ai:rewrite', input),
  },
  lessons: {
    list: () => ipcRenderer.invoke('lessons:list'),
    get: (id) => ipcRenderer.invoke('lessons:get', id),
    save: (deck) => ipcRenderer.invoke('lessons:save', deck),
    remove: (id) => ipcRenderer.invoke('lessons:delete', id),
    duplicate: (id) => ipcRenderer.invoke('lessons:duplicate', id),
    importFile: () => ipcRenderer.invoke('lessons:import'),
    exportJson: (deck) => ipcRenderer.invoke('lessons:export-json', deck),
  },
  exportDeck: {
    pptx: (payload) => ipcRenderer.invoke('export:pptx', payload),
    pdf: (payload) => ipcRenderer.invoke('export:pdf', payload),
  },
  app: {
    info: () => ipcRenderer.invoke('app:info'),
    openDataFolder: () => ipcRenderer.invoke('app:open-data-folder'),
    openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
    showItemInFolder: (filePath) => ipcRenderer.invoke('app:show-item', filePath),
  },
  onMenu: subscribeMenu,
});
