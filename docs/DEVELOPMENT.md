# Development Guide

## Getting Started

This guide covers how to set up a development environment for X Video Optimizer.

## Prerequisites

- macOS 10.14 or later
- Python 3.8+
- FFmpeg
- Git

## Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer
```

2. Create a virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r src/requirements.txt
```

4. Install FFmpeg:
```bash
brew install ffmpeg
```

## Project Structure

```
x-video-optimizer/
├── src/                    # Source code
│   ├── x_video_optimizer_v2.py  # Main application
│   └── requirements.txt          # Python dependencies
├── scripts/                # Utility scripts
│   ├── run.sh              # Launcher script
│   └── test_ffmpeg.py      # FFmpeg testing
├── docs/                   # Documentation
│   ├── API.md              # API documentation
│   └── DEVELOPMENT.md      # This file
├── examples/               # Example files
├── .github/workflows/     # GitHub Actions
└── logs/                  # Application logs
```

## Architecture

### Core Components

1. **Main Window** (`x_video_optimizer_v2.py`)
   - GUI built with tkinter
   - Drag and drop support
   - Codec selection
   - Progress tracking

2. **Encoding Engine**
   - H.264: VideoToolbox hardware acceleration
   - H.265: libx265 software encoding

3. **File Management**
   - Input/output file handling
   - File size calculation
   - Automatic naming

## Encoding Parameters

### H.264 (Hardware Accelerated)
- Codec: `h264_videotoolbox`
- Profile: High
- Level: 4.0
- Bitrate: 4M target, 5M max
- Pixel format: yuv420p

### H.265 (Software Encoded)
- Codec: `libx265`
- Profile: Main
- Level: 4.0
- CRF: 28
- B-frames: 3
- GOP size: 60

## Debugging

### Viewing Logs
Application logs are saved to:
- `/tmp/x_optimizer_v2.log` - Latest run
- `logs/` - Historical logs

### Common Issues

1. **VideoToolbox Errors**
   - Check macOS version compatibility
   - Ensure GPU drivers are up to date
   - Try software encoding fallback

2. **H.265 Playback Issues**
   - Verify HEVC level is 4.0
   - Test with VLC or QuickTime
   - Consider device compatibility

3. **FFmpeg Errors**
   - Check installation: `brew list ffmpeg`
   - Verify version compatibility
   - Update if outdated

## Testing

### Run Tests
```bash
# Test FFmpeg
python scripts/test_ffmpeg.py

# Test syntax
python -m py_compile src/x_video_optimizer_v2.py
```

### Test Different Video Formats
Test with various input formats:
- MP4
- MOV
- AVI
- MKV

### Test Edge Cases
- Large files (>1GB)
- High frame rate (60fps+)
- Different resolutions
- Corrupted files

## Contributing

### Code Style
- Follow PEP 8
- Use meaningful variable names
- Add docstrings
- Include type hints

### Before Submitting
1. Run tests
2. Update documentation
3. Check code style
4. Test on multiple macOS versions

### Pull Request Process
1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit PR

## Release Process

1. Update version number
2. Update CHANGELOG.md
3. Tag release
4. Create GitHub Release

## Performance Optimization

### H.264 Performance
- VideoToolbox provides hardware acceleration
- Typical speeds: 200-400 fps
- GPU utilization: High

### H.265 Performance
- Software encoding only
- Typical speeds: 10-30 fps
- CPU utilization: High

## Future Enhancements

- [ ] Batch processing
- [ ] Preset system
- [ ] Advanced codec options
- [ ] Progress resume
- [ ] Cloud upload integration