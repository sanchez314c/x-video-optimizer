# Architecture

## Overview

X Video Optimizer is a desktop app built on Electron (v28). It has two processes — a main Node.js process that handles hardware detection and spawns FFmpeg, and a renderer process that runs the UI. They talk over Electron's IPC bridge using a strict context isolation boundary.

The app has zero npm runtime dependencies. FFmpeg is a system binary. Electron and electron-builder are the only dev dependencies.

---

## Process Model

```
┌─────────────────────────────────────────────────────────────────┐
│  Main Process (Node.js / main.js)                               │
│                                                                 │
│  - GPU/hardware encoder detection (runs at startup, cached)     │
│  - FFmpeg subprocess management (spawn, pipe, SIGTERM)          │
│  - IPC handlers (ipcMain.handle)                                │
│  - BrowserWindow creation + Chromium flags                      │
│  - File system ops (statSync, showItemInFolder)                 │
│  - Log writer  →  /tmp/x_optimizer_v2.log                       │
└────────────────────┬────────────────────────────────────────────┘
                     │ contextBridge (preload.js)
                     │ window.api   /   window.electronAPI
┌────────────────────┴────────────────────────────────────────────┐
│  Renderer Process (Chromium / renderer.js + index.html)         │
│                                                                 │
│  - UI state machine (idle → processing → complete / error)      │
│  - Drag-and-drop file loading                                   │
│  - Codec selection (H.264 / H.265)                              │
│  - Real-time progress bar (driven by IPC events)                │
│  - Results card + file size comparison                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## File Structure

```
x-video-optimizer/
├── main.js          Node.js main process — GPU detection, IPC handlers, FFmpeg spawning
├── preload.js       contextBridge — exposes window.api and window.electronAPI
├── renderer.js      Renderer logic — UI state, drag-drop, progress, results
├── index.html       HTML shell — layout structure, section cards
├── styles.css       Dark Neo Glass theme — 100+ CSS custom properties, no framework
├── package.json     Electron deps + build config (AppImage/DEB targets)
├── icon.png         App icon
│
├── run-source-linux.sh    Quick-launch script for Linux dev
├── run-source-mac.sh      Quick-launch script for macOS dev
├── run-source-windows.bat Quick-launch script for Windows dev
│
├── archive/         Deprecated PyQt5 v2.0.0 codebase (kept for reference)
├── scripts/         Legacy Python/bash scripts from v0-v2 era (deprecated)
├── docs/            Old documentation from pre-Electron versions (stale)
├── tests/           Test suite
├── assets/          App icons and screenshots
└── resources/       Build resources
```

---

## IPC API

The preload bridge exposes two namespaces with strict context isolation (`contextIsolation: true`, `nodeIntegration: false`).

### window.api — Application logic

| Method                          | IPC Channel         | Direction | Purpose                                 |
| ------------------------------- | ------------------- | --------- | --------------------------------------- |
| `checkFfmpeg()`                 | `check:ffmpeg`      | invoke    | Verify FFmpeg is installed              |
| `checkGpu()`                    | `check:gpu`         | invoke    | Get detected GPU + encoder names        |
| `openFileDialog()`              | `dialog:openFile`   | invoke    | Show OS file picker                     |
| `getFileSize(path)`             | `file:getSize`      | invoke    | Get file size in bytes                  |
| `optimizeVideo(in, out, codec)` | `process:optimize`  | invoke    | Start FFmpeg encode                     |
| `cancelOptimization()`          | `process:cancel`    | invoke    | Send SIGTERM to active FFmpeg           |
| `showItemInFolder(path)`        | `shell:showItem`    | invoke    | Open file manager at path               |
| `onProgress(cb)`                | `optimize:progress` | event     | Live percent + timecode updates         |
| `onStarted(cb)`                 | `optimize:started`  | event     | Encoder name + GPU info                 |
| `onComplete(cb)`                | `optimize:complete` | event     | Final sizes, savings, output path       |
| `onError(cb)`                   | `optimize:error`    | event     | Error message + log path                |
| `removeAllListeners()`          | —                   | —         | Clean up IPC listeners between sessions |

### window.electronAPI — Window controls

| Method             | IPC Channel       | Purpose         |
| ------------------ | ----------------- | --------------- |
| `minimizeWindow()` | `minimize-window` | Minimize        |
| `maximizeWindow()` | `maximize-window` | Toggle maximize |
| `closeWindow()`    | `close-window`    | Quit app        |

---

## GPU Detection

Hardware encoder detection runs once at startup in `detectHardwareEncoders()`. Results are stored in the `hwAccel` object and reused for all subsequent encodes.

**Detection logic:**

1. Run `ffmpeg -encoders` and parse the output
2. Check available encoders against a priority-ordered candidate list, filtered by current platform
3. Pick the first encoder that exists in FFmpeg's output for each codec (H.264 and H.265)
4. Separately detect GPU name via `nvidia-smi`, `system_profiler`, or `lspci`

**Priority order (per codec):**

```
NVIDIA NVENC (linux/win32)
  → Apple VideoToolbox (darwin)
    → AMD/Intel VAAPI (linux)
      → Intel QSV (linux/win32)
        → Software libx264 / libx265 (always available)
