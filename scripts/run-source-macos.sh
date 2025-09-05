#!/bin/bash
#
# X Video Optimizer - macOS Launcher
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "=== X Video Optimizer - macOS ==="

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 not found"
    echo "Install: brew install python3"
    exit 1
fi

# Check FFmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo "ERROR: FFmpeg not found"
    echo "Install: brew install ffmpeg"
    exit 1
fi

# Check VideoToolbox support
if ffmpeg -encoders 2>/dev/null | grep -q "h264_videotoolbox"; then
    echo "✓ VideoToolbox hardware acceleration available"
else
    echo "⚠ VideoToolbox not available (H.264 will use software encoding)"
fi

# Install Python dependencies
pip3 install -q tkinterdnd2 2>/dev/null || pip3 install --user -q tkinterdnd2

# Run application
cd "$PROJECT_DIR"
python3 src/x_video_optimizer_v2.py
