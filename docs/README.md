# Documentation Index

Welcome to the X Video Optimizer documentation.

## Quick Links

| Document | Description |
|----------|-------------|
| [API Reference](API.md) | FFmpeg commands and parameters |
| [Architecture](ARCHITECTURE.md) | System design and component structure |
| [Development Guide](DEVELOPMENT.md) | Setting up development environment |
| [Installation](INSTALLATION.md) | Platform-specific installation instructions |
| [Project Overview](PROJECT_OVERVIEW.md) | High-level project summary |
| [Troubleshooting](TROUBLESHOOTING.md) | Common issues and solutions |

## Getting Started

1. [Install dependencies](INSTALLATION.md)
2. Run the application: `python3 src/x_video_optimizer_v2.py`
3. Drag & drop a video or click Browse
4. Select codec (H.264 or H.265)
5. Click "Optimize for X"

## Technology Stack

- **Python 3.8+** - Primary language
- **tkinter** - GUI framework
- **FFmpeg** - Video processing
- **VideoToolbox** - Hardware acceleration (macOS)

See [dev/tech-stack.md](../dev/tech-stack.md) for detailed technical information.

## Support

- Check [Troubleshooting](TROUBLESHOOTING.md) for common issues
- Review logs at `/tmp/x_optimizer_v2.log`
- Open an issue on GitHub for bugs

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for development guidelines.
