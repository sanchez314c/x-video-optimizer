# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.1] - 2026-03-14 20:22 UTC — Neo-Noir Glass Monitor Restyle

### Changed — Full UI Restyle to Neo-Noir Glass Monitor Design System

- Replaced legacy `<header>` block with canonical title bar: icon, teal app name, muted tagline, flat About icon, circular Min/Max/Close window controls (28px)
- Added About modal: dark overlay, glass modal card, 64px icon, teal version, MIT license, GitHub teal pill badge, email — wires to About button, closes on X/overlay/Escape
- Added status bar footer: left side shows status dot + status text + pipe + context info; right side shows `v3.0.1` in teal only (no app name)
- Applied canonical `glass-border` (`rgba(255,255,255,0.05)`) to all cards and result rows — replaces solid `border-subtle`
- Fixed scrollbars to invisible-at-rest pattern (transparent thumb, appears on hover) per Rule 13
- Added dot particle grid overlay to hero cards for ambient texture
- Added `icon-titlebar.png` cropped tight from resources/icons/icon.png via PIL
- Added `open-external` IPC handler in main.js with protocol whitelist (http/https/mailto)
- Added `electronAPI.openExternal` bridge in preload.js
- Corrected icon path in BrowserWindow to `resources/icons/icon.png`
- Status bar updates dynamically: ready/processing/complete/error states with pulsing amber indicator during encode
- Removed `window.close()` fallback — all window controls wired exclusively through IPC
- Body drag region now set on body element, app-container opts out with no-drag
- All shadow tokens confirmed 2+ layered; no single box-shadows on elevated elements

## [3.0.1] - 2026-02-09 02:40 UTC

### Added — Universal GPU Hardware Acceleration Detection

- **Automatic GPU detection** at startup — probes `ffmpeg -encoders` for available hardware encoders
- **NVIDIA NVENC** support via CUDA (`h264_nvenc`, `hevc_nvenc`) — auto-detected on Linux/Windows
- **Apple VideoToolbox** support (`h264_videotoolbox`, `hevc_videotoolbox`) — auto-detected on macOS/Metal
- **AMD/Intel VAAPI** support (`h264_vaapi`, `hevc_vaapi`) — auto-detected on Linux with proper filter chain
- **Intel QSV** support (`h264_qsv`, `hevc_qsv`) — auto-detected on Linux/Windows
- **Software fallback** (`libx264`, `libx265`) — always available when no GPU detected
- **Priority cascade**: NVENC → VideoToolbox → VAAPI → QSV → Software
- **GPU name detection** via `nvidia-smi` (NVIDIA), `system_profiler` (macOS), `lspci` (Linux fallback)
- **Dynamic codec descriptions** — UI updates with detected encoder name and "GPU accelerated" tag
- **Info panel** shows detected GPU, H.264 encoder, H.265 encoder at startup
- **Encoder info in results** — completion card shows which encoder was used
- **Progress status** shows encoder name during optimization (e.g., "Encoding with NVIDIA NVENC (GPU: RTX 3090)")
- **Multi-GPU awareness** — NVENC uses `-gpu any` to auto-select capable GPU (skips Tesla K80 etc.)
- **VAAPI render device detection** — auto-finds `/dev/dri/renderD*` device
- **`check:gpu` IPC channel** — renderer queries detected GPU info on startup
- **`optimize:started` IPC event** — sends encoder details to renderer when FFmpeg spawns
- Timestamp: 2026-02-09T02:40:00

## [3.0.0] - 2026-02-09 02:24 UTC

### Changed — Architecture Migration: PyQt5 → Electron

- **Complete architecture migration** from PyQt5 to Electron (Chromium) for true CSS rendering parity with RESTYLE apps
- **VoxSplit pattern**: Vanilla JS, no React/TypeScript/Vite — single-page app with `main.js`, `preload.js`, `renderer.js`
- **Dark Neo Glass theme**: Full CSS token system (100+ custom properties) — identical to VoxSplit/sonar-ai
- **Frameless transparent window**: `frame: false`, `transparent: true`, `hasShadow: false` with rounded corners
- **Real CSS glass effects**: `::before` pseudo-elements, radial gradients, multi-layer shadows, rgba glass borders
- **Custom codec radio buttons**: Pure CSS radio indicators with teal selected state
- **Drop zone**: Drag-and-drop with visual feedback (dashed border, teal glow on drag-over, file info display)
- **Progress bar**: 4px gradient bar (teal→blue) with real-time FFmpeg progress parsing
- **Results card**: Hero card with file sizes, codec info, savings percentage, "Show in Folder" action
- **Cancel button**: Kills active FFmpeg process via SIGTERM
- **Platform-aware encoding**: `libx264` on Linux, `h264_videotoolbox` on macOS (H.264); `libx265` on all platforms (H.265)
- **Post-encode verification**: ffprobe HEVC level check for H.265 output
- **contextBridge IPC**: Two namespaces — `window.api` (app logic) and `window.electronAPI` (window controls)
- **Linux transparency flags**: `--enable-transparent-visuals`, `--disable-gpu-compositing`, 300ms init delay
- **Zero runtime dependencies**: Only Electron + electron-builder as devDeps; FFmpeg is a system binary

