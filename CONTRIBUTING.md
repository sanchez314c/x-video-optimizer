# Contributing to X Video Optimizer

Thank you for your interest in contributing to X Video Optimizer!

## Development Setup

### Prerequisites

- Node.js LTS (16+)
- FFmpeg with hardware encoder support (NVENC, VideoToolbox, VAAPI, or QSV recommended)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/x-video-optimizer.git
cd x-video-optimizer

# Install dependencies
npm install

# Run the application
npm start
```

## Code Style

- **Vanilla JavaScript** (ES6+) — No TypeScript, JSX, or transpilation
- Use meaningful variable names
- Add comments for complex logic
- Maximum line length: 120 characters
- Functional approach where possible
- No emoji in production code

### Formatting

```bash
# Format code with prettier (if configured)
npx prettier --write main.js renderer.js preload.js

# Check linting with eslint (if configured)
npx eslint main.js renderer.js preload.js
```

## Testing

```bash
# Run from source
npm start

# Development mode with logging
npm run dev

# Verify FFmpeg functionality
ffmpeg -version
ffmpeg -encoders | grep -E "h264|hevc"

# Test GPU detection
nvidia-smi  # NVIDIA
vainfo      # VAAPI
system_profiler SPDisplaysDataType  # macOS
```

## Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run linting and tests
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Commit Messages

Use clear, descriptive commit messages:

```
feat: Add batch processing mode
fix: Correct H.265 level detection
docs: Update API documentation
refactor: Simplify progress parsing logic
```

## Reporting Issues

When reporting bugs, please include:

1. Operating system and version
2. Node.js version (`node --version`)
3. Electron version (from `package.json`)
4. FFmpeg version (`ffmpeg -version`)
5. GPU type and detected encoders (from startup info panel)
6. Steps to reproduce
7. Expected vs actual behavior
8. Log file contents (`/tmp/x_optimizer_v2.log`)

## Feature Requests

Feature requests are welcome! Please describe:

1. The problem you're trying to solve
2. Your proposed solution
3. Alternative solutions you've considered

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
