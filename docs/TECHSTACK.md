# Tech Stack

X Video Optimizer — v3.0.1

## Runtime

| Component | Version | Role |
|-----------|---------|------|
| Electron | 28.3.3 | Desktop application framework |
| Node.js | 24 (LTS) | JavaScript runtime |
| Chromium | bundled with Electron 28 | Renderer process |

## Frontend

| Technology | Usage |
|-----------|-------|
| HTML5 | App structure (frameless window, drop zone) |
| CSS3 | Dark Neo Glass theme, CSS custom properties, glassmorphism |
| Vanilla JavaScript (ES6+) | UI logic, drag-drop, progress display |

## Backend (Main Process)

| Technology | Usage |
|-----------|-------|
| Node.js built-ins | `child_process.spawn`, `fs`, `path` |
| FFmpeg | Video encoding engine (system install) |
| contextBridge IPC | Secure renderer ↔ main communication |

## GPU Acceleration

| Encoder | API | Platform |
|---------|-----|---------|
| h264_nvenc / hevc_nvenc | NVIDIA NVENC | Linux, Windows |
| h264_videotoolbox / hevc_videotoolbox | Apple VideoToolbox | macOS |
| h264_vaapi / hevc_vaapi | AMD/Intel VAAPI | Linux |
| h264_qsv / hevc_qsv | Intel Quick Sync | Linux, Windows |
| libx264 / libx265 | Software | All platforms |

## Build Tools

| Tool | Version | Purpose |
|------|---------|---------|
| electron-builder | ^24.13.3 | Package and distribute Electron app |
| npm | system | Package management |

## Build Targets

| Target | Format | Platform |
|--------|--------|---------|
| AppImage | `.AppImage` | Linux (universal) |
| DEB | `.deb` | Debian/Ubuntu |
| DMG | `.dmg` | macOS |
| NSIS installer | `.exe` | Windows |

## System Dependencies (not bundled)

| Dependency | Purpose | Install |
|-----------|---------|---------|
| FFmpeg | Video encoding | `apt install ffmpeg` / `brew install ffmpeg` |
| NVIDIA drivers + CUDA | NVENC acceleration | nvidia.com |
| Mesa / libva | VAAPI acceleration | `apt install vainfo` |
| Intel Media SDK | QSV acceleration | `apt install intel-media-va-driver` |

## Linux-specific Chromium Flags

```
--no-sandbox
--enable-transparent-visuals
--disable-gpu-compositing
```

These are injected programmatically in `main.js` before `app.whenReady()` and appended to npm scripts.

## Security Model

| Aspect | Setting |
|--------|---------|
| Node integration | Disabled (`nodeIntegration: false`) |
| Context isolation | Enabled (`contextIsolation: true`) |
| Sandbox | Disabled (`sandbox: false`) — required for FFmpeg `spawn` |
| IPC | contextBridge only (no `remote` module) |

## No Runtime npm Dependencies

The app uses zero runtime npm packages. All functionality is provided by:
- Electron's built-in APIs
- Node.js built-in modules
- System FFmpeg binary

## Development Dependencies Only

```json
{
  "electron": "^28.3.3",
  "electron-builder": "^24.13.3"
}
```

## Deprecated Stack (archived)

| Component | Version | Replaced by |
|-----------|---------|------------|
| Python 3 | 3.8+ | Node.js / Electron |
| PyQt5 | 5.15 | Electron renderer |
| tkinter | stdlib | HTML/CSS |
| tkinterdnd2 | 0.3+ | HTML5 drag-drop |
| VideoToolbox (Python) | — | Electron + FFmpeg direct |