### Deprecated

- PyQt5 codebase archived to `archive/pyqt5-v2.0.0/`
- Python venv removed (no longer needed)

### Technical

- Electron ^28.3.3, contextIsolation: true, nodeIntegration: false, sandbox: false
- `experimentalFeatures: true` explicitly avoided (breaks contextBridge IPC on Linux)
- FFmpeg stderr parsed on `\r` boundaries for real-time progress
- H.265: `libx265 -preset medium -crf 28 -profile:v main -level 4.0`
- H.264 (Linux): `libx264 -preset medium -crf 23 -profile:v high -level 4.0`
- Resolution: `scale=1280:-2`, Audio: AAC 128k 48kHz stereo, MP4 faststart
- Log file: `/tmp/x_optimizer_v2.log`
- Timestamp: 2026-02-09T02:24:00

## [2.0.0] - 2026-02-08 20:51 UTC

### Changed — Framework Migration: Tkinter → PyQt5

- **Complete framework migration** from Tkinter/TkinterDnD2 to PyQt5 for proper Dark Neo Glass rendering
- **Frameless window** with `Qt.FramelessWindowHint` + `Qt.WA_TranslucentBackground` for true floating panel effect
- **Rounded corners** (20px border-radius) via QSS — impossible in Tkinter
- **Drop shadows** via `QGraphicsDropShadowEffect` (48px blur, offset 12px) — floating depth effect
- **Glass-morphism cards** with gradient backgrounds (`qlineargradient` from BG_CARD to BG_SURFACE)
- **Custom titlebar** with neo-glass window controls (─ □ ✕) — 24px circles with teal/red hover
- **Teal glow line** under title using radial gradient (transparent→teal→transparent)
- **Native drag-and-drop** via PyQt5 DnD (replaces TkinterDnD2 dependency)
- **Drop zone** with dashed border, teal dim hover feedback on drag-enter
- **Radio buttons** with custom QSS indicators — teal checked state with circular styling
- **Progress bar** with teal→blue gradient chunk via QSS
- **Scrollable content** area with thin 6px dark scrollbar
- **Thread-safe signals** via `pyqtSignal` for progress/status/completion updates from FFmpeg thread
- **Browse button** styled as glass ghost button with rgba borders
- **Optimize button** with teal→blue gradient, hover escalation, disabled state
- All business logic (FFmpeg encoding, codec selection, progress parsing) preserved unchanged

### Technical

- Dependencies: PyQt5>=5.15.0 (replaced tkinterdnd2>=0.3.0)
- Custom widgets: GlassCard, GlowLine, CustomTitleBar, DropZone
- Signal system: OptimizationSignals (progress, status, complete) for thread-safe UI
- Font resolution: probes QFontDatabase for Inter/Cantarell/Ubuntu fallback chain
- Timestamp: 2026-02-08T20:51:00

## [0.1.0] - 2026-02-08 18:21 UTC

### Enhanced — Dark Neo Glass Design Depth

- **Frameless window** — `wm_attributes('-type', 'splash')` removes native window decorations on Linux
- **Custom titlebar** — Traffic-light window controls (red/yellow/green canvas circles) with drag-to-move support
- **Teal top-accent borders** — `_make_card_frame()` now adds 2px teal accent bar at top of every glass card
- **Float gap panel** — 16px outer padding with border frame for floating panel aesthetic
- **Separator line** — Subtle border under titlebar for visual separation

## [0.0.1] - 2024-12-17

### Added

- Initial release of X Video Optimizer v2
- Dual codec support: H.264 (AVC) and H.265 (HEVC)
- Hardware acceleration via VideoToolbox for H.264 encoding
- Software encoding with libx265 for H.265 (proper HEVC level 4.0)
- Modern dark-themed GUI with drag-and-drop support
- Real-time progress tracking during optimization
- File size comparison showing compression savings
- Detailed logging to `/tmp/x_optimizer_v2.log`

### Fixed

- H.265 HEVC level issue (VideoToolbox produced invalid levels 93/120)
- Separated H.264/H.265 encoding strategies for reliability

### Technical

- Resolution scaling to max 1280x720 for X (Twitter) optimization
- AAC audio encoding at 128kbps, 48kHz stereo
- MP4 container with faststart optimization
- Cross-platform color scheme (dark theme)

## [1.0.0] - 2026-02-08 (Dark Neo Glass Restyle)

### Changed

