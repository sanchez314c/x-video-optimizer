# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 3.0.x   | Yes       |
| 2.x.x   | No        |
| 1.x.x   | No        |

## Reporting a Vulnerability

If you discover a security vulnerability, please send an email to the project maintainer:

**Email**: software@jasonpaulmichaels.co

Please include:

- Description of the vulnerability
- Steps to reproduce the issue
- Potential impact assessment
- Suggested fix (if known)

The maintainer will acknowledge receipt within 48 hours and provide a timeline for the fix.

## Security Best Practices

This Electron application follows these security practices:

### IPC Security

- `contextIsolation: true` — Renderer process cannot access Node.js APIs directly
- `nodeIntegration: false` — Prevents runtime injection attacks
- `sandbox: false` — Required for Linux transparent windows (known trade-off)

### Input Validation

- File paths validated for null byte injection
- Absolute paths required for all file operations
- Codec selection restricted to whitelist (h264, h265)
- Filenames HTML-escaped before display (XSS prevention)

### External URL Handling

- Protocol whitelist enforced (http:, https:, mailto: only)
- URLs parsed via Node.js URL class before opening

### Known Limitations

- Linux sandbox disabled (`--no-sandbox` flag required)
- Log file written to `/tmp/` (world-readable)
- No Content Security Policy beyond Electron defaults

## Security Audits

This application has not undergone a formal security audit. Pull requests for security improvements are welcome.

## Dependency Updates

Dependencies are updated regularly. Users are encouraged to:

- Keep Node.js updated to the latest LTS version
- Keep FFmpeg updated on their system
- Monitor security advisories for Electron and Node.js

## Private Data Handling

This application:

- Does not collect or transmit user data
- Does not use analytics or tracking
- Does not require internet connectivity
- Processes all video files locally
- Writes logs to `/tmp/x_optimizer_v2.log` (local only)

## Third-Party Services

This application does not use any third-party services or cloud APIs.

---

For questions about this security policy, please open an issue or contact the maintainer.
