# AGENTS.md

Agent instructions for AI assistants working with this repository.

---

## Project Overview

**X Video Optimizer** is an Electron 28 desktop application for optimizing videos for X (Twitter) upload. It features universal GPU hardware acceleration detection (NVIDIA NVENC, Apple VideoToolbox, AMD/Intel VAAPI, Intel QSV), dual codec support (H.264/H.265), frameless transparent Dark Neo Glass UI, and real-time FFmpeg progress tracking.

**GitHub**: https://github.com/sanchez314c/x-video-optimizer
**Author**: J. Michaels
**Stack**: Electron 28.3.3 / Node.js / Vanilla JS / FFmpeg
**Platform**: Cross-platform (Linux, macOS, Windows)
**Current Version**: 3.0.1

---

## Quick Start for Agents

```bash
# Install dependencies
npm install

# Run from source (Linux)
./run-source-linux.sh

# Run from source (macOS)
./run-source-mac.sh

# Run directly
npm start         # Production mode
npm run dev       # Development mode (with logging)

# Build
npm run build     # Linux AppImage
npm run build:deb # Linux DEB
```

---

## Architecture

**Framework**: Electron with contextBridge IPC (no React/TypeScript/Vite)

### Process Model

| Process  | File          | Responsibility                                                  |
| -------- | ------------- | --------------------------------------------------------------- |
| Main     | `main.js`     | GPU detection, FFmpeg spawning, IPC handlers, window management |
| Renderer | `renderer.js` | UI logic, drag-drop, progress updates, result display           |
| Preload  | `preload.js`  | contextBridge IPC (`window.api`, `window.electronAPI`)          |

### Key Files

| File           | Lines | Purpose                                                    |
| -------------- | ----- | ---------------------------------------------------------- |
| `main.js`      | ~629  | Main process — GPU detection, FFmpeg encoding, IPC         |
| `renderer.js`  | ~500  | UI logic — drag-drop, file selection, progress             |
| `preload.js`   | ~60   | contextBridge IPC (secure renderer ↔ main)                 |
| `index.html`   | ~200  | HTML structure — frameless window, drop zone, progress bar |
| `styles.css`   | ~800  | Dark Neo Glass theme (100+ CSS custom properties)          |
| `package.json` | ~44   | Dependencies, npm scripts, electron-builder config         |

---

## GPU Hardware Acceleration

### Detection Priority

1. NVIDIA NVENC (`h264_nvenc`, `hevc_nvenc`) — Linux, Windows
2. Apple VideoToolbox (`h264_videotoolbox`, `hevc_videotoolbox`) — macOS
3. AMD/Intel VAAPI (`h264_vaapi`, `hevc_vaapi`) — Linux
4. Intel QSV (`h264_qsv`, `hevc_qsv`) — Linux, Windows
5. Software fallback (`libx264`, `libx265`) — All platforms

### Detection Method

- `detectHardwareEncoders()` runs once at startup
- Probes `ffmpeg -encoders` for available hardware encoders
- GPU name detected via `nvidia-smi`, `system_profiler`, or `lspci`
- Results cached in `hwAccel` object

---

## IPC Channels

### Renderer → Main

| Channel            | Purpose                         |
| ------------------ | ------------------------------- |
| `check:gpu`        | Query detected GPU/encoder info |
| `check:ffmpeg`     | Verify FFmpeg installation      |
| `dialog:openFile`  | Open file picker dialog         |
| `file:getSize`     | Get file size in bytes          |
| `process:optimize` | Start FFmpeg optimization       |
| `process:cancel`   | Kill active FFmpeg process      |
| `shell:showItem`   | Open file manager at path       |
| `minimize-window`  | Minimize window                 |
| `maximize-window`  | Toggle maximize                 |
| `close-window`     | Quit app                        |

### Main → Renderer

| Channel             | Payload                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| `optimize:progress` | `{ percent, timeStr }`                                                   |
| `optimize:started`  | `{ encoder, name, method, gpu }`                                         |
| `optimize:complete` | `{ outputPath, inputSize, outputSize, savings, codec, encoder, method }` |
| `optimize:error`    | `{ message, logPath }`                                                   |

---

## Electron / Linux Notes

The following Chromium flags are injected at startup (before `app.whenReady()`):

```javascript
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('enable-transparent-visuals');
app.commandLine.appendSwitch('disable-gpu-compositing');
```

Package.json scripts include `--no-sandbox` for Linux compatibility.

If Electron crashes with `credentials.cc: Permission denied`, run:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

---

## Output Specifications

| Setting      | Value                                               |
| ------------ | --------------------------------------------------- |
| Resolution   | Max 1280x720 (aspect preserved via `scale=1280:-2`) |
| Audio        | AAC 128kbps, 48kHz, stereo                          |
| Container    | MP4 with `+faststart`                               |
| H.264 naming | `{filename}_x.mp4`                                  |
| H.265 naming | `{filename}_x_h265.mp4`                             |
| Log file     | `/tmp/x_optimizer_v2.log`                           |

---

## Coding Standards

- Vanilla JavaScript only — no TypeScript, JSX, or transpilation
- ES6+ syntax (arrow functions, async/await, destructuring)
- No runtime npm dependencies (Electron + system FFmpeg only)
- Detailed inline comments for complex logic
- No emoji in code (UI text is acceptable)

---

## Directory Structure

```
x-video-optimizer/
├── main.js                 # Electron main process
├── renderer.js             # UI logic
├── preload.js              # contextBridge IPC
├── index.html              # HTML structure
├── styles.css              # Dark Neo Glass theme
├── package.json            # Dependencies and scripts
├── run-source-linux.sh     # Linux launcher
├── run-source-mac.sh       # macOS launcher
├── run-source-windows.bat  # Windows launcher
├── archive/                # Old PyQt5 versions, backups
├── docs/                   # Documentation
├── resources/              # Build resources and icons
├── scripts/                # Legacy Python scripts (deprecated)
├── tests/                  # Test files
├── legacy/                 # Legacy code reference
└── .github/                # CI/CD workflows and templates
```

---

## Version History

| Version | Date       | Description                                       |
| ------- | ---------- | ------------------------------------------------- |
| v3.0.1  | 2026-02-09 | Universal GPU hardware acceleration detection     |
| v3.0.0  | 2026-02-09 | Architecture migration: PyQt5 → Electron          |
| v2.0.0  | 2026-02-08 | Framework migration: Tkinter → PyQt5 (deprecated) |
| v1.0.0  | 2026-02-08 | Initial Tkinter prototype (deprecated)            |

---

**END OF AGENTS.md**
