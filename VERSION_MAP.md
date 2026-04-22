# Version Map

This repository tracks the evolution of X Video Optimizer across major architecture migrations.

## Version History

| Version | Status      | Architecture | Entry Point                                        | Description                                                            |
| ------- | ----------- | ------------ | -------------------------------------------------- | ---------------------------------------------------------------------- |
| v3.0.1  | **Current** | Electron     | `main.js`                                          | Universal GPU acceleration detection (NVENC, VideoToolbox, VAAPI, QSV) |
| v3.0.0  | Archived    | Electron     | `main.js`                                          | Architecture migration: PyQt5 → Electron with Dark Neo Glass UI        |
| v2.0.0  | Deprecated  | PyQt5        | `archive/pyqt5-v2.0.0/src/x_video_optimizer_v2.py` | Framework migration: Tkinter → PyQt5                                   |
| v1.0.0  | Deprecated  | Tkinter      | `archive/`                                         | Dark Neo Glass restyle (Tkinter)                                       |
| v0.1.0  | Deprecated  | Tkinter      | `archive/`                                         | Initial PyQt5 prototype                                                |

## Current Architecture (v3.0.1)

**Tech Stack**: Electron 28.3.3 / Node.js / Vanilla JS / FFmpeg

**Key Features**:

- Universal GPU hardware acceleration (NVENC, VideoToolbox, VAAPI, QSV, software fallback)
- Dual codec support (H.264, H.265/HEVC)
- Dark Neo Glass UI (frameless transparent window)
- Real-time FFmpeg progress parsing
- Drag-and-drop interface

**Entry Point**: `main.js` (run via `npm start`)

## Deprecated Versions

**v2.0.0 (PyQt5)**: Archived in `archive/pyqt5-v2.0.0/`

- Last PyQt5-based version before Electron migration
- Preserved for reference only

**v0.x-v1.x (Tkinter)**: No longer maintained

- Early Python/Tkinter prototypes
- Superseded by Electron architecture

## Versioning Convention

Follows semantic versioning: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes (architecture migrations)
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes, optimizations

## Migration Timeline

1. **v0.x-v1.x** — Tkinter/Python (2024-12 to 2026-02-08)
2. **v2.0.0** — PyQt5/Python (2026-02-08, deprecated same day)
3. **v3.0.0** — Electron/JavaScript (2026-02-09)
4. **v3.0.1** — GPU acceleration detection (2026-02-09)
