# Project Overview

## Project Name

**X Video Optimizer** — An Electron desktop application for optimizing videos for X (Twitter) upload with universal GPU hardware acceleration.

## Author

J. Michaels — https://github.com/sanchez314c

## Purpose

Automatically optimize videos to X (Twitter) specifications:

- Resolution capped at 1280x720 (aspect ratio preserved)
- Codec selection: H.264 or H.265/HEVC
- File size compression via GPU-accelerated or software encoding
- MP4 output with `+faststart` for web streaming compatibility
- Hardware acceleration: NVENC, VideoToolbox, VAAPI, QSV, software fallback

## Quick Start

```bash
# Linux
./run-source-linux.sh

# macOS
./run-source-mac.sh

# Windows
run-source-windows.bat

# Manual
npm install && npm start
```

## Technical Architecture

### Core Technologies

| Component | Technology |
|-----------|-----------|
| Runtime | Electron 28.3.3 |
| Language | Vanilla JavaScript (ES6+) |
| Video engine | FFmpeg (system install) |
| UI | HTML5 + CSS3 (Dark Neo Glass) |
| IPC | contextBridge (no nodeIntegration) |

### GPU Acceleration Priority

| Priority | Encoder | Platform |
|----------|---------|---------|
| 1 | NVIDIA NVENC | Linux, Windows |
| 2 | Apple VideoToolbox | macOS |
| 3 | AMD/Intel VAAPI | Linux |
| 4 | Intel QSV | Linux, Windows |
| 5 | libx264/libx265 (CPU) | All |

### Key Features

- Drag and drop file loading
- Real-time FFmpeg progress tracking
- GPU hardware detection at startup
- File size comparison (input vs output)
- Cancel in-progress encoding
- Reveal output in file manager

## File Structure

```
x-video-optimizer/
├── main.js                 # Main process: GPU detection, FFmpeg, IPC
├── renderer.js             # Renderer: UI logic, drag-drop, progress
├── preload.js              # contextBridge IPC layer
├── index.html              # App HTML structure
├── styles.css              # Dark Neo Glass theme
├── package.json            # Electron config and scripts
├── run-source-linux.sh     # Linux launcher
├── run-source-mac.sh       # macOS launcher
├── run-source-windows.bat  # Windows launcher
├── archive/                # Old versions and backups
├── docs/                   # Documentation
├── resources/              # Icons and build assets
├── scripts/                # Legacy Python utilities (deprecated)
└── tests/                  # Test files
```

## Output Specifications

| Setting | Value |
|---------|-------|
| Resolution | Max 1280x720 |
| Audio codec | AAC |
| Audio bitrate | 128kbps |
| Sample rate | 48kHz |
| Channels | Stereo |
| Container | MP4 |
| Streaming | +faststart |

## System Requirements

- Node.js 18+ (24 recommended)
- FFmpeg (system install with hardware encoder support)
- Linux: compositor for transparency (Picom, GNOME, KDE)
- Windows: DirectX 11+
- macOS: 10.14+

## Dependencies

**npm (devDependencies only)**:
- `electron`: ^28.3.3
- `electron-builder`: ^24.13.3

**No runtime npm dependencies** — uses system FFmpeg.

## Known Issues

1. **Linux transparency** — requires a compositor (Picom, GNOME, KDE built-in)
2. **Electron sandbox** — may crash with `credentials.cc: Permission denied`; fix: `sudo sysctl -w kernel.unprivileged_userns_clone=1` or use `--no-sandbox` (already in scripts)
3. **VAAPI detection** — requires `/dev/dri/renderD*` devices and proper Mesa/driver install
4. **NVENC on K80** — Tesla K80 lacks NVENC; detection auto-skips it

## Performance

| Codec | Method | Typical Speed |
|-------|--------|--------------|
| H.264 | NVENC | 300-500 fps |
| H.264 | VideoToolbox | 200-400 fps |
| H.264 | VAAPI | 150-300 fps |
| H.264 | libx264 CPU | 30-80 fps |
| H.265 | NVENC | 200-400 fps |
| H.265 | libx265 CPU | 10-30 fps |

## Version History

| Version | Date | Description |
|---------|------|-------------|
| v3.0.1 | 2026-02-09 | Universal GPU hardware acceleration |
| v3.0.0 | 2026-02-09 | Electron architecture (PyQt5 deprecated) |
| v2.0.0 | 2026-02-08 | PyQt5 (deprecated same day) |
| v1.0.0 | 2026-02-08 | Tkinter prototype (deprecated) |

## Licensing

MIT License — J. Michaels, 2026. Free to use, modify, and distribute.
