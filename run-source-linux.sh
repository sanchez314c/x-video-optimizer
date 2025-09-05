#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== Running X Video Optimizer from source (Linux) ==="

# Electron sandbox fix for Linux
[ -f "package.json" ] && grep -q "electron" package.json && \
  sudo sysctl -w kernel.unprivileged_userns_clone=1 2>/dev/null || true

if [ -f "package.json" ]; then
    [ ! -d "node_modules" ] && npm install
    npm run dev 2>/dev/null || npm run start 2>/dev/null || npm start
elif [ -f "requirements.txt" ] || [ -f "pyproject.toml" ]; then
    [ ! -d "venv" ] && python3 -m venv venv
    source venv/bin/activate
    [ -f "requirements.txt" ] && pip install -r requirements.txt -q
    [ -f "src/requirements.txt" ] && pip install -r src/requirements.txt -q
    python src/x_video_optimizer_v2.py 2>/dev/null || python src/main.py 2>/dev/null || python main.py
elif [ -f "go.mod" ]; then
    go run ./cmd/... 2>/dev/null || go run .
elif [ -f "Cargo.toml" ]; then
    cargo run
fi
