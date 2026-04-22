# Setup Guide

## Prerequisites

You need two things before running this app:

1. **Node.js** — LTS version (16 or newer). Check with `node --version`.
2. **FFmpeg** — Must be on your system PATH with hardware encoder support compiled in.

That's it. No Python, no special runtimes. Electron and electron-builder are pulled in via npm.

---

## Install FFmpeg

### Linux (Ubuntu/Debian)

```bash
sudo apt update && sudo apt install ffmpeg
```

### Linux (Arch)

```bash
sudo pacman -S ffmpeg
```

### macOS

```bash
brew install ffmpeg
```

### Windows

Download the full build from https://ffmpeg.org/download.html and add the `bin/` folder to your system PATH, or use:

```powershell
winget install ffmpeg
```

### Verify FFmpeg

```bash
ffmpeg -version
ffmpeg -encoders | grep -E "h264|hevc"
```

You should see encoder entries. If you see `h264_nvenc`, `hevc_nvenc`, `h264_vaapi`, etc., hardware acceleration will be available.

---

## Install Node.js

### Linux

```bash
# Using NodeSource (recommended)
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs

# Or via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
```

### macOS

```bash
brew install node
```

### Windows

Download from https://nodejs.org or use `winget install OpenJS.NodeJS.LTS`

### Verify

```bash
node --version   # should be 16+
npm --version
```

---

## Clone and Run

```bash
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer
npm install
npm start
```

Or use the platform run script (handles the Linux sandbox fix automatically):

```bash
# Linux
./run-source-linux.sh

# macOS
./run-source-mac.sh

# Windows
run-source-windows.bat
```

---

## Development Mode

Dev mode enables Electron DevTools and verbose logging:

```bash
npm run dev
```

Or pass the flag manually:

```bash
npx electron . --no-sandbox --dev
```

---

## Environment Variables

The app does not require any environment variables to run. FFmpeg is discovered from the system PATH.

If you need to override FFmpeg's location or default behavior, these can be useful:

| Variable               | Purpose                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `FFMPEG_PATH`          | Override FFmpeg binary path (not currently implemented — modify `main.js` if needed) |
| `ELECTRON_DISABLE_GPU` | Set to `1` to force software rendering in Electron itself                            |

---

## Building a Distributable

Make sure `electron-builder` is installed (it comes with `npm install`).

```bash
# Linux AppImage (default)
npm run build

# Linux .deb package
npm run build:deb

# macOS .dmg (must run on macOS)
npm run build -- --mac

# Windows .exe installer (must run on Windows)
npm run build -- --win
```

Build output goes to `dist/`.

---

## Linux-Specific: Transparency Fix

On Linux, the frameless transparent window requires unprivileged user namespaces to be enabled. The run script handles this automatically, but if you're running `npm start` directly and see rendering issues:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

To make it permanent:

```bash
echo 'kernel.unprivileged_userns_clone=1' | sudo tee -a /etc/sysctl.conf
```

Also, the transparent window needs a compositor running (GNOME Shell, KDE KWin, Picom, Compiz, etc.). Without one, the window background will be black instead of transparent.

---

## Hardware Acceleration Setup

The app auto-detects available encoders at startup. No configuration needed. But if GPU acceleration isn't being detected, here's how to check.

### NVIDIA (Linux/Windows)

```bash
# Check driver
nvidia-smi

# Check NVENC support in FFmpeg
ffmpeg -encoders | grep nvenc
# Expected: V..... h264_nvenc
#           V..... hevc_nvenc
```

### VAAPI (Linux — AMD/Intel)

```bash
# Check render device exists
ls /dev/dri/renderD*

# Check driver support
vainfo

# Check VAAPI encoders in FFmpeg
ffmpeg -encoders | grep vaapi
```

### Intel QSV (Linux/Windows)

```bash
ffmpeg -encoders | grep qsv
```

### Apple VideoToolbox (macOS)

```bash
ffmpeg -encoders | grep videotoolbox
# Expected: V..... h264_videotoolbox
#           V..... hevc_videotoolbox
```

If none of the hardware encoders show up, the app will fall back to `libx264` / `libx265` (CPU software encoding). Everything still works, just slower.

---

## Troubleshooting

### App won't start — "credentials.cc: Permission denied"

Linux sandbox issue. Fix:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

Or use `npm start` (the scripts already include `--no-sandbox`).

### FFmpeg not found error in the UI

The app checks for FFmpeg on startup. Make sure it's installed and on your PATH:

```bash
which ffmpeg     # Should return a path
ffmpeg -version  # Should print version info
```

### Transparent window is black (Linux)

You need a compositor. Enable your desktop environment's built-in compositor, or install Picom:

```bash
sudo apt install picom
picom --daemon
```

### H.265 encode fails with error

Some GPU encoders (older NVIDIA Tesla cards, some VAAPI drivers) don't support HEVC. The app will show the error in the UI. Try switching to H.264 instead.

### Window controls missing / UI looks wrong

Make sure you're running from the project root (where `index.html` lives), not from a subdirectory.

### Log file location

All FFmpeg output is logged to `/tmp/x_optimizer_v2.log`. Check it if you need to debug an encoding failure:

```bash
cat /tmp/x_optimizer_v2.log
```