- **Complete UI restyle**: Applied Dark Neo Glass theme system to all Tkinter widgets
- Replaced blue accent (#1d9bf0) with teal (#14b8a6) throughout the interface
- Replaced all hardcoded colors with centralized THEME token dictionary
- Background colors updated to neo-noir palette (void #0a0b0e, surface #111214, card #141518)
- Text hierarchy: heading (#f4f4f7), primary (#e8e8ec), secondary (#9a9aa6), muted (#5c5c6a)
- Glass card pattern: 1px top highlight bar simulating ::before inner glass edge on every card
- Card frames wrapped in border-subtle (#1e1e24) containers for depth separation
- Drop zone uses ambient teal dim (#1a2e2b) glow on drag enter
- Progress bar restyled with teal accent and 4px height on dark border track
- Buttons use teal accent with dark void text for contrast (inverted from old scheme)
- Input fields themed with bg_input (#18191c), teal focus highlight, subtle border
- Radio buttons styled with teal active foreground and zero highlight thickness
- Font family changed from Helvetica to Inter (with JetBrains Mono for code)
- Status messages use teal accent during processing, theme success/error on completion
- Title section gains teal accent underline bar
- Body padding set to 16px (the float gap)
- Removed all emoji from dialog messages for professional output

### Fixed

- Run script (run-source-linux.sh) now correctly launches src/x_video_optimizer_v2.py
- Bare except clause changed to except Exception for PEP compliance

### Technical

- THEME dictionary: 22 design tokens covering backgrounds, typography, accents, status, borders, glass effects
- All widget colors reference THEME constants -- zero orphan hex values in widget code
- Timestamp: 2026-02-08T14:59:26

## [3.0.2] - 2026-03-14

### Security — Forensic Code Audit & Remediation

#### Fixed (HIGH)

- **`main.js` — Input validation on `process:optimize` IPC handler**: Added `validateFilePath()` (checks string type, non-empty, no null bytes, absolute path required) applied to both `inputPath` and `outputPath`. Added `validateCodec()` allowlist (`h264`|`h265`) preventing undefined property access crash on `hwAccel[codec]`. Added concurrency guard (`activeProcess !== null` check) to prevent double-encode race condition.
- **`renderer.js` — XSS via `innerHTML` with unsanitized filenames**: Added `escapeHtml()` utility using `document.createElement('div').textContent` DOM escaping. Applied to all `innerHTML` template literal insertions in `loadFile()` (drop zone filename/filesize) and `onComplete()` (output filename, codec name, encoder name, savings).

#### Fixed (MEDIUM)

- **`main.js` — `file:getSize` IPC handler**: Added `validateFilePath()` guard; returns 0 for invalid paths (prevents renderer-driven filesystem probing).
- **`main.js` — `shell:showItem` IPC handler**: Added `validateFilePath()` guard; returns early for invalid paths (prevents arbitrary path disclosure via file manager).
- **`preload.js` — IPC listener accumulation**: Each `onProgress`, `onStarted`, `onComplete`, `onError` registration now calls `ipcRenderer.removeAllListeners(channel)` before adding the new listener. Prevents listener pile-up across "Optimize Another" sessions that caused callbacks to fire multiple times.

#### Fixed (LOW)

- **`scripts/convert_h264.sh` — Missing `set -e`, fragile exit code check**: Added `set -e` at top. Replaced `if [ $? -eq 0 ]` anti-pattern with direct `if ffmpeg ...; then` conditional. Error message now goes to stderr with `exit 1`.
- **`scripts/build-linux.sh`, `scripts/run.sh`, `scripts/run-source-linux.sh` — Stale legacy Python launchers**: Added `DEPRECATED` header comments in all three scripts. They referenced `src/x_video_optimizer_v2.py` which does not exist in the Electron v3.x codebase, causing confusing failures.

#### Dependency

- `npm audit fix` applied (non-breaking): resolved `ajv` ReDoS vulnerability.
- Remaining 12 vulnerabilities are in `electron` and `electron-builder` build toolchain only; require `--force` major version upgrades (Electron 41.x, electron-builder 26.x) — deferred to upgrade sprint. No runtime exposure.

#### Documentation

- `AUDIT_REPORT.md` added: full forensic audit findings with file paths, line numbers, risk classification, and fix documentation.
- Timestamp: 2026-03-14T17:07:29

## [Unreleased]

### Changed — Repository Audit & Structural Compliance (2026-02-13)

- **CI/CD Migration**: Updated `.github/workflows/ci.yml` to Electron (Node.js 20) — removed deprecated Python/PyQt5 test jobs
- **Multi-platform CI**: Added separate build jobs for Linux AppImage, macOS DMG, Windows installer
- **Version Sync**: Updated `package.json` to v3.0.1 (matched CHANGELOG latest release)
- **Repository Field**: Added `repository` field to `package.json` for npm registry compliance
- **CONTRIBUTING.md**: Migrated from Python/PyQt5 to Node.js/Electron instructions
- **VERSION_MAP.md**: Rewrote to reflect architecture migrations (Tkinter → PyQt5 → Electron)
- **.gitignore Fix**: Removed `package-lock.json` exclusion (lock files should be committed)
- **.env.example**: Created environment variable template for FFmpeg path, GPU override, output dir
- **Dependency Status**: Flagged outdated packages (Electron 28.3.3 → 40.4.0, electron-builder 24.13.3 → 26.7.0)
- Timestamp: 2026-02-13T00:00:00

### Planned

- Batch processing mode
- Preset system for common settings
- Dependency upgrades (Electron 40.x, electron-builder 26.x)
- Progress resume capability
