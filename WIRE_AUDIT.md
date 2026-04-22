# Wire Audit Report — X Video Optimizer

**Date**: 2026-04-17
**Auditor**: Master Control (GLM-5.1)
**Repo**: `x-video-optimizer` (Electron v3.0.1)
**Scope**: Full-stack data flow verification across all architecture layers

---

## Summary

| Metric | Count |
|--------|-------|
| Wires traced | 58 |
| Dead wires | 0 |
| Orphans | 0 |
| Fixes applied | 0 |
| Status | DONE — clean |

---

## Architecture Layers

```
index.html → renderer.js → preload.js → main.js → FFmpeg subprocess
                                                         → Filesystem
```

---

## 1. DOM → Renderer Wires (getElementById / event listeners)

### Cached DOM References (`els` object, renderer.js:22-49, populated at line 55-57)

| # | Renderer Key | HTML ID | HTML Line | Status |
|---|-------------|---------|-----------|--------|
| 1 | `dropZone` | `dropZone` | 76 | OK |
| 2 | `dropZoneText` | `dropZoneText` | 93 | OK |
| 3 | `filePathInput` | `filePathInput` | 101 | OK |
| 4 | `browseBtn` | `browseBtn` | 106 | OK |
| 5 | `codecH264` | `codecH264` | 118 | OK |
| 6 | `codecH265` | `codecH265` | 128 | OK |
| 7 | `codecH264Desc` | `codecH264Desc` | 122 | OK |
| 8 | `codecH265Desc` | `codecH265Desc` | 132 | OK |
| 9 | `codecNotice` | `codecNotice` | 138 | OK |
| 10 | `infoPanel` | `infoPanel` | 145 | OK |
| 11 | `outputPath` | `outputPath` | 142 | OK |
| 12 | `progressFill` | `progressFill` | 153 | OK |
| 13 | `progressText` | `progressText` | 155 | OK |
| 14 | `optimizeBtn` | `optimizeBtn` | 160 | OK |
| 15 | `cancelBtn` | `cancelBtn` | 163 | OK |
| 16 | `sectionResults` | `sectionResults` | 168 | OK |
| 17 | `resultsGrid` | `resultsGrid` | 185 | OK |
| 18 | `showInFolderBtn` | `showInFolderBtn` | 190 | OK |
| 19 | `optimizeAnotherBtn` | `optimizeAnotherBtn` | 207 | OK |
| 20 | `errorBox` | `errorBox` | 212 | OK |
| 21 | `errorMessage` | `errorMessage` | 213 | OK |
| 22 | `errorLog` | `errorLog` | 214 | OK |
| 23 | `statusBarIndicator` | `statusBarIndicator` | 222 | OK |
| 24 | `statusBarText` | `statusBarText` | 223 | OK |
| 25 | `statusBarItems` | `statusBarItems` | 225 | OK |

### Direct `$()` Calls (renderer.js)

| # | JS Call | HTML ID | HTML Line | Status |
|---|---------|---------|-----------|--------|
| 26 | `$('window-minimize-btn')` :60 | `window-minimize-btn` | 54 | OK |
| 27 | `$('window-maximize-btn')` :63 | `window-maximize-btn` | 57 | OK |
| 28 | `$('window-close-btn')` :66 | `window-close-btn` | 60 | OK |
| 29 | `$('about-btn')` :71 | `about-btn` | 34 | OK |
| 30 | `$('aboutCloseBtn')` :72 | `aboutCloseBtn` | 237 | OK |
| 31 | `$('aboutOverlay')` :73,118,124 | `aboutOverlay` | 235 | OK |
| 32 | `$('aboutGithubLink')` :76 | `aboutGithubLink` | 245 | OK |
| 33 | `$('mainContent')` :516 | `mainContent` | 68 | OK |

### Structural HTML IDs (CSS-only, no JS reference needed)

| HTML ID | HTML Line | Note |
|---------|-----------|------|
| `sectionInput` | 71 | Section wrapper, CSS only |
| `sectionSettings` | 111 | Section wrapper, CSS only |
| `sectionProgress` | 149 | Section wrapper, CSS only |

### Event Listeners (renderer.js)

