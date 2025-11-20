#!/bin/bash
# DEPRECATED: This script targets the legacy Python/Tkinter v2 codebase.
# The project has migrated to Electron (v3.x). Use run-source-linux.sh
# in the project root instead.
# This file is retained for reference only.

# X Video Optimizer Launcher Script — LEGACY PYTHON LAUNCHER
# This script launches the X Video Optimizer tool

set -e  # Exit on any error

echo "🚀 X Video Optimizer v2"
echo "===================="

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PYTHON_SCRIPT="$SCRIPT_DIR/src/x_video_optimizer_v2.py"

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Check dependencies
print_status "$BLUE" "Checking dependencies..."

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    print_status "$RED" "❌ Error: Python 3 is not installed"
    print_status "$YELLOW" "Please install Python 3: https://www.python.org/downloads/"
    exit 1
fi
print_status "$GREEN" "✓ Python 3 found: $(python3 --version | cut -d' ' -f2)"

# Check if ffmpeg is available
if ! command -v ffmpeg &> /dev/null; then
    print_status "$RED" "❌ Error: FFmpeg is not installed"
    print_status "$YELLOW" "Please install FFmpeg:"
    print_status "$YELLOW" "  brew install ffmpeg"
    exit 1
fi
print_status "$GREEN" "✓ FFmpeg found: $(ffmpeg -version | grep -o 'ffmpeg version [^ ]*' | cut -d' ' -f3)"

# Check if required Python packages are available
print_status "$BLUE" "Checking Python packages..."

if python3 -c "import tkinterdnd2" 2>/dev/null; then
    print_status "$GREEN" "✓ tkinterdnd2 package available"
else
    print_status "$YELLOW" "⚠️ tkinterdnd2 not found. Installing..."
    pip3 install tkinterdnd2
fi

# Check if the Python script exists
if [ ! -f "$PYTHON_SCRIPT" ]; then
    print_status "$RED" "❌ Error: x_video_optimizer_v2.py not found in $SCRIPT_DIR/src/"
    exit 1
fi

# Create log directory if it doesn't exist
mkdir -p logs

print_status "$GREEN" "✓ All dependencies verified"
print_status "$BLUE" "Starting X Video Optimizer..."
echo

# Run the Python script
cd "$SCRIPT_DIR"
python3 "$PYTHON_SCRIPT" 2>&1 | tee logs/x_optimizer_$(date +%Y%m%d_%H%M%S).log

echo
print_status "$GREEN" "👋 X Video Optimizer closed"