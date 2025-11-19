const { app, BrowserWindow, dialog, shell, ipcMain } = require('electron');
const path = require('path');
const log = require('electron-log');
const { autoUpdater } = require('electron-updater');

// ⚡ Ghi log update
log.transports.file.resolvePathFn = () => path.join(app.getPath('userData'), 'gunny-updater.log');
autoUpdater.logger = log;
autoUpdater.logger.transports.file.level = 'info';
log.info('🚀 Gunny Extentions khởi động...');

let mainWindow;

// 🪟 Cửa sổ chính
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, 'assets/images/logo.ico'), // ← Thêm icon
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  mainWindow.loadFile('Gunny.html');

  // Mở link ngoài
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('http')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // ❌ Bỏ kiểm tra cập nhật tự động khi load
  // mainWindow.webContents.on('did-finish-load', () => {
  //   checkForUpdates();
  // });
}

// 🔄 Cập nhật dùng electron-updater
function checkForUpdates() {
  log.info('🔍 Kiểm tra bản cập nhật...');
  autoUpdater.autoDownload = true;

  autoUpdater.removeAllListeners(); // ✅ tránh trùng nhiều hộp thoại

  autoUpdater.on('checking-for-update', () => sendStatus('🔎 Đang kiểm tra cập nhật...'));

  autoUpdater.on('update-available', (info) => {
    sendStatus(`⚡ Có bản mới ${info.version}`);
    dialog.showMessageBox({
      type: 'info',
      title: 'Cập nhật mới',
      message: `Đã có phiên bản mới (${info.version}). Ứng dụng sẽ tự động tải.`,
    });
  });

  autoUpdater.on('update-not-available', () => {
    sendStatus('✅ Ứng dụng đang ở phiên bản mới nhất.');
    dialog.showMessageBox({
      type: 'info',
      title: 'Phiên bản hiện tại',
      message: 'Bạn đang dùng bản mới nhất.',
    });
  });

  autoUpdater.on('error', (err) => {
    sendStatus(`❌ Lỗi cập nhật: ${err.message}`);
    dialog.showErrorBox('Lỗi cập nhật', err == null ? 'unknown' : (err.stack || err).toString());
  });

  autoUpdater.on('download-progress', (progressObj) => {
    const percent = Math.floor(progressObj.percent);
    sendStatus(`⬇️ Đang tải: ${percent}%`);
    if (mainWindow) mainWindow.setTitle(`Gunny Solver - Đang tải ${percent}%`);
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendStatus('✅ Đã tải xong bản mới.');
    dialog
      .showMessageBox({
        type: 'info',
        title: 'Cập nhật sẵn sàng',
        message: 'Đã tải xong bản mới. Khởi động lại để áp dụng?',
        buttons: ['Khởi động lại', 'Để sau'],
      })
      .then((result) => {
        if (result.response === 0) autoUpdater.quitAndInstall();
      });
  });

  autoUpdater.checkForUpdates();
}

// ⚙️ IPC từ renderer
ipcMain.on('check-for-updates', () => {
  log.info('🟢 Người dùng bấm kiểm tra cập nhật.');
  checkForUpdates();
});

ipcMain.handle('get-app-version', () => app.getVersion());

// 🌙 IPC Dark Mode
ipcMain.on('toggle-dark-mode', (event, isDark) => {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send('apply-dark-mode', isDark);
  }
});

// 📨 Gửi thông tin status về renderer
function sendStatus(text) {
  log.info(text);
  if (mainWindow) mainWindow.webContents.send('update-status', text);
}

// 🚀 Khởi động
app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
