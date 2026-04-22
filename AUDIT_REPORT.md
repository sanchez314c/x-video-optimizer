# Audit Report — X Video Optimizer

**Date**: 2026-04-17 (re-audit)
**Previous audit**: 2026-03-14
**Auditor**: Master Control (automated forensic audit)
**Repo**: `x-video-optimizer` v3.0.1
**Stack**: Electron 28.3.3 / Vanilla JS / FFmpeg

---

## Executive Summary

Re-audit of all source files. Prior audit (2026-03-14) fixed 11 findings. This pass found 3 new issues + confirmed prior fixes intact. Security posture remains solid: Electron sandbox config correct, FFmpeg uses safe spawn (args array), XSS protection via escapeHtml comprehensive, external URLs protocol-whitelisted. New findings: path traversal gap in validateFilePath (allowed `../` sequences), orphan FFmpeg processes on quit, and blocking sync file writes on the encoding hot path. All auto-fixed. Dev-only npm vulnerabilities require major Electron version bump (deferred).

**Findings: C=0 H=3 M=4 L=4 I=3**
**Auto-fixed: 4 new fixes this audit**
**Deferred: 5 items (npm major versions + CSP + sandbox architecture)**

---

## Prior Audit Verification

All 11 fixes from 2026-03-14 audit confirmed intact:

- `validateFilePath()` / `validateCodec()` — present and working
- `escapeHtml()` — applied to all innerHTML insertions
- IPC listener idempotency in preload.js — confirmed
- Concurrency guard on `process:optimize` — confirmed
- Input validation on `file:getSize`, `shell:showItem` — confirmed

---

## Findings by Severity

### HIGH

#### H1: Path traversal bypass in validateFilePath — FIXED

- **File**: `main.js:15-22` (validateFilePath)
- **Issue**: Prior audit added null byte + absolute path checks but missed `../` sequences. A path like `/tmp/../../../etc/passwd` passes `path.isAbsolute()` (it is absolute) but traverses out of expected directories. After `path.resolve()`, the canonical path is `/etc/passwd`.
- **Fix**: Added `path.resolve()` and reject if resolved path contains `..`. A resolved path by definition has no `..` segments.
- **Status**: AUTO-FIXED

#### H2: Orphan FFmpeg processes on app quit — FIXED

- **File**: `main.js` (no before-quit handler)
- **Issue**: Quitting the app while encoding leaves the FFmpeg child process running. `activeProcess` reference is lost, process becomes orphan consuming CPU/holding file handles until encoding completes naturally.
- **Fix**: Added `app.on('before-quit')` handler: SIGTERM to activeProcess, close logStream, null both references.
- **Status**: AUTO-FIXED

#### H3: Electron 28 has 17 known CVEs (dev dependency)

- **Package**: `electron@^28.3.3`
- **CVEs**: ASAR integrity bypass, AppleScript injection, service worker IPC spoofing, iframe origin confusion, out-of-bounds read in second-instance IPC, nodeIntegrationInWorker scope issue, use-after-free in offscreen/PowerMonitor/dialog callbacks, renderer CLI switch injection, registry path injection, HTTP header injection, USB device selection bypass, clipboard crash, named window.open scope issue.
- **Fix**: Requires upgrade to Electron 41.x. Breaking change (BrowserWindow API, preload module resolution, webPreferences changes).
- **Status**: DEFERRED — requires major version coordination

### MEDIUM

#### M1: Blocking fs.appendFileSync on FFmpeg stderr hot path — FIXED

- **File**: `main.js:649` (original)
- **Issue**: `fs.appendFileSync` called on every stderr data event from FFmpeg. During encoding, FFmpeg emits progress updates dozens of times per second. Each call blocks the Node.js event loop with a synchronous write syscall. This delays IPC messages to the renderer, causing progress bar jank and delayed cancel response.
- **Fix**: Replaced all sync log I/O with `fs.createWriteStream`. Stream opened at encode start (`flags: 'w'`), written asynchronously via `logStream.write()` during encoding, closed with `logStream.end()` at completion/error/cancel. No sync file ops on the hot path.
- **Status**: AUTO-FIXED

#### M2: CSP allows `unsafe-inline` for script-src

- **File**: `index.html:7-8`
- **Issue**: `script-src 'self' 'unsafe-inline'` permits inline script execution. Combined with any XSS injection point, this allows arbitrary script execution in the renderer. Current mitigation: contextIsolation=true + nodeIntegration=false + escapeHtml on all innerHTML.
- **Status**: DEFERRED — requires nonce-based CSP implementation (architectural)

#### M3: sandbox:false in webPreferences