| # | Element | Event | Handler | Line | Status |
|---|---------|-------|---------|------|--------|
| 34 | `window-minimize-btn` | click | `electronAPI.minimizeWindow()` | 60 | OK |
| 35 | `window-maximize-btn` | click | `electronAPI.maximizeWindow()` | 63 | OK |
| 36 | `window-close-btn` | click | `electronAPI.closeWindow()` | 66 | OK |
| 37 | `about-btn` | click | `openAboutModal` | 71 | OK |
| 38 | `aboutCloseBtn` | click | `closeAboutModal` | 72 | OK |
| 39 | `aboutOverlay` | click | `closeAboutModal` (if target=self) | 73 | OK |
| 40 | `aboutGithubLink` | click | `openExternal(url)` | 76 | OK |
| 41 | document | keydown (Escape) | `closeAboutModal` | 87 | OK |
| 42 | `browseBtn` | click | `browseFile` | 97 | OK |
| 43 | `codecH264` | click | `selectCodec('h264')` | 98 | OK |
| 44 | `codecH265` | click | `selectCodec('h265')` | 99 | OK |
| 45 | `optimizeBtn` | click | `startOptimization` | 100 | OK |
| 46 | `cancelBtn` | click | `cancelOptimization` | 101 | OK |
| 47 | `showInFolderBtn` | click | `showInFolder` | 102 | OK |
| 48 | `optimizeAnotherBtn` | click | `resetUI` | 103 | OK |
| 49 | `dropZone` | dragover | addClass `drag-over` | 226 | OK |
| 50 | `dropZone` | dragleave | removeClass `drag-over` | 232 | OK |
| 51 | `dropZone` | drop | file validation → `loadFile()` | 238 | OK |
| 52 | `dropZone` | click | `browseFile` | 256 | OK |

---

## 2. Renderer → Preload → Main IPC (invoke channels)

### `window.api.*` Wires

| # | Renderer Call | Preload Method | IPC Channel | Main Handler | Main Line | Status |
|---|--------------|----------------|-------------|--------------|-----------|--------|
| 53 | `checkFfmpeg()` :172 | `checkFfmpeg` :14 | `check:ffmpeg` | handle :511 | 511 | OK |
| 54 | `checkGpu()` :184 | `checkGpu` :15 | `check:gpu` | handle :520 | 520 | OK |
| 55 | `openFileDialog()` :262 | `openFileDialog` :18 | `dialog:openFile` | handle :537 | 537 | OK |
| 56 | `getFileSize(path)` :264 | `getFileSize` :19 | `file:getSize` | handle :550 | 550 | OK |
| 57 | `optimizeVideo(in,out,codec)` :353 | `optimizeVideo` :22 | `process:optimize` | handle :561 | 561 | OK |
| 58 | `cancelOptimization()` :444 | `cancelOptimization` :24 | `process:cancel` | handle :796 | 796 | OK |
| 59 | `showItemInFolder(path)` :462 | `showItemInFolder` :27 | `shell:showItem` | handle :810 | 810 | OK |

### `window.electronAPI.*` Wires

| # | Renderer Call | Preload Method | IPC Channel | Main Handler | Main Line | Status |
|---|--------------|----------------|-------------|--------------|-----------|--------|
| 60 | `minimizeWindow()` :61 | `minimizeWindow` :50 | `minimize-window` | handle :494 | 494 | OK |
| 61 | `maximizeWindow()` :64 | `maximizeWindow` :51 | `maximize-window` | handle :498 | 498 | OK |
| 62 | `closeWindow()` :67 | `closeWindow` :52 | `close-window` | handle :504 | 504 | OK |
| 63 | `openExternal(url)` :80 | `openExternal` :53 | `open-external` | handle :816 | 816 | OK |

---

## 3. Main → Renderer Event Wires (webContents.send)

| # | Channel | Main Send Line(s) | Preload Listener Line | Renderer Callback Line | Payload Shape | Status |
|---|---------|-------------------|----------------------|----------------------|---------------|--------|
| 64 | `optimize:started` | 644 | 33 | 356 | Main: `{encoder, name, method, gpu}` → Renderer: `{name, method, gpu}` | OK (extra `encoder` unused) |
| 65 | `optimize:progress` | 686 | 34 | 363 | `{percent, timeStr}` | OK — exact match |
| 66 | `optimize:complete` | 733, 749 | 35 | 370 | `{outputPath, inputSize, outputSize, codec, savings, encoder, method}` | OK — exact match |
| 67 | `optimize:error` | 768, 785 | 36 | 425 | `{message, logPath}` | OK — exact match |

### Listener Cleanup

`window.api.removeAllListeners()` (preload:38-43) clears all 4 channels. Called by `resetUI()` (renderer:468), which immediately re-registers all 4 listeners (renderer:469-472). Correct pattern.

---

## 4. Main → FFmpeg Subprocess Wires

| # | Wire | Detail | Status |
|---|------|--------|--------|
| 68 | Spawn | `spawn('ffmpeg', args)` at main:652 | OK |
| 69 | Args construction | `buildEncoderArgs(codec)` :615 + VAAPI hwaccel prefix :600-609 + video filter :618-622 + common output :625-638 | OK |
| 70 | stderr parsing | Duration regex at :669, time= regex at :678 → sends `optimize:progress` | OK |
| 71 | Close (success) | Reads file sizes :700-703, sends `optimize:complete` | OK |
| 72 | Close (failure) | Sends `optimize:error` with exit code :768 | OK |
| 73 | Error (spawn fail) | Sends `optimize:error` with err.message :785 | OK |
| 74 | H.265 verify | Spawns `ffprobe` for level check :712-743, then sends `optimize:complete` | OK |
| 75 | Cancel | `activeProcess.kill('SIGTERM')` :798, nulls activeProcess, closes logStream | OK |
| 76 | Pre-quit cleanup | `app.on('before-quit')` :473 kills active FFmpeg | OK |

