import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('adfTrackerApi', {
  isElectron: true,
  exportJson: (jsonContent: string, defaultName: string) =>
    ipcRenderer.invoke('export:json', jsonContent, defaultName) as Promise<{
      saved: boolean;
      filePath?: string;
    }>,
  importJson: () =>
    ipcRenderer.invoke('import:json') as Promise<{
      canceled: boolean;
      content?: string;
      filePath?: string;
    }>,
  setThemeBackground: (theme: 'light' | 'dark') =>
    ipcRenderer.invoke('window:setThemeBackground', theme) as Promise<void>,
});
