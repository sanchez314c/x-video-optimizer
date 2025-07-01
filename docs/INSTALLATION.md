# Installation Guide

## Quick Start

### macOS (Recommended)

```bash
# Install FFmpeg
brew install ffmpeg

# Clone repository
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer/xVideoOptimizer_v0.0.1

# Install Python dependencies
pip3 install tkinterdnd2

# Run
python3 src/x_video_optimizer_v2.py
```

### Linux (Ubuntu/Debian)

```bash
# Install system dependencies
sudo apt update
sudo apt install ffmpeg python3-tk python3-pip

# Clone repository
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer/xVideoOptimizer_v0.0.1

# Install Python dependencies
pip3 install tkinterdnd2

# Run
python3 src/x_video_optimizer_v2.py
```

### Windows

```powershell
# Install FFmpeg (using Chocolatey)
choco install ffmpeg

# OR download from https://ffmpeg.org/download.html
# and add to PATH

# Clone repository
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer\xVideoOptimizer_v0.0.1

# Install Python dependencies
pip install tkinterdnd2

# Run
python src\x_video_optimizer_v2.py
```

## System Requirements

### Minimum
- Python 3.8
- FFmpeg 4.0+
- 4 GB RAM
- 100 MB disk space

### Recommended
- Python 3.11
- FFmpeg 6.0+
- macOS 10.14+ (for VideoToolbox acceleration)
- 8 GB RAM
- SSD storage

## Verifying Installation

### Check FFmpeg
```bash
ffmpeg -version
# Should show FFmpeg version and configuration
```

### Check VideoToolbox (macOS)
```bash
ffmpeg -encoders | grep videotoolbox
# Should show: V..... h264_videotoolbox
```

### Check Python Dependencies
```bash
python3 -c "import tkinterdnd2; print('tkinterdnd2 OK')"
```

### Test Run
```bash
python3 scripts/test_ffmpeg.py
```

## Using the Launcher Script

The launcher script handles dependency checking automatically:

```bash
chmod +x scripts/run.sh
./scripts/run.sh
```

## Virtual Environment (Optional)

For isolated installation:

```bash
python3 -m venv venv
source venv/bin/activate  # Linux/macOS
# OR
venv\Scripts\activate     # Windows

pip install -r requirements.txt
python src/x_video_optimizer_v2.py
```

## Troubleshooting Installation

### FFmpeg not found
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Windows (add to PATH after download)
setx PATH "%PATH%;C:\path\to\ffmpeg\bin"
```

### tkinter not found (Linux)
```bash
sudo apt install python3-tk
```

### tkinterdnd2 installation fails
```bash
# Try with system Python (not conda/pyenv)
/usr/bin/python3 -m pip install tkinterdnd2
```

### Permission denied
```bash
chmod +x scripts/*.sh
```