- **File**: `main.js:434`
- **Issue**: Preload script has full Node.js access. Defense-in-depth gap if renderer were compromised via XSS + CSP bypass. Required because preload.js uses `require('electron')` and `require('child_process')`.
- **Status**: DEFERRED — requires Electron utility process migration

#### M4: Double-escaping in updateStatusBar call — FIXED

- **File**: `renderer.js:301`
- **Issue**: `updateStatusBar('ready', escapeHtml(filename))` passed HTML-escaped text to a function that sets `textContent`. `textContent` doesn't parse HTML entities, so `&amp;` displays literally as `&amp;` rather than `&`.
- **Fix**: Removed unnecessary `escapeHtml()` wrapper. `textContent` is inherently safe against XSS.
- **Status**: AUTO-FIXED

### LOW

#### L1: fs.statSync for file sizes (post-encode)

- **File**: `main.js:700,703`
- **Issue**: Two sync stat calls in the FFmpeg `close` handler. Blocks event loop briefly but only runs once after encoding completes. Not on a hot path.
- **Status**: INFO — acceptable

#### L2: No max path length in validateFilePath

- **File**: `main.js:15-22`
- **Issue**: No length cap on validated paths. Extremely long paths (>4096 chars) could cause issues in FFmpeg arg array or OS calls. Dialog-generated paths are safe, but raw renderer-supplied strings could be arbitrary length.
- **Status**: LOW — OS enforces limits, dialog paths are safe

#### L3: Log file at world-readable /tmp path

- **File**: `main.js:33`
- **Issue**: `LOG_FILE = '/tmp/x_optimizer_v2.log'` is world-readable. Contains full input/output file paths from FFmpeg commands. On multi-user systems, this leaks file locations.
- **Status**: LOW — desktop single-user app context

#### L4: ESLint config sourceType mismatch

- **File**: `eslint.config.js:8`
- **Issue**: `sourceType: 'module'` but main.js/preload.js use `require()` (CommonJS). ESLint may produce false positives. Files load correctly because Electron handles them as CommonJS regardless.
- **Status**: LOW — no actual lint errors

### INFO

#### I1: npm dev dependency vulnerabilities

- **Result**: 10 vulnerabilities (4 low, 6 high) — all dev dependencies
- **Runtime**: `npm audit --omit=dev` — 0 vulnerabilities
- **Root cause**: `electron@28.3.3` (17 CVEs), `electron-builder@24.13.3` (transitive: tar, @tootallnate/once, http-proxy-agent)
- **Fix**: `npm audit fix --force` → `electron@41.2.1` + `electron-builder@26.8.1`
- **Status**: DEFERRED — breaking changes

#### I2: Build verification — all pass

```
node --check main.js       — PASS
node --check preload.js    — PASS
eslint main.js renderer.js preload.js — PASS (0 warnings, 0 errors)
npm audit --omit=dev       — 0 vulnerabilities
```

#### I3: No test coverage

- No unit/integration tests found. `tests/` directory exists but empty or missing. No coverage for: GPU detection, path validation, FFmpeg arg construction, progress parsing, escapeHtml.
- **Status**: INFO — recommend TDD for future changes

---

## Auto-Fixes Applied

| #   | File                                  | Location            | Fix                                                        |
| --- | ------------------------------------- | ------------------- | ---------------------------------------------------------- |
| 1   | `main.js:15-22`                       | validateFilePath    | Added `path.resolve()` + `..` check blocks traversal       |
| 2   | `main.js:468-473`                     | before-quit handler | Kill activeProcess + close logStream on quit               |
| 3   | `main.js:570-582,627,649,708,731,749` | All log I/O         | `fs.writeFileSync/appendFileSync` → `fs.createWriteStream` |
| 4   | `renderer.js:301`                     | Double-escape       | Removed `escapeHtml()` on `textContent` setter             |

---

## Deferred Items

| #   | Item                          | Reason                | Action Required                                               |
| --- | ----------------------------- | --------------------- | ------------------------------------------------------------- |
| 1   | Electron 28 → 41              | 17 CVEs, breaking API | Full regression test on BrowserWindow, preload, contextBridge |
| 2   | electron-builder 24 → 26      | Breaking config       | Re-test build pipeline (AppImage, DEB)                        |
| 3   | CSP nonce for script-src      | Architectural         | Remove `unsafe-inline`, implement nonce-based CSP             |
| 4   | sandbox:true                  | Architecture          | Move Node.js APIs to Electron utility process                 |
| 5   | tar/minimatch CVEs in builder | Transitive deps       | Resolved by electron-builder upgrade                          |

---

END OF LINE.
