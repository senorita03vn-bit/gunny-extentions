const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onAppVersion: (callback) => ipcRenderer.on('app_version', (_, version) => callback(version)),
  onUpdateStatus: (callback) => ipcRenderer.on('update_status', (_, msg) => callback(msg)),
  checkUpdate: () => ipcRenderer.send('check_for_update'),
});
