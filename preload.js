const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // === Cập nhật ===
    checkForUpdates: () => {
        ipcRenderer.send('check-for-updates');
    },
    onUpdateStatus: (callback) => {
        // Lắng nghe trạng thái cập nhật từ main process
        ipcRenderer.on('update-status', (event, text) => callback(text));
        // Dọn dẹp listener khi không cần nữa (tùy chọn)
        return () => ipcRenderer.removeAllListeners('update-status');
    },
    
    // === Lấy Version ===
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),

    // === Dark Mode (Không cần nữa vì bạn đã xử lý trực tiếp trên Renderer) ===
    // Thêm nếu bạn muốn main process biết về trạng thái Dark Mode
    toggleDarkMode: (isDark) => ipcRenderer.send('toggle-dark-mode', isDark)
});