---

## 5. Filesystem Wires

| # | Operation | File/Path | Main Line | Error Handling | Status |
|---|-----------|-----------|-----------|----------------|--------|
| 77 | Write (log) | `/tmp/x_optimizer_v2.log` | 593 | Stream closed on all exit paths (729, 746, 764, 781) | OK |
| 78 | Stat (input) | User-selected file | 700 | try/catch, defaults to 0 | OK |
| 79 | Stat (output) | Generated output file | 703 | try/catch, defaults to 0 | OK |
| 80 | Readdir (VAAPI) | `/dev/dri/` | 405 | try/catch, defaults to `renderD128` | OK |

---

## 6. Function Reachability Audit

### renderer.js — All functions called

| Function | Defined | Called At |
|----------|---------|-----------|
| `openAboutModal` | :117 | :71 (addEventListener) |
| `closeAboutModal` | :122 | :72, :74 (addEventListener), :88 (Escape key) |
| `updateStatusBar` | :134 | :112, :177, :301, :350, :419, :440, :454, :513 |
| `checkFfmpeg` | :171 | :92 |
| `detectGpu` | :183 | :93 |
| `setupDropZone` | :223 | :96 |
| `browseFile` | :261 | :97, :256 |
| `loadFile` | :269 | :251, :265 |
| `updateOutputPath` | :304 | :285, :329 |
| `selectCodec` | :321 | :98, :99, :495 |
| `startOptimization` | :334 | :100 |
| `onStarted` | :356 | :107, :470 |
| `onProgress` | :363 | :106, :469 |
| `onComplete` | :370 | :108, :471 |
| `onError` | :425 | :109, :472 |
| `cancelOptimization` | :443 | :101 |
| `showInFolder` | :460 | :102 |
| `resetUI` | :466 | :103 |
| `escapeHtml` | :525 | :277, :278, :389-412 |
| `formatFileSize` | :531 | :278, :404, :408, :412 |

### main.js — All functions called

| Function | Defined | Called At |
|----------|---------|-----------|
| `validateFilePath` | :15 | :551, :563, :566, :811 |
| `validateCodec` | :29 | :569 |
| `getAvailableEncoders` | :94 | :173 |
| `detectGpuName` | :109 | :176 |
| `detectHardwareEncoders` | :172 | :462 |
| `buildEncoderArgs` | :214 | :615 |
| `findVaapiDevice` | :403 | :601 |
| `createWindow` | :421 | :468, :488 |

---

## 7. Security Observations

| Area | Finding | Severity | Status |
|------|---------|----------|--------|
| Input validation | `validateFilePath()` checks null bytes, absolute paths, path traversal | Good | OK |
| Codec validation | `validateCodec()` restricts to `h264`/`h265` only | Good | OK |
| XSS prevention | `escapeHtml()` wraps all dynamic innerHTML content | Good | OK |
| External URL | `open-external` whitelist: `http:`, `https:`, `mailto:` only | Good | OK |
| Context isolation | `nodeIntegration: false`, `contextIsolation: true` | Good | OK |
| CSP | Meta tag restricts to `self` + inline + Google Fonts | Good | OK |
| FFmpeg injection | Args array (not string) — no shell injection possible | Good | OK |

---

## 8. Observations (non-critical)

1. **`optimize:started` payload** — Main sends `encoder` field (main:645) but renderer destructures only `{name, method, gpu}` (renderer:357). The extra `encoder` field is harmless (just unused data). No fix needed.

2. **Structural HTML IDs** — `sectionInput`, `sectionSettings`, `sectionProgress` have no JS references. Used purely for CSS targeting. Expected, not dead wires.

3. **Log stream overwrite guard** — `activeProcess !== null` check at main:574 prevents concurrent encodes, which also prevents log stream overwrites. Correct design.

4. **Optional chaining on window controls** — `window.electronAPI?.minimizeWindow()` (renderer:61) uses optional chaining but `window.electronAPI` is always available (exposed at preload). Harmless defensive code.

---

## Conclusion

Wire inventory is **clean**. Zero dead wires, zero orphans. Every IPC channel has a complete source → bridge → sink chain. Every DOM reference resolves. Every function is called. Filesystem operations have error handling. Security posture is solid with input validation, XSS prevention, and CSP.

END OF LINE.
