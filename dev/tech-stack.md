# Technology Stack

## Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.8+ | Primary language |
| tkinter | Built-in | GUI framework |
| tkinterdnd2 | 0.3.0+ | Drag-and-drop support |
| FFmpeg | Latest | Video processing engine |
| VideoToolbox | macOS native | Hardware acceleration |

## Architecture Pattern

**Desktop Application** - Single-window GUI with threaded video processing

```
┌─────────────────────────────────────────┐
│           XVideoOptimizer               │
│  ┌─────────────────────────────────┐   │
│  │         GUI (tkinter)           │   │
│  │  - Drag & Drop Zone             │   │
│  │  - Codec Selection              │   │
│  │  - Progress Display             │   │
│  └─────────────────────────────────┘   │
│                  │                      │
│                  ▼                      │
│  ┌─────────────────────────────────┐   │
│  │    Processing Thread            │   │
│  │  - FFmpeg subprocess            │   │
│  │  - Progress parsing             │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Video Processing Pipeline

```
Input Video → FFmpeg → Encoding → Output MP4
     │
     ├── H.264 Path: VideoToolbox (GPU)
     │   └── ~200 fps encoding speed
     │
     └── H.265 Path: libx265 (CPU)
         └── ~15 fps encoding speed
```

## Output Specifications

| Parameter | Value |
|-----------|-------|
| Max Resolution | 1280x720 |
| H.264 Bitrate | 4 Mbps |
| H.265 CRF | 28 |
| Audio Codec | AAC |
| Audio Bitrate | 128 kbps |
| Sample Rate | 48000 Hz |
| Channels | 2 (Stereo) |
| Container | MP4 (+faststart) |

## Dependencies

### System Requirements
- macOS 10.14+ (for VideoToolbox)
- FFmpeg with libx265 support
- Python 3.8 or higher

### Python Packages
```
tkinterdnd2>=0.3.0
```

### Development Dependencies
```
pytest>=7.0.0
flake8>=5.0.0
black>=22.0.0
pyinstaller>=5.0.0
```

## Platform Compatibility

| Platform | H.264 | H.265 | GUI |
|----------|-------|-------|-----|
| macOS | ✅ GPU | ✅ CPU | ✅ |
| Linux | ✅ CPU | ✅ CPU | ✅ (X11) |
| Windows | ✅ CPU | ✅ CPU | ✅ |

## External Tools

- **FFmpeg**: Video transcoding, format conversion
- **ffprobe**: Video analysis, metadata extraction

## Known Limitations

1. VideoToolbox H.265 produces invalid HEVC levels - use libx265 instead
2. GUI requires X11 on Linux (Wayland not supported)
3. Hardware acceleration only on macOS
