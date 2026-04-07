# CLAUDE.md

Guidance for Claude Code when working with this repository.

---

## Project Overview

**X Video Optimizer** is an Electron desktop application for optimizing videos for X (Twitter) upload. Features universal GPU hardware acceleration detection (NVIDIA NVENC, Apple VideoToolbox, AMD/Intel VAAPI, Intel QSV), dual codec support (H.264/H.265), frameless transparent window with Dark Neo Glass UI, and real-time FFmpeg progress tracking.

**Stack**: Electron 28.3.3 / Node.js / Vanilla JS / FFmpeg
**Platform**: Cross-platform (Linux, macOS, Windows)

---

## Commands

```bash
# Run from source
npm start

# Development mode (with logging)
npm run dev

# Build Linux AppImage
npm run build

# Build Linux DEB
npm run build:deb

# Build macOS DMG (requires macOS)
npm run build -- --mac

# Build Windows installer (requires Windows)
npm run build -- --win

# Platform-specific run scripts
./run-source-linux.sh      # Linux
./run-source-mac.sh        # macOS
run-source-windows.bat     # Windows
```

---

## Architecture

**Framework**: Electron with contextBridge IPC (no React/TypeScript/Vite)

**Process Model**:

- **Main Process** (`main.js`) — Electron backend, GPU detection, FFmpeg spawning, IPC handlers
- **Renderer Process** (`renderer.js`) — UI logic, drag-drop, progress updates, result display
- **Preload Script** (`preload.js`) — contextBridge IPC (`window.api`, `window.electronAPI`)

**Key Files**:

| File           | Lines | Purpose                                                    |
| -------------- | ----- | ---------------------------------------------------------- |
| `main.js`      | ~700  | Main process, GPU detection, FFmpeg encoding, IPC handlers |
| `renderer.js`  | ~500  | UI logic, drag-drop, file selection, progress updates      |
| `preload.js`   | ~60   | contextBridge IPC (secure renderer ↔ main communication)   |
| `index.html`   | ~200  | HTML structure (frameless window, drop zone, progress bar) |
| `styles.css`   | ~800  | Dark Neo Glass theme (100+ CSS custom properties)          |
| `package.json` | ~40   | Dependencies, npm scripts, electron-builder config         |
| `CHANGELOG.md` | ~160  | Full version history with timestamps                       |

---

## GPU Hardware Acceleration

**Detection System** (`main.js` lines 11-128):

- Runs once at startup via `detectHardwareEncoders()`
- Probes `ffmpeg -encoders` for available hardware encoders
- Priority cascade: NVENC → VideoToolbox → VAAPI → QSV → Software
- Results cached in `hwAccel` object (h264/h265 encoder, name, GPU, method)

**Encoder Candidates** (priority order):

| Codec | Encoder             | Name          | Method       | Platform       |
| ----- | ------------------- | ------------- | ------------ | -------------- |
| H.264 | `h264_nvenc`        | NVIDIA NVENC  | nvenc        | Linux, Windows |
| H.264 | `h264_videotoolbox` | VideoToolbox  | videotoolbox | macOS          |
| H.264 | `h264_vaapi`        | VAAPI         | vaapi        | Linux          |
| H.264 | `h264_qsv`          | Intel QSV     | qsv          | Linux, Windows |
| H.264 | `libx264`           | libx264 (CPU) | software     | All            |
| H.265 | `hevc_nvenc`        | NVIDIA NVENC  | nvenc        | Linux, Windows |
| H.265 | `hevc_videotoolbox` | VideoToolbox  | videotoolbox | macOS          |
| H.265 | `hevc_vaapi`        | VAAPI         | vaapi        | Linux          |
| H.265 | `hevc_qsv`          | Intel QSV     | qsv          | Linux, Windows |
| H.265 | `libx265`           | libx265 (CPU) | software     | All            |

**GPU Name Detection**:

- NVIDIA: `nvidia-smi --query-gpu=name --format=csv,noheader`
- macOS: `system_profiler SPDisplaysDataType` (parses "Chipset Model")
- Linux fallback: `lspci | grep VGA`

**IPC Integration**:

