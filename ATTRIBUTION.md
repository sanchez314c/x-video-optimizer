# Attribution

X Video Optimizer is built using open-source software and community resources.

## Core Dependencies

### Electron (MIT License)

- Copyright (c) OpenJS Foundation and other contributors
- Website: https://www.electronjs.org/
- Repository: https://github.com/electron/electron
- Used for: Desktop application framework

### electron-builder (MIT License)

- Copyright (c) 2016-2024 electron-builder
- Website: https://www.electron.build/
- Repository: https://github.com/electron-userland/electron-builder
- Used for: Building distributable packages

## External Dependencies

### FFmpeg (GPL/LGPL)

- Copyright (c) FFmpeg developers
- Website: https://ffmpeg.org/
- Repository: https://git.ffmpeg.org/ffmpeg.git
- Used for: Video encoding and processing
- License: GNU General Public License (GPL) or GNU Lesser General Public License (LGPL)

### Inter Font (OFL License)

- Copyright (c) 2016-2020 The Inter Project Authors
- Website: https://rsms.me/inter/
- Repository: https://github.com/rsms/inter
- Used for: User interface typography
- License: SIL Open Font License 1.1

## Development Tools

### Node.js (MIT License)

- Website: https://nodejs.org/
- Used for: JavaScript runtime

### npm (ISC License)

- Website: https://www.npmjs.com/
- Used for: Package management

## Platform-Specific Components

### NVIDIA NVENC

- Proprietary encoder for NVIDIA GPUs
- Documentation: https://developer.nvidia.com/nvidia-video-codec-sdk

### Apple VideoToolbox

- Native macOS framework
- Documentation: https://developer.apple.com/documentation/videotoolbox

### VAAPI (Video Acceleration API)

- Open-source API for Linux video acceleration
- Website: https://01.org/linuxmedia/vaapi

### Intel QSV (Quick Sync Video)

- Proprietary encoder for Intel GPUs
- Documentation: https://www.intel.com/content/www/us/en/developer/tools/oneapi/onevpl.html

## Inspiration and References

This project was inspired by:

- Twitter/X video upload requirements
- Need for simple GPU-accelerated video optimization
- Open-source video encoding tools

## Third-Party Services

This project does not use any third-party services, cloud APIs, or analytics.

## Licenses

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for the full text.

Each dependency maintains its own license. See `package.json` for dependency versions and license information.

## Notices

### FFmpeg Notice

FFmpeg is a separate project that is not part of X Video Optimizer. FFmpeg is licensed under the GPL/LGPL and may have additional license requirements. Users must comply with FFmpeg's license when using this application.

### GPU Encoder Notice

GPU hardware encoders (NVENC, VideoToolbox, VAAPI, QSV) are provided by GPU vendors and operating system vendors. Their use is subject to the respective vendor's licenses and terms.

## Acknowledgments

Special thanks to:

- The FFmpeg development community
- The Electron development community
- Open-source contributors everywhere
- Early adopters and testers

## Contact

For questions about attribution or licensing, contact: software@jasonpaulmichaels.co
