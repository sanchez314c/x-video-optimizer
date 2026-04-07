@echo off
REM X Video Optimizer - Windows Launcher

echo === X Video Optimizer - Windows ===

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found
    echo Install from: https://www.python.org/downloads/
    pause
    exit /b 1
)

REM Check FFmpeg
ffmpeg -version >nul 2>&1
if errorlevel 1 (
    echo ERROR: FFmpeg not found
    echo Install from: https://ffmpeg.org/download.html
    echo Add to PATH after installation
    pause
    exit /b 1
)

REM Install dependencies
pip install -q tkinterdnd2 2>nul

REM Get script directory
set SCRIPT_DIR=%~dp0
set PROJECT_DIR=%SCRIPT_DIR%..

REM Run application
cd /d "%PROJECT_DIR%"
python src\x_video_optimizer_v2.py

pause