- `check:gpu` — Renderer queries GPU info on startup
- `optimize:started` — Main sends encoder details when FFmpeg spawns
- Completion card shows which encoder was used

---

## Encoding Strategy

**FFmpeg Command Construction** (`main.js` `buildFFmpegCommand()` lines 179-289):

**NVENC (NVIDIA):**

```bash
ffmpeg -i input.mp4 \
  -c:v h264_nvenc -preset p4 -profile:v high -rc vbr -cq 23 -b:v 4M -maxrate 5M -gpu any \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 \
  output_x.mp4
```

**VideoToolbox (macOS):**

```bash
ffmpeg -i input.mp4 \
  -c:v h264_videotoolbox -b:v 4M -profile:v high -level 4.0 \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 \
  output_x.mp4
```

**VAAPI (AMD/Intel Linux):**

```bash
ffmpeg -hwaccel vaapi -hwaccel_device /dev/dri/renderD128 -i input.mp4 \
  -vf scale_vaapi=w=1280:h=-2 \
  -c:v h264_vaapi -profile:v high -rc_mode 1 -qp 23 \
  -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 \
  output_x.mp4
```

**Software Fallback (libx264/libx265):**

```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -preset medium -crf 23 -profile:v high -level 4.0 \
  -vf scale=1280:-2 -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 \
  output_x.mp4
```

**Output Specs**:

- Resolution: Max 1280x720 (16:9 aspect preserved via `scale=1280:-2`)
- Audio: AAC, 128kbps, 48kHz, stereo
- Container: MP4 with `+faststart` (web streaming optimization)
- Color Space: BT.709 (implicit)
- Naming: `{filename}_x.mp4` (H.264), `{filename}_x_h265.mp4` (H.265)

**Progress Parsing** (`main.js` lines 400-446):

- Parses FFmpeg stderr on `\r` boundaries
- Extracts duration, frame, fps, time for real-time progress
- Sends updates via `optimize:progress` IPC

---

## IPC Channels

**Renderer → Main**:

- `check:gpu` — Query detected GPU info on startup
- `select:file` — Open file picker dialog
- `optimize:video` — Start FFmpeg optimization (payload: `{inputPath, codec}`)
- `optimize:cancel` — Kill active FFmpeg process via SIGTERM
- `show:folder` — Open file manager at output location
- `minimize-window` — Minimize window
- `close-window` — Quit app

**Main → Renderer**:

- `optimize:progress` — Real-time progress updates (payload: `{percent, fps, time}`)
- `optimize:started` — Encoder details when FFmpeg spawns (payload: `{encoderName}`)
- `optimize:complete` — Final results (payload: `{inputSize, outputSize, savings, outputPath}`)
- `optimize:error` — Error messages (payload: `{message}`)

---

## Dark Neo Glass UI

**Theme System** (`styles.css`):

**Color Tokens** (CSS custom properties):

