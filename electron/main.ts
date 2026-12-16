import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron';
import fs from 'fs';
import path from 'path';

let mainWindow: BrowserWindow | null = null;

function resolveIconPath(): string {
  const candidates = [
    path.join(__dirname, '..', 'assets', 'icon.png'),
    path.join(process.resourcesPath || '', 'assets', 'icon.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 760,
    minHeight: 620,
    title: 'ADF Tracker',
    icon: resolveIconPath(),
    backgroundColor: '#f3f4f2',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  const devUrl =
    process.env.VITE_DEV_SERVER_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:5174' : '');

  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.setAppUserModelId('com.vojislav77.adftracker');

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('export:json', async (_event, jsonContent: string, defaultName: string) => {
  if (!mainWindow) return { saved: false };
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export ADF Tracker Data',
    defaultPath: defaultName,
    filters: [{ name: 'JSON Backup', extensions: ['json'] }],
  });
  if (result.canceled || !result.filePath) {
    return { saved: false };
  }
  fs.writeFileSync(result.filePath, jsonContent, 'utf-8');
  return { saved: true, filePath: result.filePath };
});

ipcMain.handle('import:json', async () => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import ADF Tracker Data',
    properties: ['openFile'],
    filters: [{ name: 'JSON Backup', extensions: ['json'] }],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }
  const content = fs.readFileSync(result.filePaths[0], 'utf-8');
  return { canceled: false, content, filePath: result.filePaths[0] };
});

ipcMain.handle('window:setThemeBackground', (_event, theme: 'light' | 'dark') => {
  if (!mainWindow) return;
  mainWindow.setBackgroundColor(theme === 'dark' ? '#161918' : '#f3f4f2');
});
