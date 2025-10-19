const { app, BrowserWindow, shell, autoUpdater, dialog } = require('electron');
const path = require('path');

// 🧩 URL GitHub dùng để kiểm tra bản update (nhớ sửa lại nếu repo khác)
const server = 'https://update.electronjs.org';
const feed = `${server}/senorita03vn-bit/gunny-extentions/${process.platform}-${process.arch}/${app.getVersion()}`;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  // 🧱 Load giao diện chính
  win.loadFile('Gunny.html');

  // 🧩 Mở link ngoài bằng trình duyệt mặc định
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('http')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // 🔄 Kiểm tra cập nhật khi app sẵn sàng
  autoUpdater.setFeedURL({ url: feed });
  autoUpdater.checkForUpdates();
}

// 🔁 Sự kiện khi có bản cập nhật
autoUpdater.on('update-available', () => {
  dialog.showMessageBox({
    type: 'info',
    title: 'Cập nhật mới',
    message: 'Đang tải bản cập nhật mới...',
  });
});

autoUpdater.on('update-downloaded', () => {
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

// 🚀 Khởi động app
app.whenReady().then(createWindow);

// 🧹 Đóng app khi tất cả cửa sổ tắt (trừ macOS)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
