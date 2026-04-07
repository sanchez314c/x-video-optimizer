# Implementation Notes

## Current State (v3.0.1)

X Video Optimizer is a working, complete desktop application. The core feature set is done and stable.

The app is an Electron wrapper around FFmpeg. Drop in a video, pick H.264 or H.265, click Optimize. FFmpeg encodes it to X (Twitter) spec — max 1280x720, AAC audio, MP4 faststart. Hardware acceleration is auto-detected and used if available.

---

## Completed Features

- Electron single-page app (no framework, no bundler — vanilla JS + CSS)
- Dark Neo Glass UI — frameless transparent window, teal accent, glass cards
- Drag and drop file input + Browse button
- Codec selection: H.264 (AVC) and H.265 (HEVC)
- Hardware encoder auto-detection at startup:
  - NVIDIA NVENC (Linux/Windows)
  - Apple VideoToolbox (macOS)
  - AMD/Intel VAAPI (Linux)
  - Intel QSV (Linux/Windows)
  - Software fallback (libx264 / libx265)
- GPU name detection (nvidia-smi, system_profiler, lspci)
- Dynamic codec labels show detected encoder name
- Real-time progress bar (parses FFmpeg stderr on \r boundaries)
- Progress shows active encoder name + GPU
- Results card: input size, output size, savings %, encoder used
- Cancel button (SIGTERM to FFmpeg process)
- Show in Folder (opens file manager at output location)
- Optimize Another (resets UI state cleanly, removes IPC listeners)
- H.265 post-encode ffprobe verification
- Platform-specific Linux Chromium flags (transparency, sandbox)
- Log file at /tmp/x_optimizer_v2.log
- Cross-platform run scripts (Linux, macOS, Windows)
- Linux AppImage + DEB build targets

---

## Planned / Future Work

From CHANGELOG [Unreleased] section:

- **Batch processing** — process multiple files in a queue
- **Preset system** — save/load custom encoding settings
- **Dependency upgrades** — Electron 40.x, electron-builder 26.x (currently on 28.x / 24.x)
- **Progress resume** — resume interrupted encodes

---

## Architecture Notes

The app went through three UI frameworks:

- v0 / v1: Tkinter (Python) — archived in `archive/`
- v2: PyQt5 (Python) — archived in `archive/`
- v3: Electron (current) — proper CSS rendering, true transparency

The Electron migration was done to get real CSS glass effects (the Tkinter and PyQt5 versions couldn't render them accurately). The old Python scripts in `scripts/` and stale docs in `docs/` are from the pre-Electron era and do not reflect current behavior.

---

## Known Issues / Debt

- `docs/` folder contains stale documentation from the Tkinter/PyQt5 era — describes Python class structure, tkinterdnd2, etc. Not accurate for v3.
- `docs/ARCHITECTURE.md` describes the old Tkinter architecture. See `ARCHITECTURE.md` (root) for current Electron architecture.
- `docs/INSTALLATION.md` references Python and pip. See `SETUP.md` (root) for current setup.
- Electron and electron-builder packages are behind latest stable. No breaking changes expected but worth upgrading.
- The `scripts/` folder still contains Python scripts (`convert_h264.sh`, `fix_h265.py`, `test_ffmpeg.py`) from v0-v2. These are deprecated and don't apply to the current Electron app.
