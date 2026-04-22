# X Video Optimizer

![Version](https://img.shields.io/badge/version-3.0.1-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Electron](https://img.shields.io/badge/electron-28.3.3-blue)
![Node](https://img.shields.io/badge/node-LTS-green)

A desktop app that compresses and converts videos to X (Twitter) spec. Pick H.264 or H.265, drop in a file, and it encodes with whatever GPU you have — NVIDIA, AMD, Intel, or Apple Silicon. Falls back to CPU if no GPU is detected.

Built with Electron, vanilla JS, and FFmpeg. No React, no bundler, no Python.

---

## Features

- **GPU acceleration** — auto-detects NVIDIA NVENC, Apple VideoToolbox, AMD/Intel VAAPI, Intel QSV
- **H.264 and H.265** — H.264 for max compatibility, H.265 for smaller files (roughly 50% less)
- **Drag and drop** — drop a video file or click Browse
- **Real-time progress** — live FFmpeg progress with encoder name shown during encode
- **Dark Neo Glass UI** — frameless transparent window, teal accent, CSS glass effects
- **Results card** — shows original size, output size, space saved, and which encoder ran
- **Cancel anytime** — kills the active FFmpeg process cleanly
- **Zero runtime deps** — only needs Node.js + system FFmpeg

---

## Tech Stack

| Technology            | Version       | Purpose                                         |
| --------------------- | ------------- | ----------------------------------------------- |
| Electron              | 28.3.3        | Desktop framework + IPC process model           |
| Node.js               | LTS           | Main process runtime                            |
| FFmpeg                | System binary | Video encoding                                  |
| Vanilla JS            | ES6+          | No framework, no build step                     |
| CSS Custom Properties | —             | 100+ design tokens for the Dark Neo Glass theme |

---

## Installation

See [SETUP.md](SETUP.md) for the full guide including hardware acceleration setup and troubleshooting.

### Quick Start

**Prerequisites:** Node.js LTS and FFmpeg installed on your system.

```bash
# Install FFmpeg (Ubuntu/Debian)
sudo apt install ffmpeg

# Install FFmpeg (macOS)
brew install ffmpeg
```

```bash
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer
npm install
npm start
```

Or use the platform scripts:

```bash
./run-source-linux.sh    # Linux
./run-source-mac.sh      # macOS
run-source-windows.bat   # Windows
```

---

## Usage

1. Launch with `npm start`
2. Drop a video file onto the drop zone or click Browse
3. Pick H.264 (broad compatibility) or H.265 (smaller file)
4. Click "Optimize for X"
5. Watch the progress bar — it shows which encoder is running
6. When done, the results card shows size savings and encoder used
7. Click "Show in Folder" to open the output location

### Input Formats

MP4, MOV, AVI, MKV, WMV, FLV, WebM

### Output Spec

| Setting     | Value                                |
| ----------- | ------------------------------------ |
| Resolution  | Max 1280x720, aspect ratio preserved |
| Frame rate  | Preserved from source                |
| Audio       | AAC, 128kbps, 48kHz, stereo          |
| Container   | MP4 with faststart                   |
| Color space | BT.709 (yuv420p)                     |

---

## Hardware Acceleration

The app probes `ffmpeg -encoders` at startup and picks the best available encoder. No config needed.

**Detection order (same for H.264 and H.265):**

1. NVIDIA NVENC (`h264_nvenc` / `hevc_nvenc`) — Linux, Windows
2. Apple VideoToolbox (`h264_videotoolbox` / `hevc_videotoolbox`) — macOS
3. AMD/Intel VAAPI (`h264_vaapi` / `hevc_vaapi`) — Linux
4. Intel QSV (`h264_qsv` / `hevc_qsv`) — Linux, Windows
5. Software (`libx264` / `libx265`) — always available

GPU name detection uses `nvidia-smi` on Linux/Windows, `system_profiler` on macOS, and `lspci` as a fallback.

The codec labels in the UI update dynamically to show which encoder was found. If no GPU is detected, a warning appears and software encoding runs instead.

---

## FFmpeg Commands

What the app actually runs under the hood:

**H.264, NVIDIA NVENC:**

```bash
ffmpeg -i input.mp4 \
  -c:v h264_nvenc -preset p4 -profile:v high -rc vbr -cq 23 -b:v 4M -maxrate 5M -gpu any \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 output_x.mp4
```

**H.265, NVIDIA NVENC:**

```bash
ffmpeg -i input.mp4 \
  -c:v hevc_nvenc -preset p4 -profile:v main -rc vbr -cq 28 -b:v 2.5M -maxrate 3M -gpu any \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 output_x_h265.mp4
```

**H.264, Apple VideoToolbox:**

```bash
ffmpeg -i input.mp4 \
  -c:v h264_videotoolbox -b:v 4M -maxrate 5M -bufsize 8M -profile:v high -level 4.0 \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 output_x.mp4
```

**H.264, VAAPI (AMD/Intel on Linux):**

```bash
ffmpeg -hwaccel vaapi -hwaccel_device /dev/dri/renderD128 -hwaccel_output_format vaapi \
  -i input.mp4 -c:v h264_vaapi -profile:v high -level 4.0 -rc_mode CQP -qp 23 \
  -vf format=nv12|vaapi,hwupload,scale_vaapi=w=1280:h=-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 output_x.mp4
```

**H.264, software fallback:**

```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -preset medium -crf 23 -profile:v high -level 4.0 \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 output_x.mp4
```

---

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full breakdown. Short version:

```
main.js        Node.js main process — GPU detection, FFmpeg spawn, IPC handlers
preload.js     contextBridge — exposes window.api and window.electronAPI
renderer.js    UI logic — drag-drop, state machine, progress, results
index.html     HTML structure
styles.css     Dark Neo Glass theme (CSS custom properties, no framework)
```

Electron's IPC bridge (contextBridge) is the only way the renderer talks to the main process. `contextIsolation: true`, `nodeIntegration: false`.

---

## Development

### Run from source

```bash
npm run dev      # with DevTools open
npm start        # standard mode
```

### Build distributable

```bash
npm run build           # Linux AppImage
npm run build:deb       # Linux .deb
npm run build -- --mac  # macOS DMG (requires macOS)
npm run build -- --win  # Windows installer (requires Windows)
```

### Code style

- Vanilla JavaScript, ES6+
- No TypeScript, no JSX, no build step
- Comments on anything non-obvious
- No emoji in code

---

## Troubleshooting

**App crashes on startup (Linux)** — run `sudo sysctl -w kernel.unprivileged_userns_clone=1` or use `npm start` (already includes `--no-sandbox`).

**Transparent window is black (Linux)** — you need a compositor running (GNOME, KDE, Picom, etc.).

**FFmpeg not found** — verify with `which ffmpeg` and `ffmpeg -version`.

**H.265 encode fails** — some older GPU encoders don't support HEVC. Switch to H.264 or check `ffmpeg -encoders | grep hevc`.

**Full troubleshooting:** [SETUP.md](SETUP.md)

**Log file:** `/tmp/x_optimizer_v2.log`

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for full version history.

**v3.0.1** (2026-02-09) — Universal GPU hardware acceleration: NVENC, VideoToolbox, VAAPI, QSV. Dynamic codec labels, GPU name in progress bar.

**v3.0.0** (2026-02-09) — Full rewrite from PyQt5 to Electron. Dark Neo Glass CSS, frameless window, real-time IPC progress.

---

## License

MIT License. Copyright (c) 2025 Jason.

See [LICENSE](LICENSE) for the full text.

This tool is not affiliated with X Corp.
