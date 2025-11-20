#!/bin/bash
# DEPRECATED: This script targets the legacy Python/Tkinter v2 codebase.
# The project has migrated to Electron (v3.x). Build with:
#   npm run build        (AppImage)
#   npm run build:deb    (Debian package)
# This file is retained for reference only.
#
# X Video Optimizer - Linux Build Script (LEGACY PYTHON)
# Creates standalone binary using PyInstaller
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
APP_NAME="x-video-optimizer"

cd "$PROJECT_DIR"

echo "=== PURGING EXISTING BUILD ARTIFACTS ==="
rm -rf dist/ build/ *.spec

echo "=== INSTALLING DEPENDENCIES ==="
pip install -r requirements.txt
pip install pyinstaller

echo "=== BUILDING LINUX BINARY ==="
pyinstaller \
    --onefile \
    --name "$APP_NAME" \
    --distpath dist/ \
    --workpath build/ \
    --add-data "docs:docs" \
    --hidden-import tkinterdnd2 \
    --hidden-import tkinterdnd2.TkinterDnD \
    src/x_video_optimizer_v2.py

echo "=== POST-BUILD ==="
chmod +x dist/$APP_NAME

echo "=== BUILD COMPLETE ==="
echo ""
echo "Binary location: $PROJECT_DIR/dist/$APP_NAME"
echo "Size: $(du -h dist/$APP_NAME | cut -f1)"
echo ""
ls -la dist/
