import { app, BrowserWindow } from 'electron';
import { join } from 'path';

// This is a minimal implementation for build testing
// Full implementation will be completed in Phase 3.7

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js'),
    },
  });

  // Temporarily force dev server for testing
  mainWindow.loadURL('http://localhost:3005');
  mainWindow.webContents.openDevTools();

  // if (process.env.NODE_ENV === 'development') {
  //   mainWindow.loadURL('http://localhost:3000');
  //   mainWindow.webContents.openDevTools();
  // } else {
  //   mainWindow.loadFile(join(__dirname, '../renderer/public/index.html'));
  // }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