```

**Result structure:**

```js
hwAccel = {
  h264: { encoder, name, gpu, method },
  h265: { encoder, name, gpu, method },
  gpuName: string | null,
  detected: true,
};
```

---

## FFmpeg Execution

`buildEncoderArgs(codec)` constructs the codec-specific FFmpeg flags based on the detected method. VAAPI is a special case — it needs `-hwaccel vaapi` and device flags _before_ `-i`, and uses `scale_vaapi` instead of the standard `scale` filter.

**General command structure:**

```
[vaapi hwaccel flags] -i <input>
  [encoder args from buildEncoderArgs()]
  [-vf scale=1280:-2  OR  format=nv12|vaapi,hwupload,scale_vaapi=w=1280:h=-2]
  -movflags +faststart
  -c:a aac -b:a 128k -ar 48000 -ac 2
  -y <output>
```

**Progress parsing:**

FFmpeg writes progress to stderr using `\r` (carriage return) for in-place updates. The main process splits on `[\r\n]+`, parses the `Duration:` line to get total seconds, then parses `time=` lines to compute percent complete. Progress events are pushed to the renderer via `webContents.send`.

**Post-encode verification (H.265 only):**

After a successful H.265 encode, `ffprobe` checks the stream level. This catches issues where some GPU encoders produce HEVC at invalid levels.

---

## UI Architecture

The renderer is a plain state machine with no framework. State is a single mutable object:

```js
state = {
  inputPath: '',
  inputSize: 0,
  outputPath: '',
  selectedCodec: 'h264',
  isProcessing: false,
};
```

UI sections (step cards) show/hide via CSS `.hidden` class toggles. The output filename is computed on the fly from the input path and selected codec:

- H.264: `<stem>_x.mp4`
- H.265: `<stem>_x_h265.mp4`

---

## Design System

The UI uses the Dark Neo Glass Monitor design system — a shared CSS token system across multiple projects. It's implemented entirely in `styles.css` with CSS custom properties (no CSS framework, no preprocessor).

Key token categories:

- Backgrounds: `--bg-void`, `--bg-surface`, `--bg-card`, `--bg-input`
- Accent: `--accent-teal` (#14b8a6), `--accent-blue` (#06b6d4)
- Shadows: layered shadow system (`--shadow-sm`, `--shadow-md`, `--shadow-lg`)
- Gradients: `--gradient-primary`, `--gradient-card`, `--gradient-button`

The window is frameless (`frame: false`, `transparent: true`) with a custom drag handle and window control buttons. On Linux, transparency requires `--enable-transparent-visuals` and a 300ms init delay for compositor startup.

---

## Build Targets

| Target            | Command                  | Output            |
| ----------------- | ------------------------ | ----------------- |
| Linux AppImage    | `npm run build`          | `dist/*.AppImage` |
| Linux DEB         | `npm run build:deb`      | `dist/*.deb`      |
| macOS DMG         | `npm run build -- --mac` | `dist/*.dmg`      |
| Windows installer | `npm run build -- --win` | `dist/*.exe`      |

Build config is in `package.json` under the `"build"` key (electron-builder).

---

## Version History (Architecture)

| Version | Architecture                                             |
| ------- | -------------------------------------------------------- |
| v0.0.1  | Tkinter + TkinterDnD2 (Python)                           |
| v1.0.0  | Tkinter with Dark Neo Glass restyle                      |
| v2.0.0  | PyQt5 migration (proper frameless window + transparency) |
| v3.0.0  | Electron migration (Chromium rendering, true CSS parity) |
| v3.0.1  | Universal GPU hardware acceleration detection added      |
