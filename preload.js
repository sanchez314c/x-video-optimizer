// ══════════════════════════════════════════════════════════════════════
// X Video Optimizer — Preload Script
// contextBridge IPC: exposes a vetted API surface to the renderer.
// nodeIntegration is OFF and contextIsolation is ON in main.js, so this
// script is the only path the renderer has to reach the main process.
// ══════════════════════════════════════════════════════════════════════

const { contextBridge, ipcRenderer } = require('electron');

// ── Application API ──────────────────────────────────────────────────────────
// Exposed as window.api in the renderer.
contextBridge.exposeInMainWorld('api', {
  // Environment / detection
  checkFfmpeg: () => ipcRenderer.invoke('check:ffmpeg'),
  checkGpu: () => ipcRenderer.invoke('check:gpu'),

  // File handling
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  getFileSize: (filePath) => ipcRenderer.invoke('file:getSize', filePath),

  // Encode lifecycle
  optimizeVideo: (inputPath, outputPath, codec) =>
    ipcRenderer.invoke('process:optimize', inputPath, outputPath, codec),
  cancelOptimization: () => ipcRenderer.invoke('process:cancel'),

  // Shell integration
  showItemInFolder: (filePath) => ipcRenderer.invoke('shell:showItem', filePath),

  // Main → Renderer event subscriptions.
  // Wrapper functions hide the raw IpcRendererEvent object — renderer only
  // sees the payload. Use removeAllListeners to clean up between sessions
  // (renderer.js resetUI re-registers after teardown).
  onStarted: (callback) => ipcRenderer.on('optimize:started', (_event, data) => callback(data)),
  onProgress: (callback) => ipcRenderer.on('optimize:progress', (_event, data) => callback(data)),
  onComplete: (callback) => ipcRenderer.on('optimize:complete', (_event, data) => callback(data)),
  onError: (callback) => ipcRenderer.on('optimize:error', (_event, data) => callback(data)),

  removeAllListeners: () => {
    ipcRenderer.removeAllListeners('optimize:started');
    ipcRenderer.removeAllListeners('optimize:progress');
    ipcRenderer.removeAllListeners('optimize:complete');
    ipcRenderer.removeAllListeners('optimize:error');
  },
});

// ── Window / Shell Control API ───────────────────────────────────────────────
// Exposed as window.electronAPI in the renderer. Kept separate from `api` so
// frame controls and external-link helpers stay out of the encode surface.
contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
});
