#!/bin/bash
# DEPRECATED: This script targets the legacy Python/Tkinter v2 codebase.
# The project has migrated to Electron (v3.x). Use run-source-linux.sh
# in the project root instead.
# This file is retained for reference only.
#
# X Video Optimizer - Linux Launcher (LEGACY PYTHON)
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "=== X Video Optimizer - Linux ==="

# Check display
if [ -z "$DISPLAY" ]; then
    echo "ERROR: No display found"
    echo "Set DISPLAY environment variable or run from GUI session"
    exit 1
fi

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 not found"
    echo "Install: sudo apt install python3 python3-pip python3-tk"
    exit 1
fi

# Check tkinter
if ! python3 -c "import tkinter" 2>/dev/null; then
    echo "ERROR: tkinter not found"
    echo "Install: sudo apt install python3-tk"
    exit 1
fi

# Check FFmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo "ERROR: FFmpeg not found"
    echo "Install: sudo apt install ffmpeg"
    exit 1
fi

# Check libx265
if ffmpeg -encoders 2>/dev/null | grep -q "libx265"; then
    echo "✓ libx265 encoder available"
else
    echo "⚠ libx265 not found (H.265 encoding unavailable)"
    echo "Install: sudo apt install libx265-dev"
fi

# Install Python dependencies
pip3 install -q tkinterdnd2 2>/dev/null || pip3 install --user -q tkinterdnd2

# Run application
cd "$PROJECT_DIR"
python3 src/x_video_optimizer_v2.py