- Backgrounds: `--bg-void` (#0a0b0e), `--bg-surface` (#111214), `--bg-card` (#141518)
- Text: `--text-heading` (#f4f4f7), `--text-primary` (#e8e8ec), `--text-secondary` (#9a9aa6), `--text-muted` (#5c5c6a)
- Accent: `--teal-600` (#14b8a6), `--teal-700` (#0d9488), `--teal-dim` (#1a2e2b)
- Status: `--success` (#10b981), `--error` (#ef4444)
- Borders: `--border-glass` (rgba(255,255,255,0.06)), `--border-subtle` (#1e1e24)
- Shadows: Multi-layer drop shadows (0px 4px 24px rgba(0,0,0,0.6))

**Glass Effects**:

- `::before` pseudo-elements on cards for inner highlight bars
- Radial gradients for teal glow accents
- Transparent backgrounds with rgba borders
- Rounded corners (16px outer, 12px inner cards)

**Window**:

- Frameless (`frame: false` in `main.js`)
- Transparent (`transparent: true`, `hasShadow: false`)
- Rounded corners via CSS (`border-radius: 16px`)
- Custom titlebar with traffic-light controls (minimize, close)

---

## File Structure

```
x-video-optimizer/
├── main.js                      # Electron main process, GPU detection, FFmpeg
├── renderer.js                  # UI logic, drag-drop, progress updates
├── preload.js                   # contextBridge IPC
├── index.html                   # HTML structure
├── styles.css                   # Dark Neo Glass theme
├── package.json                 # Dependencies, build config
├── package-lock.json            # Locked dependency tree
├── icon.png                     # App icon (256x256)
├── CHANGELOG.md                 # Full version history
├── CONTRIBUTING.md              # Contribution guidelines
├── VERSION_MAP.md               # Version history summary
├── AGENTS.md                    # Agent development notes
├── LICENSE                      # MIT License (Jason, 2025)
├── .gitignore                   # Comprehensive ignore patterns
├── .editorconfig                # Editor settings
├── .gitattributes               # Git attributes
├── run-source-linux.sh          # Linux launcher script
├── run-source-mac.sh            # macOS launcher script
├── run-source-windows.bat       # Windows launcher script
├── archive/                     # Deprecated PyQt5 v2.0.0 codebase
│   ├── pyqt5-v2.0.0/           # PyQt5 version (archived)
│   └── *.zip                    # Timestamp backups
├── scripts/                     # Legacy Python scripts (deprecated)
│   ├── build-linux.sh           # Old PyQt5 build script
│   ├── convert_h264.sh          # H.265 to H.264 converter
│   ├── fix_h265.py              # H.265 level correction tool
│   ├── run.sh                   # Old PyQt5 launcher
│   ├── run-source*.sh           # Old Python launchers
│   └── test_ffmpeg.py           # FFmpeg verification utility
├── config/                      # Empty directory (deprecated)
├── dev/                         # Development utilities
├── docs/                        # Additional documentation
├── tests/                       # Test files
├── resources/                   # Build resources
├── .github/                     # GitHub Actions, templates
└── node_modules/                # npm dependencies (gitignored)
```

**Active Files** (Electron v3.0.0+):

- `main.js`, `renderer.js`, `preload.js`, `index.html`, `styles.css`
- `package.json`, `package-lock.json`
- `CHANGELOG.md`, `README.md`, `LICENSE`
- `run-source-*.sh/bat` scripts

**Deprecated/Legacy**:

- `archive/pyqt5-v2.0.0/` — PyQt5 version (pre-v3.0.0)
- `scripts/*.py`, `scripts/run*.sh` — Python-based tools (no longer needed)
- `config/` — Empty directory (no config files in Electron version)

---

## Configuration

**No Persistent Config Files**:

- Settings selected via GUI (codec choice only)
- GPU detection runs automatically on startup
- Output paths derived from input filename

**Log File**: `/tmp/x_optimizer_v2.log`

**Output Naming**:

- H.264: `{filename}_x.mp4`
- H.265: `{filename}_x_h265.mp4`

---

## Dependencies

**Runtime** (devDependencies — no runtime deps):

- `electron`: ^28.3.3
- `electron-builder`: ^24.13.3

**System Requirements**:

- Node.js LTS (16+)
- FFmpeg with hardware encoder support

**No Python Dependencies** (deprecated in v3.0.0):

- PyQt5, tkinter, tkinterdnd2 removed in architecture migration

---

## Known Issues

1. **Linux Transparency** — Requires compositor (Picom, GNOME/KDE built-in)
2. **Electron Sandbox** — May crash with `credentials.cc: Permission denied` on some Linux distros
   - Fix: `sudo sysctl -w kernel.unprivileged_userns_clone=1`
   - Workaround: `--no-sandbox` flag (already in `npm start` script)
3. **VAAPI Detection** — Requires `/dev/dri/renderD*` device and proper drivers
4. **NVENC Multi-GPU** — Uses `-gpu any` flag to auto-select capable GPU (skips Tesla K80 etc.)
5. **macOS Transparency** — Works out-of-box with Metal compositor

---

## Development Workflow

**Making Changes**:

1. Edit source files (`main.js`, `renderer.js`, `styles.css`, etc.)
2. Reload app (Ctrl+R in dev mode or restart `npm start`)
3. Test GPU detection: Check startup info panel in UI
4. Test encoding: Drag/drop video, select codec, optimize
5. Check logs: `tail -f /tmp/x_optimizer_v2.log`

**Debugging**:

```bash
# Run with Electron logging
npm run dev

# Check FFmpeg encoders
ffmpeg -encoders | grep -E "h264|hevc"

# Check GPU detection
nvidia-smi                        # NVIDIA
vainfo                            # VAAPI
system_profiler SPDisplaysDataType # macOS
```

**Building Releases**:

```bash
# Linux AppImage (fast, universal)
npm run build

# Linux DEB (Debian/Ubuntu package)
npm run build:deb

# macOS DMG (requires macOS + Developer ID)
npm run build -- --mac

# Windows installer (requires Windows)
npm run build -- --win
```

**Build Output**: `dist/` directory (gitignored)

---

## Code Style

- **Vanilla JavaScript** — No TypeScript, JSX, or transpilation (except Electron's built-in)
- **ES6+ syntax** — Arrow functions, async/await, destructuring
- **Functional approach** — Where possible, prefer pure functions
- **Detailed comments** — Complex logic explained inline
- **No emoji** — Professional code only (emoji in UI is acceptable)

---

## Testing

**Manual Testing Checklist**:

- [ ] GPU detection shows correct GPU name and encoders
- [ ] H.264 encoding works (GPU accelerated if available)
- [ ] H.265 encoding works (GPU accelerated if available)
- [ ] Progress bar updates in real-time
- [ ] Cancel button kills FFmpeg process
- [ ] Completion card shows correct file sizes and savings
- [ ] "Show in Folder" opens file manager at output location
- [ ] Window controls (minimize, close) work
- [ ] Drag-drop accepts video files and rejects non-video files
- [ ] Browse button opens file picker

**FFmpeg Verification**:

```bash
# Test H.264 NVENC
ffmpeg -i test.mp4 -c:v h264_nvenc -t 5 test_nvenc.mp4

# Test H.265 libx265
ffmpeg -i test.mp4 -c:v libx265 -t 5 test_hevc.mp4

# Verify output with ffprobe
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,level -of default=noprint_wrappers=1 test_nvenc.mp4
```

---

## Troubleshooting

**App won't start**:

```bash
# Check Node.js version
node --version  # Should be 16+

# Check npm dependencies
npm install

# Check FFmpeg installation
which ffmpeg
```

**GPU not detected**:

```bash
# NVIDIA
nvidia-smi
ffmpeg -encoders | grep nvenc

# VAAPI
ls /dev/dri/renderD*
vainfo

# macOS
ffmpeg -encoders | grep videotoolbox
```

**Encoding fails**:

```bash
# Check logs
cat /tmp/x_optimizer_v2.log

# Test FFmpeg manually
ffmpeg -i input.mp4 -c:v libx264 -t 5 test.mp4
```

**Transparent window not working (Linux)**:

```bash
# Check compositor
ps aux | grep -i compos

# Install compositor if missing (Picom recommended)
sudo apt install picom
```

---

## Version History

See [CHANGELOG.md](CHANGELOG.md) for detailed version history.

**Major Milestones**:

- **v3.0.1** (2026-02-09) — Universal GPU hardware acceleration detection
- **v3.0.0** (2026-02-09) — Architecture migration: PyQt5 → Electron
- **v2.0.0** (2026-02-08) — Framework migration: Tkinter → PyQt5 (deprecated)
- **v1.0.0** (2026-02-08) — Dark Neo Glass restyle (deprecated)
- **v0.1.0** (2026-02-08) — Initial PyQt5 prototype (deprecated)

---

## Migration Notes

**PyQt5 → Electron (v3.0.0)**:

- Complete rewrite from Python/PyQt5 to Electron/Vanilla JS
- All business logic (FFmpeg encoding, progress parsing) preserved
- UI rebuilt with HTML/CSS for true glass-morphism rendering
- contextBridge IPC replaces PyQt5 signals/slots
- No runtime dependencies (Electron + system FFmpeg only)

**Deprecated Code**:

- `archive/pyqt5-v2.0.0/` — PyQt5 version (reference only)
- `scripts/*.py` — Python utilities (no longer needed)

---

## Contact

Project maintained by Jason.

For issues, see GitHub Issues (if repository is public).

---

**END OF CLAUDE.md**
